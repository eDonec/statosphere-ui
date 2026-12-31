import path from "node:path";
import { Command } from "commander";
import prompts from "prompts";
import { addComponents } from "../add-components.ts";
import { loadEnvFiles } from "../env-loader.ts";
import { type Config, createConfig, getConfig } from "../get-config.ts";
import { getProjectInfo } from "../get-project-info.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { preFlightAdd } from "../preflights/preflight-add.ts";
import { promptForPreset, resolveRegistryBaseConfig } from "../preset/presets.ts";
import { getRegistry, getRegistryItems } from "../registry/api.ts";
import { COMPONENTS_HIDDEN_FROM_SELECTION, DEPRECATED_COMPONENTS, FALLBACK_STYLE } from "../registry/constants.ts";
import { clearRegistryContext } from "../registry/context.ts";
import { isUniversalRegistryItem } from "../registry/utils.ts";
import type { registryItemTypeSchema } from "../schema/schema.ts";
import { z } from "../schema/z.ts";
import { spinner } from "../spinner.ts";
import { getTemplateForFramework } from "../templates/index.ts";
import { createProject } from "../utils/create-project.ts";
import { dryRunComponents } from "../utils/dry-run.ts";
import { formatDryRunResult } from "../utils/dry-run-formatter.ts";
import * as ERRORS from "../utils/errors.ts";
import { handleError } from "../utils/handle-error.ts";
import { ensureRegistriesInConfig } from "../utils/registries.ts";
import { requireItems } from "../utils/require-items.ts";
import { runInit } from "./init.ts";

export const addOptionsSchema = z.object({
  components: z.array(z.string()).optional(),
  yes: z.boolean(),
  overwrite: z.boolean(),
  cwd: z.string(),
  all: z.boolean(),
  path: z.string().optional(),
  silent: z.boolean(),
  dryRun: z.boolean(),
  diff: z.union([z.string(), z.literal(true)]).optional(),
  view: z.union([z.string(), z.literal(true)]).optional(),
});

export const add = new Command()
  .name("add")
  .description("add a component to your project")
  .argument("[components...]", "item addresses to add")
  .option("-y, --yes", "skip confirmation prompt.", false)
  .option("-o, --overwrite", "overwrite existing files.", false)
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .option("-a, --all", "add all available components", false)
  .option("-p, --path <path>", "the path to add the component to.")
  .option("-s, --silent", "mute output.", false)
  .option("--dry-run", "preview changes without writing files.", false)
  .option("--diff [path]", "show diff for a file.")
  .option("--view [path]", "show file contents.")
  .action(async (components, opts) => {
    try {
      const options = addOptionsSchema.parse({
        components,
        ...opts,
        cwd: path.resolve(opts.cwd),
      });

      await loadEnvFiles(options.cwd);

      const isDryRun = options.dryRun || options.diff || options.view;

      let initialConfig = await getConfig(options.cwd);
      const hasExistingConfig = !!initialConfig;
      const selectComponentsAfterInit = !components.length && !hasExistingConfig;
      if (!initialConfig) {
        initialConfig = createConfig({
          style: FALLBACK_STYLE,
          resolvedPaths: {
            cwd: options.cwd,
          },
        });
      }

      let hasNewRegistries = false;
      if (components.length > 0) {
        const { config: updatedConfig, newRegistries } = await ensureRegistriesInConfig(components, initialConfig, {
          silent: options.silent,
          writeFile: false,
        });
        initialConfig = updatedConfig;
        hasNewRegistries = newRegistries.length > 0;
      }

      const projectInfo = await getProjectInfo(options.cwd);

      if (hasExistingConfig && projectInfo?.tailwindVersion === "v4") {
        warnForDeprecatedComponents(components);
      }

      let itemType: z.infer<typeof registryItemTypeSchema> | undefined;
      const shouldResolveInitialItem =
        components.length > 0 &&
        (hasExistingConfig || !DEPRECATED_COMPONENTS.some((component) => component.name === components[0]));

      if (shouldResolveInitialItem) {
        const [registryItem] = await getRegistryItems([components[0]], {
          config: initialConfig,
        });
        itemType = registryItem?.type;

        if (isUniversalRegistryItem(registryItem) && !isDryRun) {
          await addComponents(components, initialConfig, options);
          return;
        }
        if (!options.yes && !isDryRun && (itemType === "registry:style" || itemType === "registry:theme")) {
          logger.break();
          const { confirm } = await prompts({
            type: "confirm",
            name: "confirm",
            message: highlighter.warn(
              `You are about to install a new ${itemType.replace(
                "registry:",
                "",
              )}. \nExisting CSS variables and components will be overwritten. Continue?`,
            ),
          });
          if (!confirm) {
            logger.break();
            logger.log(`Installation cancelled.`);
            logger.break();
            process.exit(1);
          }
        }
      }

      if (!options.components?.length && !selectComponentsAfterInit) {
        options.components = await promptForRegistryComponents(options, initialConfig);
      }

      if (!components.length && projectInfo?.tailwindVersion === "v4") {
        warnForDeprecatedComponents(options.components ?? []);
      }

      let { errors, config } = await preFlightAdd(options);

      let initHasRun = false;
      if (errors[ERRORS.MISSING_CONFIG]) {
        const { proceed } = await prompts({
          type: "confirm",
          name: "proceed",
          message: `You need to create a ${highlighter.info("components.json")} file to add components. Proceed?`,
          initial: true,
        });

        if (!proceed) {
          logger.break();
          process.exit(1);
        }

        const inferredTemplate = getTemplateForFramework(projectInfo?.framework.name);

        warnForDeprecatedComponents(options.components ?? []);
        const initUrl = await promptForPreset({
          rtl: false,
          template: inferredTemplate,
        });

        const {
          registryBaseConfig,
          installStyleIndex,
          url: cleanInitUrl,
        } = await resolveRegistryBaseConfig(initUrl, options.cwd);

        config = await runInit({
          cwd: options.cwd,
          yes: true,
          force: true,
          defaults: false,
          skipPreflight: false,
          silent: options.silent && !hasNewRegistries,
          isNewProject: false,
          cssVariables: true,
          rtl: false,
          installStyleIndex,
          components: [cleanInitUrl, ...(options.components ?? [])],
          registryBaseConfig,
        });
        initHasRun = true;
      }

      if (errors[ERRORS.MISSING_DIR_OR_EMPTY_PROJECT]) {
        warnForDeprecatedComponents(options.components ?? []);

        await requireItems(["index", "button"]);
        const { projectPath, template } = await createProject({
          cwd: options.cwd,
          force: options.overwrite,
        });
        if (!projectPath) {
          logger.break();
          process.exit(1);
        }
        options.cwd = projectPath;

        const initUrl = await promptForPreset({
          rtl: false,
          template,
        });
        const {
          registryBaseConfig,
          installStyleIndex,
          url: cleanInitUrl,
        } = await resolveRegistryBaseConfig(initUrl, options.cwd);

        config = await runInit({
          cwd: options.cwd,
          yes: true,
          force: true,
          defaults: false,
          skipPreflight: true,
          silent: !hasNewRegistries && options.silent,
          isNewProject: true,
          cssVariables: true,
          rtl: false,
          installStyleIndex,
          components: [cleanInitUrl, ...(options.components ?? [])],
          registryBaseConfig,
        });
        initHasRun = true;
      }

      if (!config) {
        throw new Error(`Failed to read config at ${highlighter.info(options.cwd)}.`);
      }

      if (selectComponentsAfterInit || !options.components) {
        options.components = await promptForRegistryComponents(options, config);
      }

      const { config: updatedConfig } = await ensureRegistriesInConfig(options.components, config, {
        silent: options.silent || hasNewRegistries,
        writeFile: !isDryRun,
      });
      config = updatedConfig;

      if (isDryRun) {
        const dryRunSpinner = spinner("Resolving items.", {
          silent: options.silent,
        }).start();
        const dryRunResult = await dryRunComponents(options.components, config, {
          overwrite: options.overwrite,
        });
        dryRunSpinner.stop();

        logger.log(
          formatDryRunResult(dryRunResult, options.components, {
            diff: options.diff,
            view: options.view,
          }),
        );
        return;
      }

      if (!initHasRun || selectComponentsAfterInit) {
        await addComponents(options.components, config, options);
      }
    } catch (error) {
      logger.break();
      handleError(error);
    } finally {
      clearRegistryContext();
    }
  });

async function promptForRegistryComponents(options: z.infer<typeof addOptionsSchema>, config: Config) {
  const { items } = await getRegistry("@statosphere", { config });
  const registryIndex = items
    .filter((entry) => entry.type === "registry:ui" && isComponentSelectable(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (options.all) {
    return registryIndex.map((entry) => entry.name);
  }

  if (options.components?.length) {
    return options.components;
  }

  const { components } = await prompts({
    type: "multiselect",
    name: "components",
    message: "Which components would you like to add?",
    hint: "Space to select. A to toggle all. Enter to submit.",
    instructions: false,
    choices: registryIndex.map((entry) => ({
      title: entry.name,
      value: entry.name,
      selected: options.all ? true : options.components?.includes(entry.name),
    })),
  });

  if (!components?.length) {
    logger.warn("No components selected. Exiting.");
    logger.info("");
    process.exit(1);
  }

  const result = z.array(z.string()).safeParse(components);
  if (!result.success) {
    logger.error("");
    handleError(new Error("Something went wrong. Please try again."));
    return [];
  }
  return result.data;
}

function warnForDeprecatedComponents(components: string[]) {
  const deprecatedComponents = DEPRECATED_COMPONENTS.filter(
    (component) => components.includes(component.name) && isDeprecatedComponent(component.name),
  );

  if (!deprecatedComponents.length) {
    return;
  }

  logger.break();
  deprecatedComponents.forEach((component) => {
    logger.warn(highlighter.warn(component.message));
  });
  logger.break();
  process.exit(1);
}

function isDeprecatedComponent(name: string) {
  return DEPRECATED_COMPONENTS.some((component) => component.name === name);
}

function isComponentSelectable(name: string) {
  return !isDeprecatedComponent(name) && !COMPONENTS_HIDDEN_FROM_SELECTION.includes(name);
}
