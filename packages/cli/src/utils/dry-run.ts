import { existsSync, promises as fs } from "node:fs";
import path from "node:path";
import { isContentSame } from "../compare.ts";
import { isEnvFile } from "../env-helpers.ts";
import { getSupportedFontMarkers } from "../font-markers.ts";
import { type Config, getWorkspaceConfig } from "../get-config.ts";
import { getProjectInfo } from "../get-project-info.ts";
import { getRegistryBaseColor } from "../registry/api.ts";
import { configWithDefaults } from "../registry/config.ts";
import { resolveRegistryTree } from "../registry/resolver.ts";
import { relativePath as toRelativePath } from "../relative-path.ts";
import type { registryResolvedItemsTreeSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import { getFilesUsedByUi, importFromUiPackage, isOwnUtils } from "../shared-files.ts";
import { transform } from "../transformers/index.ts";
import { transformCleanup } from "../transformers/transform-cleanup.ts";
import { transformCssVars as transformCssVarsTransformer } from "../transformers/transform-css-vars.ts";
import { transformFont } from "../transformers/transform-font.ts";
import { transformIcons } from "../transformers/transform-icons.ts";
import { transformImport } from "../transformers/transform-import.ts";
import { transformMenu } from "../transformers/transform-menu.ts";
import { transformRsc } from "../transformers/transform-rsc.ts";
import { transformRtl } from "../transformers/transform-rtl.ts";
import { transformTwPrefixes } from "../transformers/transform-tw-prefix.ts";
import { loadConfig } from "../tsconfig.ts";
import { transformCss } from "../updaters/update-css.ts";
import { transformCssVars } from "../updaters/update-css-vars.ts";
import {
  findCommonRoot,
  getPlannedFilePaths,
  resolveFilePath,
  rewriteResolvedImportsInContent,
} from "../updaters/update-files.ts";
import { massageTreeForFonts } from "../updaters/update-fonts.ts";

export type DryRunFile = {
  path: string;
  action: "create" | "overwrite" | "skip";
  content: string;
  existingContent?: string;
  type: string;
};

export type DryRunCss = {
  path: string;
  content: string;
  existingContent?: string;
  action: "create" | "update";
  cssVarsCount: number;
};

export type DryRunEnvVars = {
  path: string;
  variables: Record<string, string>;
  action: "create" | "update";
};

export type DryRunFont = {
  name: string;
  provider: string;
};

export type DryRunResult = {
  files: DryRunFile[];
  dependencies: string[];
  devDependencies: string[];
  css: DryRunCss | null;
  envVars: DryRunEnvVars | null;
  fonts: DryRunFont[];
  docs: string | null;
};

export async function dryRunComponents(
  components: string[],
  config: Config,
  options: {
    overwrite?: boolean;
    overwriteCssVars?: boolean;
    skipFonts?: boolean;
  } = {},
) {
  const result: DryRunResult = {
    files: [],
    dependencies: [],
    devDependencies: [],
    css: null,
    envVars: null,
    fonts: [],
    docs: null,
  };

  if (!components.length) {
    return result;
  }

  let tree = await resolveRegistryTree(components, configWithDefaults(config));

  if (!tree) {
    throw new Error("Failed to fetch components from registry.");
  }

  if (!options.skipFonts) {
    tree = await massageTreeForFonts(tree, config);
  }
  const supportedFontMarkers = getSupportedFontMarkers([tree]);

  result.dependencies = Array.from(new Set(tree.dependencies ?? []));
  result.devDependencies = Array.from(new Set(tree.devDependencies ?? []));

  result.docs = tree.docs ?? null;

  await processFiles(tree, config, result, options, supportedFontMarkers);

  await processCss(tree, config, result, options);

  processEnvVars(tree, config, result);

  if (!options.skipFonts) {
    processFonts(tree, result);
  }

  return result;
}

async function processFiles(
  tree: z.infer<typeof registryResolvedItemsTreeSchema>,
  config: Config,
  result: DryRunResult,
  options: { overwrite?: boolean },
  supportedFontMarkers: string[],
) {
  const files = tree.files;
  if (!files?.length) {
    return;
  }

  const [projectInfo, baseColor] = await Promise.all([
    getProjectInfo(config.resolvedPaths.cwd),
    config.tailwind.baseColor && !config.tailwind.cssVariables
      ? getRegistryBaseColor(config.tailwind.baseColor)
      : Promise.resolve(undefined),
  ]);
  let tsConfig: ReturnType<typeof loadConfig>;
  try {
    tsConfig = loadConfig(config.resolvedPaths.cwd);
  } catch {
    tsConfig = { resultType: "failed" } as ReturnType<typeof loadConfig>;
  }
  const plannedFilePaths = getPlannedFilePaths(files, config, {
    isSrcDir: projectInfo?.isSrcDir,
    framework: projectInfo?.framework.name,
  });

  const usedByUi = getFilesUsedByUi(files);
  const workspace = usedByUi.size ? await getWorkspaceConfig(config) : null;
  const uiConfig = workspace?.ui
    ? {
        ...config,
        resolvedPaths: {
          ...config.resolvedPaths,
          lib: workspace.ui.resolvedPaths.lib,
          hooks: workspace.ui.resolvedPaths.hooks,
        },
      }
    : config;

  for (let index = 0; index < files.length; index++) {
    const original = files[index];
    const isElsewhere = uiConfig !== config && original.type !== "registry:ui" && !usedByUi.has(original);
    const file = isElsewhere ? await importFromUiPackage(original, usedByUi, config) : original;
    if (!file.content) {
      continue;
    }

    const filePath = resolveFilePath(file, usedByUi.has(original) ? uiConfig : config, {
      isSrcDir: projectInfo?.isSrcDir,
      framework: projectInfo?.framework.name,
      commonRoot: findCommonRoot(
        files.map((f) => f.path),
        file.path,
      ),
      fileIndex: index,
    });

    if (!filePath) {
      continue;
    }

    const existingFile = existsSync(filePath);
    const relativePath = toRelativePath(config.resolvedPaths.cwd, filePath);

    const isUniversalItemFile = file.type === "registry:file" || file.type === "registry:item";
    const content =
      isEnvFile(filePath) || isUniversalItemFile
        ? file.content
        : await transform(
            {
              filename: file.path,
              raw: file.content,
              config,
              baseColor,
              isRemote: false,
              supportedFontMarkers,
            },
            [
              transformImport,
              transformRsc,
              transformCssVarsTransformer,
              transformTwPrefixes,
              transformIcons,
              transformMenu,
              transformRtl,
              transformFont,
              transformCleanup,
            ],
          );
    const finalContent =
      isEnvFile(filePath) || isUniversalItemFile
        ? content
        : await rewriteResolvedImportsInContent({
            config,
            content,
            filePaths: plannedFilePaths,
            projectInfo,
            resolvedPath: filePath,
            tsConfig,
          });

    let action: DryRunFile["action"] = "create";
    let oldContent: string | undefined;
    if (existingFile) {
      oldContent = await fs.readFile(filePath, "utf-8");
      if (isContentSame(oldContent, finalContent) || (!options.overwrite && isOwnUtils(filePath, oldContent, config))) {
        action = "skip";
      } else {
        action = "overwrite";
      }
    }

    result.files.push({
      path: relativePath,
      action,
      content: finalContent,
      ...(action === "overwrite" && { existingContent: oldContent }),
      type: file.type ?? "registry:ui",
    });
  }
}

async function processCss(
  tree: z.infer<typeof registryResolvedItemsTreeSchema>,
  config: Config,
  result: DryRunResult,
  options: { overwriteCssVars?: boolean },
) {
  const hasCss = tree.css && Object.keys(tree.css).length > 0;
  const hasCssVars = Object.keys(tree.cssVars ?? {}).length > 0;

  if (!config.resolvedPaths.tailwindCss || (!hasCss && !hasCssVars)) {
    return;
  }

  const cssFilepath = config.resolvedPaths.tailwindCss;
  const existingFile = existsSync(cssFilepath);
  const relativePath = toRelativePath(config.resolvedPaths.cwd, cssFilepath);

  const existingContent = existingFile ? await fs.readFile(cssFilepath, "utf8") : "";
  let output = existingContent;

  if (hasCssVars) {
    output = await transformCssVars(output, tree.cssVars!, config, {
      overwriteCssVars: options.overwriteCssVars,
    });
  }

  if (hasCss) {
    output = await transformCss(output, tree.css!);
  }

  let cssVarsCount = 0;
  if (tree.cssVars) {
    for (const vars of Object.values(tree.cssVars)) {
      if (vars) {
        cssVarsCount += Object.keys(vars).length;
      }
    }
  }

  result.css = {
    path: relativePath,
    content: output,
    ...(existingFile && { existingContent }),
    action: existingFile ? "update" : "create",
    cssVarsCount,
  };
}

function processEnvVars(tree: z.infer<typeof registryResolvedItemsTreeSchema>, config: Config, result: DryRunResult) {
  if (!tree.envVars || Object.keys(tree.envVars).length === 0) {
    return;
  }

  const envFilePath = path.join(config.resolvedPaths.cwd, ".env.local");
  const existingFile = existsSync(envFilePath);
  const relativePath = toRelativePath(config.resolvedPaths.cwd, envFilePath);

  result.envVars = {
    path: relativePath,
    variables: tree.envVars,
    action: existingFile ? "update" : "create",
  };
}

function processFonts(tree: z.infer<typeof registryResolvedItemsTreeSchema>, result: DryRunResult) {
  if (!tree.fonts?.length) {
    return;
  }

  for (const font of tree.fonts) {
    result.fonts.push({
      name: font.font.family,
      provider: font.font.provider === "google" ? "Google Fonts" : font.font.provider,
    });
  }
}
