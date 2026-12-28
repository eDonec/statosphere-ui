import { promises as fs } from "node:fs";
import path from "node:path";
import prompts from "prompts";
import { migrateIconUsage, type SkippedIcon } from "../icons/usages.ts";
import fsExtra from "../fs.ts";
import type { Config } from "../get-config.ts";
import fg from "../glob.ts";
import { highlighter } from "../highlighter.ts";
import { iconLibraries } from "../icons/libraries.ts";
import {
  getIconModuleSpecifier,
  parseUsageTemplate,
} from "../icons/templates.ts";
import { logger } from "../logger.ts";
import type { iconsSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import { spinner } from "../spinner.ts";
import { updateDependencies } from "../updaters/update-dependencies.ts";
import { getRegistryIcons } from "../utils/registry-api.ts";

export const MIGRATION_ICON_LIBRARIES = {
  ...iconLibraries,
  radix: {
    name: "radix",
    title: "Radix Icons",
    packages: ["@radix-ui/react-icons"],
    import: "import { ICON } from '@radix-ui/react-icons'",
    usage: "<ICON />",
    export: "@radix-ui/react-icons",
  },
} as const;

export type MigrationIconLibraryName = keyof typeof MIGRATION_ICON_LIBRARIES;

type IconsMapping = z.infer<typeof iconsSchema>;

export async function migrateIcons(
  config: Config,
  options: {
    from?: string;
    to?: string;
    path?: string;
    yes?: boolean;
  } = {},
) {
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
        "We could not find a valid `ui` path in your `components.json` file. Please ensure you have a valid `ui` path in your `components.json` file.",
      );
    }

    basePath = config.resolvedPaths.ui;
    files = await fg("**/*.{js,ts,jsx,tsx}", {
      cwd: basePath,
    });
  }

  const registryIcons = await getRegistryIcons();

  if (Object.keys(registryIcons).length === 0) {
    throw new Error("Something went wrong fetching the registry icons.");
  }

  const libraryChoices = Object.entries(MIGRATION_ICON_LIBRARIES).map(([name, iconLibrary]) => ({
    title: iconLibrary.title,
    value: name,
  }));

  for (const libraryName of [options.from, options.to]) {
    if (libraryName && !(libraryName in MIGRATION_ICON_LIBRARIES)) {
      throw new Error(
        `Unknown icon library: ${libraryName}. Available libraries: ${Object.keys(MIGRATION_ICON_LIBRARIES).join(
          ", ",
        )}.`,
      );
    }
  }

  let sourceLibraryName = options.from;
  let targetLibraryName = options.to;

  if (!sourceLibraryName || !targetLibraryName) {
    const currentLibraryIndex = libraryChoices.findIndex((choice) => choice.value === config.iconLibrary);
    const migrateOptions = await prompts([
      {
        type: sourceLibraryName ? null : "select",
        name: "sourceLibrary",
        message: `Which icon library would you like to ${highlighter.info("migrate from")}?`,
        choices: libraryChoices,
        initial: currentLibraryIndex === -1 ? 0 : currentLibraryIndex,
      },
      {
        type: targetLibraryName ? null : "select",
        name: "targetLibrary",
        message: `Which icon library would you like to ${highlighter.info("migrate to")}?`,
        choices: libraryChoices,
      },
    ]);

    sourceLibraryName = sourceLibraryName ?? migrateOptions.sourceLibrary;
    targetLibraryName = targetLibraryName ?? migrateOptions.targetLibrary;
  }

  if (!sourceLibraryName || !targetLibraryName) {
    logger.info("Migration cancelled.");
    process.exit(0);
  }

  if (sourceLibraryName === targetLibraryName) {
    throw new Error("You cannot migrate to the same icon library. Please choose a different icon library.");
  }

  const sourceLibrary = MIGRATION_ICON_LIBRARIES[sourceLibraryName as MigrationIconLibraryName];
  const targetLibrary = MIGRATION_ICON_LIBRARIES[targetLibraryName as MigrationIconLibraryName];

  if (!options.yes) {
    const relativePath = options.path ? options.path : `./${path.relative(config.resolvedPaths.cwd, basePath)}`;
    const { confirm } = await prompts({
      type: "confirm",
      name: "confirm",
      initial: true,
      message: `We will migrate ${highlighter.info(
        files.length,
      )} files in ${highlighter.info(relativePath)} from ${highlighter.info(
        sourceLibrary.title,
      )} to ${highlighter.info(targetLibrary.title)}. Continue?`,
    });

    if (!confirm) {
      logger.info("Migration cancelled.");
      process.exit(0);
    }
  }

  await updateDependencies([...targetLibrary.packages], [], config, {
    silent: false,
  });

  const migrationSpinner = spinner(`Migrating icons...`)?.start();
  const skippedIcons = new Map<string, string>();

  await Promise.all(
    files.map(async (file) => {
      migrationSpinner.text = `Migrating ${file}...`;

      const filePath = path.join(basePath, file);
      const fileContent = await fs.readFile(filePath, "utf-8");

      const { content, skipped } = await migrateIconsFileWithReport(
        fileContent,
        sourceLibraryName as MigrationIconLibraryName,
        targetLibraryName as MigrationIconLibraryName,
        registryIcons,
      );

      for (const skippedIcon of skipped) {
        if (!skippedIcons.has(skippedIcon.icon)) {
          skippedIcons.set(skippedIcon.icon, skippedIcon.reason);
        }
      }

      await fs.writeFile(filePath, content);
    }),
  );

  migrationSpinner.succeed("Migration complete.");

  if (!options.path) {
    await updateConfigIconLibrary(config, targetLibraryName);
  }

  if (skippedIcons.size > 0) {
    logger.break();
    logger.warn(`Skipped ${skippedIcons.size} icon${skippedIcons.size === 1 ? "" : "s"}. These were left untouched:`);
    for (const [icon, reason] of Array.from(skippedIcons)) {
      logger.warn(`  - ${icon}: ${reason}`);
    }
  }
}

async function updateConfigIconLibrary(config: Config, iconLibrary: string) {
  const targetPath = path.resolve(config.resolvedPaths.cwd, "components.json");

  if (!fsExtra.existsSync(targetPath)) {
    return;
  }

  const rawConfig = await fsExtra.readJson(targetPath);

  if (rawConfig.iconLibrary === iconLibrary) {
    return;
  }

  rawConfig.iconLibrary = iconLibrary;
  await fsExtra.writeJson(targetPath, rawConfig, { spaces: 2 });
  logger.info(`Updated ${highlighter.info("iconLibrary")} in components.json to ${highlighter.info(iconLibrary)}.`);
}

export async function migrateIconsFile(
  content: string,
  sourceLibrary: MigrationIconLibraryName,
  targetLibrary: MigrationIconLibraryName,
  iconsMapping: IconsMapping,
) {
  const result = await migrateIconsFileWithReport(content, sourceLibrary, targetLibrary, iconsMapping);

  return result.content;
}

export async function migrateIconsFileWithReport(
  content: string,
  sourceLibraryName: MigrationIconLibraryName,
  targetLibraryName: MigrationIconLibraryName,
  iconsMapping: IconsMapping,
): Promise<{ content: string; skipped: SkippedIcon[] }> {
  const sourceLibrary = MIGRATION_ICON_LIBRARIES[sourceLibraryName];
  const targetLibrary = MIGRATION_ICON_LIBRARIES[targetLibraryName];

  const sourceIconModule = getIconModuleSpecifier(sourceLibrary.import);
  const sourceUsage = parseUsageTemplate(sourceLibrary.usage);
  const targetUsage = parseUsageTemplate(targetLibrary.usage);

  if (!sourceIconModule) {
    throw new Error(`Could not resolve the icon import for ${sourceLibrary.title}.`);
  }

  const reverseIndex = buildReverseIconIndex(iconsMapping, sourceLibraryName);
  const { code, skipped } = migrateIconUsage(content, {
    from: sourceLibrary,
    to: targetLibrary,
    module: sourceIconModule,
    sourceUsage,
    targetUsage,
    find: (name) => {
      const canonical = reverseIndex.get(name);
      return canonical ? iconsMapping[canonical]?.[targetLibraryName] : undefined;
    },
  });

  return { content: code.trimStart(), skipped };
}

function buildReverseIconIndex(iconsMapping: IconsMapping, sourceLibraryName: MigrationIconLibraryName) {
  const index = new Map<string, string>();

  for (const [canonical, entry] of Object.entries(iconsMapping)) {
    const iconName = entry[sourceLibraryName];
    if (iconName && !index.has(iconName)) {
      index.set(iconName, canonical);
    }
  }

  if (sourceLibraryName === "lucide") {
    for (const [iconName, canonical] of Array.from(index)) {
      const alias = iconName.endsWith("Icon") ? iconName.slice(0, -"Icon".length) : `${iconName}Icon`;
      if (alias && !index.has(alias)) {
        index.set(alias, canonical);
      }
    }
  }

  return index;
}
