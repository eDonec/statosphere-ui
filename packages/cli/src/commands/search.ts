import path from "node:path";
import { Command } from "commander";
import { loadEnvFiles } from "../env-loader.ts";
import fsExtra from "../fs.ts";
import { createConfig, getConfig } from "../get-config.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { configWithDefaults } from "../registry/config.ts";
import { BUILTIN_REGISTRIES, FALLBACK_STYLE } from "../registry/constants.ts";
import { clearRegistryContext } from "../registry/context.ts";
import {
  findUnknownSearchTypes,
  printSearchResults,
  resolveSearchRegistries,
  SEARCHABLE_TYPES,
  searchRegistries,
} from "../registry/search.ts";
import { validateRegistryConfigForItems } from "../registry/validator.ts";
import { rawConfigSchema } from "../schema/schema.ts";
import { z } from "../schema/z.ts";
import { handleError } from "../utils/handle-error.ts";
import { print } from "../utils/print.ts";
import { ensureRegistriesInConfig } from "../utils/registries.ts";

const searchOptionsSchema = z.object({
  cwd: z.string(),
  query: z.string().optional(),
  types: z.array(z.string()).optional(),
  limit: z.number().optional(),
  offset: z.number().optional(),
});

export const search = new Command()
  .name("search")
  .alias("list")
  .description("search items from registries")
  .argument(
    "[registries...]",
    "the registry addresses to search. Supports namespaces, GitHub sources and URLs. When omitted, searches all registries configured in components.json.",
  )
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .option("-q, --query <query>", "query string")
  .option("-t, --type <type>", "filter by item type, e.g. ui, block, hook. Comma-separated for multiple.")
  .option("-l, --limit <number>", "maximum number of items to display", "100")
  .option("-o, --offset <number>", "number of items to skip", "0")
  .option("--json", "output as JSON.", false)
  .action(async (registries: string[], opts) => {
    try {
      const options = searchOptionsSchema.parse({
        cwd: path.resolve(opts.cwd),
        query: opts.query,
        types: opts.type
          ? opts.type
              .split(",")
              .map((type: string) => type.trim())
              .filter(Boolean)
          : undefined,
        limit: opts.limit ? parseInt(opts.limit, 10) : undefined,
        offset: opts.offset ? parseInt(opts.offset, 10) : undefined,
      });

      if (options.types?.length) {
        const unknownTypes = findUnknownSearchTypes(options.types);
        if (unknownTypes.length > 0) {
          logger.break();
          logger.error(
            `Unknown ${unknownTypes.length === 1 ? "type" : "types"}: ${unknownTypes
              .map((type) => highlighter.info(type))
              .join(", ")}.`,
          );
          logger.error(`Valid types: ${SEARCHABLE_TYPES.join(", ")}.`);
          logger.break();
          process.exit(1);
        }
      }

      await loadEnvFiles(options.cwd);

      const defaultConfig = createConfig({
        style: FALLBACK_STYLE,
        resolvedPaths: {
          cwd: options.cwd,
        },
      });
      let shadowConfig = configWithDefaults(defaultConfig);

      const componentsJsonPath = path.resolve(options.cwd, "components.json");
      const hasComponentsJson = fsExtra.existsSync(componentsJsonPath);
      if (hasComponentsJson) {
        const existingConfig = await fsExtra.readJson(componentsJsonPath);
        const partialConfig = rawConfigSchema.partial().parse(existingConfig);
        shadowConfig = configWithDefaults({
          ...defaultConfig,
          ...partialConfig,
        });
      }

      let config = shadowConfig;
      try {
        const fullConfig = await getConfig(options.cwd);
        if (fullConfig) {
          config = configWithDefaults(fullConfig);
        }
      } catch {}

      const searchAllConfigured = registries.length === 0;
      if (searchAllConfigured && !hasComponentsJson) {
        logger.break();
        logger.error(
          `Provide a registry or namespace to search, e.g. ${highlighter.info("stato-ui search @statosphere")}.`,
        );
        logger.break();
        logger.error(
          `If you have a ${highlighter.info("components.json")} with registries configured, run ${highlighter.info(
            "stato-ui search",
          )} with no arguments to search all of them.`,
        );
        logger.break();
        process.exit(1);
      }

      const { config: updatedConfig, newRegistries } = await ensureRegistriesInConfig(
        registries
          .filter(
            (registry) =>
              registry.startsWith("@") && !config.registries?.[registry] && !(registry in BUILTIN_REGISTRIES),
          )
          .map((registry) => `${registry}/registry`),
        config,
        {
          silent: true,
          writeFile: false,
        },
      );
      if (newRegistries.length > 0) {
        config.registries = updatedConfig.registries;
      }

      const registriesToSearch = resolveSearchRegistries(registries, config);

      if (searchAllConfigured && registriesToSearch.length === 0) {
        logger.break();
        logger.error(`No registries are configured in ${highlighter.info("components.json")}.`);
        logger.error(
          `Provide a registry or namespace to search, e.g. ${highlighter.info("stato-ui search @statosphere")}.`,
        );
        logger.break();
        process.exit(1);
      }

      if (!searchAllConfigured) {
        validateRegistryConfigForItems(registriesToSearch, config);
      }

      const results = await searchRegistries(registriesToSearch, {
        query: options.query,
        types: options.types,
        limit: options.limit,
        offset: options.offset,
        config,
        continueOnError: searchAllConfigured,
      });

      const allRegistriesFailed = searchAllConfigured && results.errors?.length === registriesToSearch.length;

      if (opts.json) {
        await print(JSON.stringify(results, null, 2));
      } else {
        printSearchResults(results, {
          query: options.query,
          types: options.types,
          registries: registriesToSearch,
        });
      }

      process.exit(allRegistriesFailed ? 1 : 0);
    } catch (error) {
      handleError(error);
    } finally {
      clearRegistryContext();
    }
  });
