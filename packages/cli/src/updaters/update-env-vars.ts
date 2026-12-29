import { existsSync, promises as fs } from "node:fs";
import path from "node:path";
import { findExistingEnvFile, getNewEnvKeys, mergeEnvContent } from "../env-helpers.ts";
import type { Config } from "../get-config.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { relativePath } from "../relative-path.ts";
import type { registryItemEnvVarsSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import { spinner } from "../spinner.ts";

export async function updateEnvVars(
  envVars: z.infer<typeof registryItemEnvVarsSchema> | undefined,
  config: Config,
  options: {
    silent?: boolean;
  },
) {
  if (!envVars || Object.keys(envVars).length === 0) {
    return {
      envVarsAdded: [],
      envFileUpdated: null,
      envFileCreated: null,
    };
  }

  options = {
    silent: false,
    ...options,
  };

  const envSpinner = spinner(`Adding environment variables.`, {
    silent: options.silent,
  })?.start();

  const projectRoot = config.resolvedPaths.cwd;

  let envFilePath = path.join(projectRoot, ".env.local");
  const existingEnvFile = findExistingEnvFile(projectRoot);

  if (existingEnvFile) {
    envFilePath = existingEnvFile;
  }

  const envFileExists = existsSync(envFilePath);
  const envFileName = path.basename(envFilePath);

  const newEnvContent = Object.entries(envVars)
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  let envVarsAdded: string[] = [];
  let envFileUpdated: string | null = null;
  let envFileCreated: string | null = null;

  if (envFileExists) {
    const existingContent = await fs.readFile(envFilePath, "utf-8");
    const mergedContent = mergeEnvContent(existingContent, newEnvContent);
    envVarsAdded = getNewEnvKeys(existingContent, newEnvContent);

    if (envVarsAdded.length > 0) {
      await fs.writeFile(envFilePath, mergedContent, "utf-8");
      envFileUpdated = relativePath(projectRoot, envFilePath);

      envSpinner?.succeed(`Added the following variables to ${highlighter.info(envFileName)}:`);

      if (!options.silent) {
        for (const key of envVarsAdded) {
          logger.log(`  ${highlighter.success("+")} ${key}`);
        }
      }
    } else {
      envSpinner?.stop();
    }
  } else {
    await fs.writeFile(envFilePath, `${newEnvContent}\n`, "utf-8");
    envFileCreated = relativePath(projectRoot, envFilePath);
    envVarsAdded = Object.keys(envVars);

    envSpinner?.succeed(`Added the following variables to ${highlighter.info(envFileName)}:`);

    if (!options.silent) {
      for (const key of envVarsAdded) {
        logger.log(`  ${highlighter.success("+")} ${key}`);
      }
    }
  }

  if (!options.silent && envVarsAdded.length > 0) {
    logger.break();
  }

  return {
    envVarsAdded,
    envFileUpdated,
    envFileCreated,
  };
}
