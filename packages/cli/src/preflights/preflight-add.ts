import path from "node:path";
import type { addOptionsSchema } from "../commands/add.ts";
import fs from "../fs.ts";
import { getConfig } from "../get-config.ts";
import { formatMonorepoMessage, getMonorepoTargets, isMonorepoRoot } from "../get-monorepo-info.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { SITE_URL } from "../registry/constants.ts";
import type { z } from "../schema/z.ts";
import * as ERRORS from "../utils/errors.ts";

export async function preFlightAdd(options: z.infer<typeof addOptionsSchema>) {
  const errors: Record<string, boolean> = {};

  if (!fs.existsSync(options.cwd) || !fs.existsSync(path.resolve(options.cwd, "package.json"))) {
    errors[ERRORS.MISSING_DIR_OR_EMPTY_PROJECT] = true;
    return {
      errors,
      config: null,
    };
  }

  if (!fs.existsSync(path.resolve(options.cwd, "components.json"))) {
    if (await isMonorepoRoot(options.cwd)) {
      const targets = await getMonorepoTargets(options.cwd);
      if (targets.length > 0) {
        formatMonorepoMessage("add [component]", targets);
        process.exit(1);
      }
    }

    errors[ERRORS.MISSING_CONFIG] = true;
    return {
      errors,
      config: null,
    };
  }

  try {
    const config = await getConfig(options.cwd);

    return {
      errors,
      config: config!,
    };
  } catch (_error) {
    logger.break();
    logger.error(
      `An invalid ${highlighter.info("components.json")} file was found at ${highlighter.info(
        options.cwd,
      )}.\nBefore you can add components, you must create a valid ${highlighter.info(
        "components.json",
      )} file by running the ${highlighter.info("init")} command.`,
    );
    logger.error(`Learn more at ${highlighter.info(`${SITE_URL}/docs/components-json`)}.`);
    logger.break();
    process.exit(1);
  }
}
