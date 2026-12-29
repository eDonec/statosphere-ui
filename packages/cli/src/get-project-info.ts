import { promises as fsPromises } from "node:fs";
import path from "node:path";
import { FRAMEWORKS, type Framework } from "./frameworks.ts";
import fs from "./fs.ts";
import { type Config, getConfig, resolveConfigPaths } from "./get-config.ts";
import { getPackageInfo } from "./get-package-info.ts";
import fg from "./glob.ts";
import { getPackageImportAliases, getPackageImportPrefix } from "./package-imports.ts";
import type { PackageJson } from "./package-json.ts";
import { getBuiltinRegistryIndex } from "./registry/api.ts";
import { SITE_URL as PUBLIC_URL } from "./preset/site.ts";
import { FALLBACK_STYLE } from "./registry/constants.ts";
import type { rawConfigSchema } from "./schema/schema.ts";
import { z } from "./schema/z.ts";
import { loadConfig, parseJsonc } from "./tsconfig.ts";

export type TailwindVersion = "v3" | "v4" | null;

export type ProjectInfo = {
  framework: Framework;
  isSrcDir: boolean;
  isTsx: boolean;
  tailwindConfigFile: string | null;
  tailwindCssFile: string | null;
  tailwindVersion: TailwindVersion;
  frameworkVersion: string | null;
  aliasPrefix: string | null;
};

const PROJECT_SHARED_IGNORE = ["**/node_modules/**", ".next", "public", "dist", "build"];

const TS_CONFIG_SCHEMA = z.object({
  compilerOptions: z.object({
    paths: z.record(z.string(), z.string().or(z.array(z.string()))),
  }),
});

export async function getProjectInfo(cwd: string, opts?: { configCssFile?: string }): Promise<ProjectInfo | null> {
  const [
    configFiles,
    isSrcDir,
    isTsx,
    tailwindConfigFile,
    tailwindCssFile,
    tailwindVersion,
    aliasPrefixInfo,
    packageJson,
  ] = await Promise.all([
    fg.glob("**/stato.config.*", {
      cwd,
      deep: 3,
      ignore: PROJECT_SHARED_IGNORE,
      suppressErrors: true,
    }),
    fs.pathExists(path.resolve(cwd, "src")),
    isTypeScriptProject(cwd),
    getTailwindConfigFile(cwd),
    getTailwindCssFile(cwd, opts?.configCssFile),
    getTailwindVersion(cwd),
    getProjectAliasInfo(cwd),
    getPackageInfo(cwd, false),
  ]);

  const type: ProjectInfo = {
    framework: FRAMEWORKS["manual"],
    isSrcDir,
    isTsx,
    tailwindConfigFile,
    tailwindCssFile,
    tailwindVersion,
    frameworkVersion: null,
    aliasPrefix: aliasPrefixInfo.prefix,
  };

  const hasConfigFile = configFiles.some((file) => file.startsWith("stato.config."));
  const isLibrary = (packageJson as { statosphere?: boolean } | null)?.statosphere === true;

  if (hasConfigFile || (getStatosphereRange(packageJson) && !isLibrary)) {
    type.framework = FRAMEWORKS.statosphere;
    type.frameworkVersion = await getFrameworkVersion(type.framework, packageJson);
  }

  return type;
}

function getStatosphereRange(packageJson: PackageJson | null) {
  return packageJson?.dependencies?.statosphere ?? packageJson?.devDependencies?.statosphere;
}

export async function getFrameworkVersion(framework: Framework, packageJson: ReturnType<typeof getPackageInfo>) {
  if (!packageJson) {
    return null;
  }

  if (framework.name !== "statosphere") {
    return null;
  }

  const version = getStatosphereRange(packageJson);

  if (!version) {
    return null;
  }

  const versionMatch = version.match(/^[\^~]?(\d+\.\d+\.\d+)/);
  if (versionMatch) {
    return versionMatch[1];
  }

  const rangeMatch = version.match(/(\d+\.\d+\.\d+)/);
  if (rangeMatch) {
    return rangeMatch[1];
  }

  return version;
}

export async function getTailwindVersion(cwd: string): Promise<ProjectInfo["tailwindVersion"]> {
  const [packageInfo, config] = await Promise.all([getPackageInfo(cwd, false), getConfig(cwd)]);

  if (config?.tailwind?.config === "") {
    return "v4";
  }

  if (!packageInfo?.dependencies?.tailwindcss && !packageInfo?.devDependencies?.tailwindcss) {
    return null;
  }

  if (
    /^(?:\^|~)?3(?:\.\d+)*(?:-.*)?$/.test(
      packageInfo?.dependencies?.tailwindcss || packageInfo?.devDependencies?.tailwindcss || "",
    )
  ) {
    return "v3";
  }

  return "v4";
}

export async function getTailwindCssFile(cwd: string, configCssFile?: string) {
  if (configCssFile) {
    const resolvedPath = path.resolve(cwd, configCssFile);
    if (await fs.pathExists(resolvedPath)) {
      return configCssFile;
    }
  }

  const [files] = await Promise.all([
    fg.glob(["**/*.css", "**/*.scss"], {
      cwd,
      deep: 5,
      ignore: PROJECT_SHARED_IGNORE,
      suppressErrors: true,
    }),
  ]);

  if (!files.length) {
    return null;
  }

  for (const file of files) {
    const contents = await fs.readFile(path.resolve(cwd, file), "utf8");
    if (
      contents.includes(`@import "tailwindcss"`) ||
      contents.includes(`@import 'tailwindcss'`) ||
      contents.includes(`@tailwind base`)
    ) {
      return file;
    }
  }

  return null;
}

export async function getTailwindConfigFile(cwd: string) {
  const files = await fg.glob("tailwind.config.*", {
    cwd,
    deep: 3,
    ignore: PROJECT_SHARED_IGNORE,
  });

  if (!files.length) {
    return null;
  }

  return files[0];
}

export async function getTsConfigAliasPrefix(cwd: string) {
  const tsConfig = await loadConfig(cwd);
  const paths =
    tsConfig?.resultType === "success" && Object.entries(tsConfig.paths).length
      ? tsConfig.paths
      : (await getTsConfig(cwd))?.compilerOptions.paths;

  if (!paths || !Object.entries(paths).length) {
    return null;
  }

  for (const [alias, targets] of Object.entries(paths)) {
    const values = Array.isArray(targets) ? targets : [targets];

    if (
      values.includes("./*") ||
      values.includes("./src/*") ||
      values.includes("./app/*") ||
      values.includes("./resources/js/*")
    ) {
      return alias.replace(/\/\*$/, "");
    }
  }

  return Object.keys(paths)[0].replace(/\/\*$/, "");
}

export async function getProjectAliasInfo(cwd: string) {
  const tsConfigAliasPrefix = await getTsConfigAliasPrefix(cwd);
  const packageImportPrefix = getPackageImportPrefix(cwd);

  if (packageImportPrefix && tsConfigAliasPrefix?.startsWith("#")) {
    return {
      prefix: packageImportPrefix,
      source: "package_imports" as const,
    };
  }

  if (tsConfigAliasPrefix) {
    return {
      prefix: tsConfigAliasPrefix,
      source: "tsconfig_paths" as const,
    };
  }

  if (packageImportPrefix) {
    return {
      prefix: packageImportPrefix,
      source: "package_imports" as const,
    };
  }

  return {
    prefix: null,
    source: null,
  };
}

export async function isTypeScriptProject(cwd: string) {
  const files = await fg.glob("tsconfig.*", {
    cwd,
    deep: 1,
    ignore: PROJECT_SHARED_IGNORE,
  });

  return files.length > 0;
}

export async function getTsConfig(cwd: string) {
  for (const fallback of ["tsconfig.json", "tsconfig.web.json", "tsconfig.app.json"]) {
    const filePath = path.resolve(cwd, fallback);
    if (!(await fs.pathExists(filePath))) {
      continue;
    }

    const contents = await fs.readFile(filePath, "utf8");
    let parsed;

    try {
      parsed = parseJsonc(contents);
    } catch {
      continue;
    }

    const result = TS_CONFIG_SCHEMA.safeParse(parsed);

    if (result.error) {
      continue;
    }

    return result.data;
  }

  return null;
}

export async function getProjectConfig(
  cwd: string,
  defaultProjectInfo: ProjectInfo | null = null,
): Promise<Config | null> {
  const [existingConfig, projectInfo, aliasInfo] = await Promise.all([
    getConfig(cwd),
    !defaultProjectInfo ? getProjectInfo(cwd) : Promise.resolve(defaultProjectInfo),
    getProjectAliasInfo(cwd),
  ]);

  if (existingConfig) {
    return existingConfig;
  }

  if (
    !projectInfo ||
    !projectInfo.tailwindCssFile ||
    (projectInfo.tailwindVersion === "v3" && !projectInfo.tailwindConfigFile)
  ) {
    return null;
  }

  const packageImportAliases = aliasInfo.source === "package_imports" ? getPackageImportAliases(cwd) : null;

  if (!projectInfo.aliasPrefix) {
    return null;
  }

  const fallbackAliases = getAliasDefaultsFromPrefix(projectInfo.aliasPrefix, aliasInfo.source === "package_imports");

  const aliases =
    aliasInfo.source === "package_imports" && packageImportAliases
      ? derivePackageImportAliases({
          ...fallbackAliases,
          components: packageImportAliases.components ?? fallbackAliases.components,
          ui: packageImportAliases.ui ?? fallbackAliases.ui,
          hooks: packageImportAliases.hooks ?? fallbackAliases.hooks,
          lib: packageImportAliases.lib ?? fallbackAliases.lib,
          utils: packageImportAliases.utils ?? fallbackAliases.utils,
        })
      : fallbackAliases;

  if (!aliases.components || !aliases.utils) {
    return null;
  }

  const config: z.infer<typeof rawConfigSchema> = {
    $schema: `${PUBLIC_URL}/schema.json`,
    rsc: false,
    tsx: projectInfo.isTsx,
    style: FALLBACK_STYLE,
    tailwind: {
      config: projectInfo.tailwindConfigFile ?? "",
      baseColor: "zinc",
      css: projectInfo.tailwindCssFile,
      cssVariables: true,
      prefix: "",
    },
    iconLibrary: "lucide",
    aliases,
  };

  return await resolveConfigPaths(cwd, config);
}

function getAliasDefaultsFromPrefix(aliasPrefix: string, isPackageImport: boolean = false) {
  if (isPackageImport && aliasPrefix === "#") {
    return {
      components: "",
      ui: undefined,
      hooks: undefined,
      lib: undefined,
      utils: "",
    };
  }

  return {
    components: `${aliasPrefix}/components`,
    ui: `${aliasPrefix}/components/ui`,
    hooks: `${aliasPrefix}/hooks`,
    lib: `${aliasPrefix}/lib`,
    utils: `${aliasPrefix}/lib/utils`,
  };
}

function derivePackageImportAliases(aliases: {
  components: string;
  ui?: string;
  hooks?: string;
  lib?: string;
  utils: string;
}) {
  const derivedAliases = { ...aliases };

  if (!derivedAliases.ui && derivedAliases.components) {
    derivedAliases.ui = `${derivedAliases.components}/ui`;
  }

  if (!derivedAliases.lib && derivedAliases.utils.endsWith("/utils")) {
    derivedAliases.lib = derivedAliases.utils.slice(0, -"/utils".length);
  }

  if (!derivedAliases.utils && derivedAliases.lib) {
    derivedAliases.utils = `${derivedAliases.lib}/utils`;
  }

  return derivedAliases;
}

export async function getProjectTailwindVersionFromConfig(config: {
  resolvedPaths: Pick<Config["resolvedPaths"], "cwd">;
}): Promise<TailwindVersion> {
  if (!config.resolvedPaths?.cwd) {
    return "v3";
  }

  const projectInfo = await getProjectInfo(config.resolvedPaths.cwd);

  if (!projectInfo?.tailwindVersion) {
    return null;
  }

  return projectInfo.tailwindVersion;
}

export async function getProjectComponents(cwd: string) {
  const existingConfig = await getConfig(cwd);
  if (!existingConfig) {
    return [];
  }

  const resolvedConfig = await resolveConfigPaths(cwd, existingConfig);
  const uiDir = resolvedConfig.resolvedPaths.ui;
  if (!fs.existsSync(uiDir)) {
    return [];
  }

  const registryIndex = await getBuiltinRegistryIndex();
  const registryNames = new Set(registryIndex?.map((item) => item.name) ?? []);

  const files = await fsPromises.readdir(uiDir);
  return files
    .filter((f) => /\.(tsx|jsx)$/.test(f))
    .map((f) => path.basename(f, path.extname(f)))
    .filter((name) => registryNames.has(name));
}
