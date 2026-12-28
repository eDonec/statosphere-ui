import path from "node:path";
import { addComponents } from "../add-components.ts";
import deepmerge from "../deepmerge.ts";
import fs from "../fs.ts";
import { resolveConfigPaths } from "../get-config.ts";
import { type IconLibraryName, iconLibraries } from "../icons/libraries.ts";
import { configWithDefaults } from "../registry/config.ts";
import { resolveRegistryTree } from "../registry/resolver.ts";
import { rawConfigSchema } from "../schema/schema.ts";
import { updateCss } from "../updaters/update-css.ts";
import { updateCssVars } from "../updaters/update-css-vars.ts";
import { updateDependencies } from "../updaters/update-dependencies.ts";
import { ensureRegistriesInConfig } from "../utils/registries.ts";

import type { TemplateInitOptions } from "./create-template.ts";

export async function fontsourceMonorepoInit(options: TemplateInitOptions) {
  const packagesUiPath = path.resolve(options.projectPath, "packages/ui");
  const appsWebPath = path.resolve(options.projectPath, "apps/web");

  const packagesUiConfigPath = path.resolve(packagesUiPath, "components.json");
  let packagesUiConfig = await fs.readJson(packagesUiConfigPath);
  if (options.registryBaseConfig) {
    packagesUiConfig = deepmerge(packagesUiConfig, options.registryBaseConfig);
  }
  packagesUiConfig.tailwind.baseColor = "neutral";
  if (options.rtl) {
    packagesUiConfig.rtl = true;
  }
  if (options.menuColor) {
    packagesUiConfig.menuColor = options.menuColor;
  }
  if (options.menuAccent) {
    packagesUiConfig.menuAccent = options.menuAccent;
  }
  if (options.iconLibrary) {
    packagesUiConfig.iconLibrary = options.iconLibrary;
  }
  await fs.writeJson(packagesUiConfigPath, packagesUiConfig, {
    spaces: 2,
  });

  const appsWebConfigPath = path.resolve(appsWebPath, "components.json");
  let appsWebConfig = await fs.readJson(appsWebConfigPath);
  if (options.registryBaseConfig) {
    appsWebConfig = deepmerge(appsWebConfig, options.registryBaseConfig);
  }
  appsWebConfig.tailwind.baseColor = "neutral";
  if (options.rtl) {
    appsWebConfig.rtl = true;
  }
  if (options.menuColor) {
    appsWebConfig.menuColor = options.menuColor;
  }
  if (options.menuAccent) {
    appsWebConfig.menuAccent = options.menuAccent;
  }
  if (options.iconLibrary) {
    appsWebConfig.iconLibrary = options.iconLibrary;
  }
  await fs.writeJson(appsWebConfigPath, appsWebConfig, { spaces: 2 });

  const resolvedPackagesUiConfig = await resolveConfigPaths(packagesUiPath, rawConfigSchema.parse(packagesUiConfig));
  const { config: packagesUiWithRegistries } = await ensureRegistriesInConfig(
    options.components,
    resolvedPackagesUiConfig,
    { silent: true },
  );
  await addComponents(options.components, packagesUiWithRegistries, {
    overwrite: true,
    silent: options.silent,
    isNewProject: true,
    skipFonts: true,
  });

  const resolvedAppsWebConfig = await resolveConfigPaths(appsWebPath, rawConfigSchema.parse(appsWebConfig));

  const tree = await resolveRegistryTree(options.components, configWithDefaults(packagesUiWithRegistries));
  if (tree?.fonts?.length) {
    const themeCssVars: Record<string, string> = {};
    const fontSourceDependencies = new Set<string>();

    for (const font of tree.fonts) {
      const fontName = font.name.replace(/^font-heading-/, "").replace("font-", "");
      const fontSourceDependency = font.font.dependency ?? `@fontsource-variable/${fontName}`;

      themeCssVars[font.font.variable] = font.font.family;
      fontSourceDependencies.add(fontSourceDependency);
    }

    await updateDependencies(Array.from(fontSourceDependencies), [], resolvedPackagesUiConfig, { silent: true });

    await updateCssVars(
      {
        theme: themeCssVars,
      },
      resolvedPackagesUiConfig,
      {
        silent: options.silent,
        overwriteCssVars: false,
        tailwindVersion: "v4",
      },
    );

    await updateCss(
      Object.fromEntries(Array.from(fontSourceDependencies).map((dependency) => [`@import "${dependency}"`, {}])),
      resolvedPackagesUiConfig,
      {
        silent: options.silent,
      },
    );
  }

  const iconLibrary = resolvedPackagesUiConfig.iconLibrary as IconLibraryName;
  if (iconLibrary && iconLibrary in iconLibraries) {
    const iconPackages = [...iconLibraries[iconLibrary].packages];
    await updateDependencies(iconPackages, [], resolvedPackagesUiConfig, {
      silent: true,
    });
    await updateDependencies(iconPackages, [], resolvedAppsWebConfig, {
      silent: true,
    });
  }

  return resolvedAppsWebConfig;
}
