import { promises as fs } from "node:fs";
import path from "node:path";
import prompts from "prompts";
import type { Config } from "../get-config.ts";
import fg from "../glob.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { SITE_URL } from "../registry/constants.ts";
import { spinner } from "../spinner.ts";
import { transformDirection } from "../transformers/transform-rtl.ts";

const FILES_NEEDING_MANUAL_REVIEW = ["sidebar.tsx", "pagination.tsx", "calendar.tsx"];

const RTL_DOCS_URL = `${SITE_URL}/docs/rtl#manual-migration-optional`;

export async function migrateRtl(config: Config, options: { yes?: boolean; path?: string } = {}) {
  let files: string[];
  let basePath: string;

  if (options.path) {
    basePath = config.resolvedPaths.cwd;
    const isGlob = options.path.includes("*");

    if (isGlob) {
      files = await fg(options.path, {
        cwd: basePath,
        onlyFiles: true,
        ignore: ["**/node_modules/**"],
        suppressErrors: true,
      });
    } else {
      const fullPath = path.resolve(basePath, options.path);
      const stat = await fs.stat(fullPath).catch(() => null);

      if (!stat) {
        throw new Error(`File not found: ${options.path}`);
      }

      if (stat.isDirectory()) {
        basePath = fullPath;
        files = await fg("**/*.{js,ts,jsx,tsx}", {
          cwd: basePath,
          onlyFiles: true,
          ignore: ["**/node_modules/**"],
          suppressErrors: true,
        });
      } else if (stat.isFile()) {
        files = [options.path];
      } else {
        throw new Error(`Unsupported path type: ${options.path}`);
      }
    }

    if (files.length === 0) {
      throw new Error(`No files found matching: ${options.path}`);
    }
  } else {
    if (!config.resolvedPaths.ui) {
      throw new Error(
        "Could not find a valid `ui` path in your `components.json`. Please provide a path or glob pattern.",
      );
    }

    basePath = config.resolvedPaths.ui;
    files = await fg("**/*.{js,ts,jsx,tsx}", {
      cwd: basePath,
      onlyFiles: true,
      suppressErrors: true,
    });
  }

  if (!options.yes) {
    const relativePath = options.path ? options.path : `./${path.relative(config.resolvedPaths.cwd, basePath)}`;

    const { confirm } = await prompts({
      type: "confirm",
      name: "confirm",
      initial: true,
      message: `We will migrate ${highlighter.info(
        files.length,
      )} file(s) in ${highlighter.info(relativePath)} to RTL. Continue?`,
    });

    if (!confirm) {
      logger.info("Migration cancelled.");
      process.exit(0);
    }
  }

  const configSpinner = spinner("Updating components.json...").start();
  try {
    const configPath = path.resolve(config.resolvedPaths.cwd, "components.json");
    const existingConfig = JSON.parse(await fs.readFile(configPath, "utf-8"));
    existingConfig.rtl = true;
    await fs.writeFile(configPath, JSON.stringify(existingConfig, null, 2) + "\n");
    configSpinner.succeed("Updated components.json.");
  } catch {
    configSpinner.fail("Failed to update components.json.");
    throw new Error("Could not update components.json. Please manually set `rtl: true`.");
  }

  const migrationSpinner = spinner("Migrating files to RTL...").start();
  let transformedCount = 0;
  const filesNeedingReview: string[] = [];

  await Promise.all(
    files.map(async (file) => {
      migrationSpinner.text = `Migrating ${file}...`;

      const filePath = path.join(basePath, file);
      const content = await fs.readFile(filePath, "utf-8");
      const transformed = await transformDirection(content, true);

      if (transformed !== content) {
        await fs.writeFile(filePath, transformed);
        transformedCount++;
      }

      const fileName = path.basename(file);
      if (FILES_NEEDING_MANUAL_REVIEW.includes(fileName)) {
        filesNeedingReview.push(file);
      }
    }),
  );

  migrationSpinner.succeed(`Migration complete. ${transformedCount} file(s) transformed.`);

  if (filesNeedingReview.length > 0) {
    logger.break();
    logger.warn("The following components may need manual RTL adjustments:");
    for (const file of filesNeedingReview) {
      logger.info(`  - ${file}`);
    }
    logger.break();
    logger.info(`See ${highlighter.info(RTL_DOCS_URL)} for more information.`);
  }
}
