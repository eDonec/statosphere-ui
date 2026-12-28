import path from "node:path";
import { Command } from "commander";
import { logger } from "../logger.ts";
import { migrateBaseColor } from "../migrations/migrate-base-color.ts";
import { migrateIcons } from "../migrations/migrate-icons.ts";
import { migrateRtl } from "../migrations/migrate-rtl.ts";
import { preFlightMigrate } from "../preflights/preflight-migrate.ts";
import { z } from "../schema/z.ts";
import * as ERRORS from "../utils/errors.ts";
import { handleError } from "../utils/handle-error.ts";

export const migrations = [
  {
    name: "icons",
    description: "migrate your ui components to a different icon library.",
  },
  {
    name: "base-color",
    description: "migrate your theme to a different base color.",
  },
  {
    name: "rtl",
    description: "migrate your components to support RTL (right-to-left).",
  },
] as const;

export const migrateOptionsSchema = z.object({
  cwd: z.string(),
  list: z.boolean(),
  yes: z.boolean(),
  from: z.string().optional(),
  to: z.string().optional(),
  migration: z
    .string()
    .refine((value) => value && migrations.some((migration) => migration.name === value), {
      message: "You must specify a valid migration. Run `stato-ui migrate --list` to see available migrations.",
    })
    .optional(),
  path: z.string().optional(),
});

export const migrate = new Command()
  .name("migrate")
  .description("run a migration.")
  .argument("[migration]", "the migration to run.")
  .argument("[path]", "optional path or glob pattern to migrate.")
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .option("-l, --list", "list all migrations.", false)
  .option("-y, --yes", "skip confirmation prompt.", false)
  .option("-f, --from <name>", "the base color or icon library to migrate from.")
  .option("-t, --to <name>", "the base color or icon library to migrate to.")
  .action(async (migration, migratePath, opts) => {
    try {
      const options = migrateOptionsSchema.parse({
        cwd: path.resolve(opts.cwd),
        migration,
        path: migratePath,
        list: opts.list,
        yes: opts.yes,
        from: opts.from,
        to: opts.to,
      });

      if (options.list || !options.migration) {
        logger.info("Available migrations:");
        for (const migration of migrations) {
          logger.info(`- ${migration.name}: ${migration.description}`);
        }
        return;
      }

      const { errors, config } = await preFlightMigrate(options);

      if (errors[ERRORS.MISSING_DIR_OR_EMPTY_PROJECT]) {
        throw new Error("No `components.json` file found. Ensure you are at the root of your project.");
      }

      if (errors[ERRORS.MISSING_CONFIG]) {
        throw new Error("No `components.json` file found. Ensure you are at the root of your project.");
      }

      if (!config) {
        throw new Error(
          "Something went wrong reading your `components.json` file. Please ensure you have a valid `components.json` file.",
        );
      }

      if (options.migration === "icons") {
        await migrateIcons(config, {
          from: options.from,
          to: options.to,
          path: options.path,
          yes: options.yes,
        });
      }

      if (options.migration === "base-color") {
        await migrateBaseColor(config, {
          from: options.from,
          to: options.to,
          yes: options.yes,
        });
      }

      if (options.migration === "rtl") {
        await migrateRtl(config, { yes: options.yes, path: options.path });
      }
    } catch (error) {
      logger.break();
      handleError(error);
    }
  });
