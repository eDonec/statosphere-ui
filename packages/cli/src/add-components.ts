import path from "node:path";
import { getSupportedFontMarkers } from "./font-markers.ts";
import { type Config, findCommonRoot, findPackageRoot, getWorkspaceConfig } from "./get-config.ts";
import { getProjectTailwindVersionFromConfig } from "./get-project-info.ts";
import { isSafeTarget } from "./is-safe-target.ts";
import { logger } from "./logger.ts";
import { getRegistryItems } from "./registry/api.ts";
import { configWithDefaults } from "./registry/config.ts";
import { resolveRegistryTree } from "./registry/resolver.ts";
import { relativePath } from "./relative-path.ts";
import {
  type configSchema,
  type registryItemFileSchema,
  registryItemSchema,
  type workspaceConfigSchema,
} from "./schema/schema.ts";
import { z } from "./schema/z.ts";
import { getFilesUsedByUi, importFromUiPackage } from "./shared-files.ts";
import { spinner } from "./spinner.ts";
import { requireStatosphere } from "./statosphere-version.ts";
import { getTargetAliasKey, type TargetAliasKey } from "./target-aliases.ts";
import { updateCss } from "./updaters/update-css.ts";
import { updateDependencies } from "./updaters/update-dependencies.ts";
import { updateEnvVars } from "./updaters/update-env-vars.ts";
import { updateFiles } from "./updaters/update-files.ts";
import { massageTreeForFonts } from "./updaters/update-fonts.ts";
import { updateTailwindConfig } from "./updaters/update-tailwind-config.ts";

export interface AddComponentsOptions {
  overwrite?: boolean;
  overwriteCssVars?: boolean;
  silent?: boolean;
  interactive?: boolean;
  resolvedTree?: NonNullable<Awaited<ReturnType<typeof resolveRegistryTree>>>;
  isNewProject?: boolean;
  skipFonts?: boolean;
  registryHeaders?: Record<string, Record<string, string>>;
  path?: string;
}

type AddWorkspaceComponentsOptions = AddComponentsOptions & {
  isRemote?: boolean;
};

export async function addComponents(components: string[], config: Config, options: AddComponentsOptions) {
  options = {
    overwrite: false,
    silent: false,
    interactive: true,
    isNewProject: false,
    ...options,
  };

  const workspaceConfig = await getWorkspaceConfig(config);
  if (workspaceConfig?.ui && workspaceConfig.ui.resolvedPaths.cwd !== config.resolvedPaths.cwd) {
    return await addWorkspaceComponents(components, config, workspaceConfig, {
      ...options,
      isRemote: components?.length === 1 && !!components[0].match(/\/chat\/b\//),
    });
  }

  return await addProjectComponents(components, config, {
    ...options,
    skipFonts: options.skipFonts,
  });
}

async function addProjectComponents(
  components: string[],
  config: z.infer<typeof configSchema>,
  options: AddComponentsOptions,
) {
  if (!components.length) {
    return;
  }

  let tree = await resolveAndValidateRegistryTree(components, config, options);
  await requireStatosphere([config.resolvedPaths.cwd], tree.dependencies);

  const tailwindVersion = await getProjectTailwindVersionFromConfig(config);

  if (!options.skipFonts) {
    tree = await massageTreeForFonts(tree, config);
  }

  const supportedFontMarkers = getSupportedFontMarkers([tree]);

  await updateDependencies(tree.dependencies, tree.devDependencies, config, {
    silent: options.silent,
    interactive: options.interactive,
  });

  await updateTailwindConfig(tree.tailwind?.config, config, {
    silent: options.silent,
    tailwindVersion,
  });

  await updateEnvVars(tree.envVars, config, {
    silent: options.silent,
  });

  await updateFiles(tree.files, config, {
    overwrite: options.overwrite,
    silent: options.silent,
    interactive: options.interactive,
    path: options.path,
    supportedFontMarkers,
  });

  const overwriteCssVars = await resolveOverwriteCssVars(tree, components, config, options.overwriteCssVars);
  await updateCss(tree.css, config, {
    silent: options.silent,
    cssVars: tree.cssVars,
    cleanupDefaultNextStyles: options.isNewProject,
    overwriteCssVars,
    tailwindVersion,
    tailwindConfig: tree.tailwind?.config,
  });

  if (tree.docs) {
    logger.info(tree.docs);
  }
}

async function addWorkspaceComponents(
  components: string[],
  config: z.infer<typeof configSchema>,
  workspaceConfig: z.infer<typeof workspaceConfigSchema>,
  options: AddWorkspaceComponentsOptions,
) {
  if (!components.length) {
    return;
  }

  let tree = await resolveAndValidateRegistryTree(components, config, options);
  await requireStatosphere([config.resolvedPaths.cwd, workspaceConfig.ui.resolvedPaths.cwd], tree.dependencies);

  const filesCreated: string[] = [];
  const filesUpdated: string[] = [];
  const filesSkipped: string[] = [];

  const rootSpinner = spinner(`Installing components.`)?.start();

  const mainTargetConfig = workspaceConfig.ui;
  const tailwindVersion = await getProjectTailwindVersionFromConfig(mainTargetConfig);
  const workspaceRoot = findCommonRoot(config.resolvedPaths.cwd, mainTargetConfig.resolvedPaths.ui);

  tree = await massageTreeForFonts(tree, config);
  const supportedFontMarkers = getSupportedFontMarkers([tree]);

  await updateDependencies(tree.dependencies, tree.devDependencies, mainTargetConfig, {
    silent: true,
    interactive: options.interactive,
  });

  let tailwindConfigWarning: string | undefined;
  if (tree.tailwind?.config) {
    tailwindConfigWarning = await updateTailwindConfig(tree.tailwind?.config, mainTargetConfig, {
      silent: true,
      tailwindVersion,
      workspaceRoot,
    });
    if (!tailwindConfigWarning) {
      filesUpdated.push(relativePath(workspaceRoot, mainTargetConfig.resolvedPaths.tailwindConfig));
    }
  }

  if (tree.envVars) {
    await updateEnvVars(tree.envVars, mainTargetConfig, {
      silent: true,
    });
  }

  const filesByTarget = new Map<TargetAliasKey, typeof tree.files>();
  const FILE_TYPE_TO_CONFIG_KEY: Record<string, TargetAliasKey> = {
    "registry:ui": "ui",
    "registry:hook": "hooks",
    "registry:lib": "lib",
  };
  const usedByUi = getFilesUsedByUi(tree.files ?? []);
  const getTargetConfigKeyForFile = (file: z.infer<typeof registryItemFileSchema>) => {
    if (usedByUi.has(file)) {
      return "ui";
    }
    return getTargetAliasKey(file.target) ?? FILE_TYPE_TO_CONFIG_KEY[file.type || "registry:ui"] ?? "components";
  };
  const getTargetConfigForKey = (configKey: TargetAliasKey) => {
    return configKey && workspaceConfig[configKey] ? workspaceConfig[configKey] : config;
  };

  for (const file of tree.files ?? []) {
    const targetKey = getTargetConfigKeyForFile(file);
    if (!filesByTarget.has(targetKey)) {
      filesByTarget.set(targetKey, []);
    }
    filesByTarget.get(targetKey)!.push(file);
  }

  for (const targetKey of Array.from(filesByTarget.keys())) {
    const targetConfig = getTargetConfigForKey(targetKey);
    const ownFiles = filesByTarget.get(targetKey)!;
    const targetFiles =
      targetConfig.resolvedPaths.cwd === mainTargetConfig.resolvedPaths.cwd
        ? ownFiles
        : await Promise.all(ownFiles.map((file) => importFromUiPackage(file, usedByUi, config)));
    const plannedFiles = (tree.files ?? []).filter((file) => {
      const fileTargetConfig = getTargetConfigForKey(getTargetConfigKeyForFile(file));

      return fileTargetConfig.resolvedPaths.cwd === targetConfig.resolvedPaths.cwd;
    });

    const typeWorkspaceRoot = findCommonRoot(
      config.resolvedPaths.cwd,
      targetConfig.resolvedPaths.ui || targetConfig.resolvedPaths.cwd,
    );
    const packageRoot =
      (await findPackageRoot(typeWorkspaceRoot, targetConfig.resolvedPaths.cwd)) ?? targetConfig.resolvedPaths.cwd;

    const files = await updateFiles(targetFiles, targetConfig, {
      overwrite: options.overwrite,
      silent: true,
      interactive: options.interactive,
      rootSpinner,
      isRemote: options.isRemote,
      isWorkspace: true,
      path: options.path,
      plannedFiles,
      supportedFontMarkers,
    });

    filesCreated.push(
      ...files.filesCreated.map((file) => relativePath(typeWorkspaceRoot, path.join(packageRoot, file))),
    );
    filesUpdated.push(
      ...files.filesUpdated.map((file) => relativePath(typeWorkspaceRoot, path.join(packageRoot, file))),
    );
    filesSkipped.push(
      ...files.filesSkipped.map((file) => relativePath(typeWorkspaceRoot, path.join(packageRoot, file))),
    );
  }

  const overwriteCssVars = await resolveOverwriteCssVars(tree, components, config, options.overwriteCssVars);
  await updateCss(tree.css, mainTargetConfig, {
    silent: true,
    cssVars: tree.cssVars,
    overwriteCssVars,
    tailwindVersion,
    tailwindConfig: tree.tailwind?.config,
  });
  if (tree.cssVars || tree.css) {
    filesUpdated.push(relativePath(workspaceRoot, mainTargetConfig.resolvedPaths.tailwindCss));
  }

  rootSpinner?.succeed();

  const dedupedCreated = Array.from(new Set(filesCreated)).sort();
  const dedupedUpdated = Array.from(new Set(filesUpdated.filter((file) => !filesCreated.includes(file)))).sort();
  const dedupedSkipped = Array.from(new Set(filesSkipped)).sort();

  const hasUpdatedFiles = dedupedCreated.length || dedupedUpdated.length;
  if (!hasUpdatedFiles && !dedupedSkipped.length) {
    spinner(`No files updated.`, {
      silent: options.silent,
    })?.info();
  }

  if (dedupedCreated.length) {
    spinner(`Created ${dedupedCreated.length} ${dedupedCreated.length === 1 ? "file" : "files"}:`, {
      silent: options.silent,
    })?.succeed();
    for (const file of dedupedCreated) {
      logger.log(`  - ${file}`);
    }
  }

  if (dedupedUpdated.length) {
    spinner(`Updated ${dedupedUpdated.length} ${dedupedUpdated.length === 1 ? "file" : "files"}:`, {
      silent: options.silent,
    })?.info();
    for (const file of dedupedUpdated) {
      logger.log(`  - ${file}`);
    }
  }

  if (dedupedSkipped.length) {
    spinner(
      `Skipped ${dedupedSkipped.length} ${
        dedupedSkipped.length === 1 ? "file" : "files"
      }: (use --overwrite to overwrite)`,
      {
        silent: options.silent,
      },
    )?.info();
    for (const file of dedupedSkipped) {
      logger.log(`  - ${file}`);
    }
  }

  if (tailwindConfigWarning && !options.silent) {
    logger.warn(tailwindConfigWarning);
  }

  if (tree.docs) {
    logger.info(tree.docs);
  }
}

async function resolveAndValidateRegistryTree(
  components: string[],
  config: z.infer<typeof configSchema>,
  options: AddComponentsOptions,
) {
  const registrySpinner = spinner(`Checking registry.`, {
    silent: options.silent,
  })?.start();
  const tree = options.resolvedTree ?? (await resolveRegistryTree(components, configWithDefaults(config)));

  if (!tree) {
    registrySpinner?.fail();
    throw new Error("Failed to fetch components from registry.");
  }

  try {
    validateFilesTarget(tree.files ?? [], config.resolvedPaths.cwd);
  } catch (error) {
    registrySpinner?.fail();
    throw error;
  }

  registrySpinner?.succeed();

  return tree;
}

async function resolveOverwriteCssVars(
  tree: NonNullable<Awaited<ReturnType<typeof resolveRegistryTree>>>,
  components: z.infer<typeof registryItemSchema>["name"][],
  config: z.infer<typeof configSchema>,
  overwriteCssVars?: boolean,
) {
  if (!tree.cssVars || Object.keys(tree.cssVars).length === 0) {
    return undefined;
  }

  return overwriteCssVars ?? shouldOverwriteCssVars(components, config);
}

async function shouldOverwriteCssVars(
  components: z.infer<typeof registryItemSchema>["name"][],
  config: z.infer<typeof configSchema>,
) {
  const result = await getRegistryItems(components, { config });
  const payload = z.array(registryItemSchema).parse(result);

  return payload.some(
    (component) =>
      component.type === "registry:theme" ||
      component.type === "registry:style" ||
      component.type === "registry:font" ||
      component.type === "registry:base",
  );
}

export function validateFilesTarget(files: z.infer<typeof registryItemFileSchema>[], cwd: string) {
  for (const file of files) {
    const locationField = file?.target ?? file?.path;
    if (!locationField) {
      continue;
    }

    if (!isSafeTarget(locationField, cwd)) {
      throw new Error(`We found an unsafe file path "${locationField}" in the registry item. Installation aborted.`);
    }
  }
}
