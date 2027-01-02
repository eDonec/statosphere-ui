import path from "node:path";
import { Command } from "commander";
import { loadEnvFiles } from "../env-loader.ts";
import fsExtra from "../fs.ts";
import { getConfig } from "../get-config.ts";
import { getRegistryItems } from "../registry/api.ts";
import { configWithDefaults } from "../registry/config.ts";
import { clearRegistryContext } from "../registry/context.ts";
import { validateRegistryConfigForItems } from "../registry/validator.ts";
import { rawConfigSchema } from "../schema/schema.ts";
import { z } from "../schema/z.ts";
import { handleError } from "../utils/handle-error.ts";
import { print } from "../utils/print.ts";
import { ensureRegistriesInConfig } from "../utils/registries.ts";

const viewOptionsSchema = z.object({
  cwd: z.string(),
});

export const view = new Command()
  .name("view")
  .description("view items from the registry")
  .argument("<items...>", "item addresses to view")
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .action(async (items: string[], opts) => {
    try {
      const options = viewOptionsSchema.parse({
        cwd: path.resolve(opts.cwd),
      });

      await loadEnvFiles(options.cwd);

      let shadowConfig = configWithDefaults({});

      const componentsJsonPath = path.resolve(options.cwd, "components.json");
      if (fsExtra.existsSync(componentsJsonPath)) {
        const existingConfig = await fsExtra.readJson(componentsJsonPath);
        const partialConfig = rawConfigSchema.partial().parse(existingConfig);
        shadowConfig = configWithDefaults(partialConfig);
      }

      let config = shadowConfig;
      try {
        const fullConfig = await getConfig(options.cwd);
        if (fullConfig) {
          config = configWithDefaults(fullConfig);
        }
      } catch {}

      const { config: updatedConfig, newRegistries } = await ensureRegistriesInConfig(items, config, {
        silent: true,
        writeFile: false,
      });
      if (newRegistries.length > 0) {
        config.registries = updatedConfig.registries;
      }

      validateRegistryConfigForItems(items, config);

      const payload = await getRegistryItems(items, { config });
      await print(JSON.stringify(payload, null, 2));
      process.exit(0);
    } catch (error) {
      handleError(error);
    } finally {
      clearRegistryContext();
    }
  });
