import path from "node:path";
import type { buildOptionsSchema } from "../commands/build.ts";
import fs from "../fs.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import type { z } from "../schema/z.ts";
import * as ERRORS from "../utils/errors.ts";

export async function preFlightBuild(options: z.infer<typeof buildOptionsSchema>) {
  const errors: Record<string, boolean> = {};

  const resolvePaths = {
    cwd: options.cwd,
    registryFile: path.resolve(options.cwd, options.registryFile),
    outputDir: path.resolve(options.cwd, options.outputDir),
  };

  if (!fs.existsSync(resolvePaths.registryFile)) {
    errors[ERRORS.BUILD_MISSING_REGISTRY_FILE] = true;
  }

  await fs.mkdir(resolvePaths.outputDir, { recursive: true });

  if (Object.keys(errors).length > 0) {
    if (errors[ERRORS.BUILD_MISSING_REGISTRY_FILE]) {
      logger.break();
      logger.error(`The path ${highlighter.info(resolvePaths.registryFile)} does not exist.`);
    }

    logger.break();
    process.exit(1);
  }

  return {
    errors,
    resolvePaths,
  };
}
