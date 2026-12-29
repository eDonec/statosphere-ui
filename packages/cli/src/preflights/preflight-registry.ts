import path from "node:path";
import type { buildOptionsSchema } from "../commands/build.ts";
import fs from "../fs.ts";
import { getConfig } from "../get-config.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import type { z } from "../schema/z.ts";
import * as ERRORS from "../utils/errors.ts";

export async function preFlightRegistryBuild(options: z.infer<typeof buildOptionsSchema>) {
  const errors: Record<string, boolean> = {};

  const resolvePaths = {
    cwd: options.cwd,
    registryFile: path.resolve(options.cwd, options.registryFile),
    outputDir: path.resolve(options.cwd, options.outputDir),
  };

  if (!fs.existsSync(resolvePaths.registryFile)) {
    errors[ERRORS.BUILD_MISSING_REGISTRY_FILE] = true;
    return {
      errors,
      resolvePaths: null,
      config: null,
    };
  }

  if (!fs.existsSync(path.resolve(options.cwd, "components.json"))) {
    errors[ERRORS.MISSING_CONFIG] = true;
    return {
      errors,
      resolvePaths: null,
      config: null,
    };
  }

  await fs.mkdir(resolvePaths.outputDir, { recursive: true });

  try {
    const config = await getConfig(options.cwd);

    return {
      errors,
      config: config!,
      resolvePaths,
    };
  } catch (_error) {
    logger.break();
    logger.error(
      `An invalid ${highlighter.info("components.json")} file was found at ${highlighter.info(
        options.cwd,
      )}.\nBefore you can build the registry, you must create a valid ${highlighter.info(
        "components.json",
      )} file by running the ${highlighter.info("init")} command.`,
    );
    logger.break();
    process.exit(1);
  }
}
