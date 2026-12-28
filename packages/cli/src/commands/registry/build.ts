import * as fs from "node:fs/promises";
import * as path from "node:path";
import { Command } from "commander";
import { getProjectInfo, type ProjectInfo } from "../../get-project-info.ts";
import { highlighter } from "../../highlighter.ts";
import { logger } from "../../logger.ts";
import { preFlightRegistryBuild } from "../../preflights/preflight-registry.ts";
import { recursivelyResolveFileImports } from "../../registry/utils.ts";
import { type configSchema, registryItemSchema, registrySchema } from "../../schema/schema.ts";
import { z } from "../../schema/z.ts";
import { spinner } from "../../spinner.ts";
import * as ERRORS from "../../utils/errors.ts";
import { handleError } from "../../utils/handle-error.ts";

export const buildOptionsSchema = z.object({
  cwd: z.string(),
  registryFile: z.string(),
  outputDir: z.string(),
  verbose: z.boolean().optional().default(false),
});

export const build = new Command()
  .name("registry:build")
  .description("builds the registry [EXPERIMENTAL]")
  .argument("[registry]", "path to registry.json file", "./registry.json")
  .option("-o, --output <path>", "destination directory for json files", "./public/r")
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .option("-v, --verbose", "verbose output")
  .action(async (registry: string, opts) => {
    await buildRegistry({
      cwd: path.resolve(opts.cwd),
      registryFile: registry,
      outputDir: opts.output,
      verbose: opts.verbose,
    });
  });

async function buildRegistry(opts: z.infer<typeof buildOptionsSchema>) {
  try {
    const options = buildOptionsSchema.parse(opts);

    const [{ errors, resolvePaths, config }, projectInfo] = await Promise.all([
      preFlightRegistryBuild(options),
      getProjectInfo(options.cwd),
    ]);

    if (errors[ERRORS.MISSING_CONFIG] || !config || !projectInfo) {
      logger.error(
        `A ${highlighter.info("components.json")} file is required to build the registry. Run ${highlighter.info(
          "stato-ui init",
        )} to create one.`,
      );
      logger.break();
      process.exit(1);
    }

    if (errors[ERRORS.BUILD_MISSING_REGISTRY_FILE] || !resolvePaths) {
      logger.error(
        `We could not find a registry file at ${highlighter.info(path.resolve(options.cwd, options.registryFile))}.`,
      );
      logger.break();
      process.exit(1);
    }

    const content = await fs.readFile(resolvePaths.registryFile, "utf-8");
    const result = registrySchema.safeParse(JSON.parse(content));

    if (!result.success) {
      logger.error(`Invalid registry file found at ${highlighter.info(resolvePaths.registryFile)}.`);
      logger.break();
      process.exit(1);
    }

    const buildSpinner = spinner("Building registry...");

    const resolvedRegistry = await resolveRegistryItems(result.data, config, projectInfo);

    for (const registryItem of resolvedRegistry.items) {
      registryItem.files = registryItem.files?.filter(
        (file, index, self) => index === self.findIndex((t) => t.path === file.path),
      );

      if (registryItem.dependencies) {
        registryItem.dependencies = registryItem.dependencies.filter(
          (dep, index, self) => index === self.findIndex((d) => d === dep),
        );
      }
    }

    for (const registryItem of resolvedRegistry.items) {
      if (!registryItem.files) {
        continue;
      }

      buildSpinner.start(`Building ${registryItem.name}...`);

      registryItem["$schema"] = "https://ui.statosphere.dev/schema/registry-item.json";

      for (const file of registryItem.files) {
        const absPath = path.resolve(resolvePaths.cwd, file.path);
        try {
          const stat = await fs.stat(absPath);
          if (!stat.isFile()) {
            continue;
          }
          file["content"] = await fs.readFile(absPath, "utf-8");
        } catch (err) {
          console.error("Error reading file in registry build:", absPath, err);
        }
      }

      const result = registryItemSchema.safeParse(registryItem);
      if (!result.success) {
        logger.error(`Invalid registry item found for ${highlighter.info(registryItem.name)}.`);
        continue;
      }

      const outputPath = path.resolve(resolvePaths.outputDir, `${result.data.name}.json`);
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.writeFile(outputPath, JSON.stringify(result.data, null, 2));
    }

    await fs.copyFile(resolvePaths.registryFile, path.resolve(resolvePaths.outputDir, "registry.json"));

    buildSpinner.succeed("Building registry.");

    if (options.verbose) {
      spinner(`The registry has ${highlighter.info(resolvedRegistry.items.length.toString())} items:`).succeed();
      for (const item of resolvedRegistry.items) {
        logger.log(`  - ${item.name} (${highlighter.info(item.type)})`);
        for (const file of item.files ?? []) {
          logger.log(`    - ${file.path}`);
        }
      }
    }
  } catch (error) {
    logger.break();
    handleError(error);
  }
}

async function resolveRegistryItems(
  registry: z.infer<typeof registrySchema>,
  config: z.infer<typeof configSchema>,
  projectInfo: ProjectInfo,
): Promise<z.infer<typeof registrySchema>> {
  for (const item of registry.items) {
    if (!item.files?.length) {
      continue;
    }

    for (const file of item.files) {
      const results = await recursivelyResolveFileImports(file.path, config, projectInfo);

      results.files = results.files?.filter((f) => f.path !== file.path);

      if (results.files) {
        item.files.push(...results.files);
      }

      if (results.dependencies) {
        item.dependencies = item.dependencies ? item.dependencies.concat(results.dependencies) : results.dependencies;
      }
    }
  }

  return registry;
}
