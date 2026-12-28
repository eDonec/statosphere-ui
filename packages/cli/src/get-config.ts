import path from "node:path";
import fg from "./glob.ts";
import { highlighter } from "./highlighter.ts";
import { createJsonConfigExplorer } from "./json-config.ts";
import { BUILTIN_REGISTRIES } from "./registry/constants.ts";
import { resolveImportWithMetadata } from "./resolve-import.ts";
import { configSchema, rawConfigSchema, workspaceConfigSchema } from "./schema/schema.ts";
import type { z } from "./schema/z.ts";
import { type ConfigLoaderSuccessResult, loadConfig } from "./tsconfig.ts";

export const DEFAULT_STYLE = "nova";
export const DEFAULT_COMPONENTS = "@/components";
export const DEFAULT_UTILS = "@/lib/utils";
export const DEFAULT_TAILWIND_CSS = "src/styles.css";
export const DEFAULT_TAILWIND_CONFIG = "tailwind.config.js";
export const DEFAULT_TAILWIND_BASE_COLOR = "neutral";

export const explorer = createJsonConfigExplorer({
  filename: "components.json",
});

export type Config = z.infer<typeof configSchema>;

export async function getConfig(cwd: string) {
  const config = await getRawConfig(cwd);

  if (!config) {
    return null;
  }

  if (!config.iconLibrary) {
    config.iconLibrary = "lucide";
  }

  return await resolveConfigPaths(cwd, config);
}

export async function resolveConfigPaths(cwd: string, config: z.infer<typeof rawConfigSchema>) {
  config.registries = {
    ...BUILTIN_REGISTRIES,
    ...(config.registries || {}),
  };

  const tsConfig = await loadConfig(cwd);

  if (tsConfig.resultType === "failed") {
    throw new Error(`Failed to load ${config.tsx ? "tsconfig" : "jsconfig"}.json. ${tsConfig.message ?? ""}`.trim());
  }

  const resolvedUtils = await resolveAliasPath("utils", config.aliases["utils"], cwd, tsConfig);
  const resolvedComponents = await resolveAliasPath("components", config.aliases["components"], cwd, tsConfig);
  const resolvedUi = config.aliases["ui"]
    ? await resolveAliasPath("ui", config.aliases["ui"], cwd, tsConfig)
    : path.resolve(resolvedComponents ?? cwd, "ui");
  const resolvedLib = config.aliases["lib"]
    ? await resolveAliasPath("lib", config.aliases["lib"], cwd, tsConfig)
    : path.resolve(resolvedUtils ?? cwd, "..");
  const resolvedHooks = config.aliases["hooks"]
    ? await resolveAliasPath("hooks", config.aliases["hooks"], cwd, tsConfig)
    : path.resolve(resolvedComponents ?? cwd, "..", "hooks");

  assertResolvedAliases(cwd, {
    components: resolvedComponents,
    utils: resolvedUtils,
    ui: resolvedUi,
    lib: resolvedLib,
    hooks: resolvedHooks,
  });

  return configSchema.parse({
    ...config,
    resolvedPaths: {
      cwd,
      tailwindConfig: config.tailwind.config ? path.resolve(cwd, config.tailwind.config) : "",
      tailwindCss: path.resolve(cwd, config.tailwind.css),
      utils: resolvedUtils,
      components: resolvedComponents,
      ui: resolvedUi,
      lib: resolvedLib,
      hooks: resolvedHooks,
    },
  });
}

async function resolveAliasPath(
  aliasKey: "components" | "utils" | "ui" | "lib" | "hooks",
  alias: string,
  cwd: string,
  tsConfig: Pick<ConfigLoaderSuccessResult, "absoluteBaseUrl" | "paths">,
) {
  const resolved = await resolveImportWithMetadata(alias, {
    ...tsConfig,
    cwd,
  });

  if (!resolved?.path) {
    return null;
  }

  if (alias.startsWith("#") && resolved.path === path.resolve(cwd, alias)) {
    return null;
  }

  if (
    aliasKey !== "utils" &&
    (resolved.source === "package_imports" || resolved.source === "workspace_package_exports")
  ) {
    if (!resolved.matchedAlias.includes("*") && /[\\/]index\.[^\\/]+$/.test(resolved.path)) {
      return path.dirname(resolved.path);
    }

    if (resolved.matchedAlias.includes("*") && /\.[^\\/]+$/.test(resolved.path)) {
      return resolved.path.replace(/\.[^\\/]+$/, "");
    }
  }

  return resolved.path;
}

function assertResolvedAliases(
  cwd: string,
  resolvedAliases: Record<"components" | "utils" | "ui" | "lib" | "hooks", string | null>,
) {
  const missingAliases = ["components", "ui", "lib", "hooks", "utils"].filter(
    (key) => !resolvedAliases[key as keyof typeof resolvedAliases],
  );

  if (!missingAliases.length) {
    return;
  }

  throw new Error(
    [
      `Could not resolve the following aliases in ${highlighter.info(cwd)}: ${highlighter.info(
        missingAliases.join(", "),
      )}.`,
      `Configure path aliases in ${highlighter.info("tsconfig.json")} or imports in ${highlighter.info(
        "package.json",
      )} for this workspace and try again.`,
    ].join("\n"),
  );
}

export async function getRawConfig(cwd: string): Promise<z.infer<typeof rawConfigSchema> | null> {
  try {
    const configResult = await explorer.search(cwd);

    if (!configResult) {
      return null;
    }

    const config = rawConfigSchema.parse(configResult.config);

    if (config.registries) {
      for (const registryName of Object.keys(config.registries)) {
        if (registryName in BUILTIN_REGISTRIES) {
          throw new Error(`"${registryName}" is a built-in registry and cannot be overridden.`);
        }
      }
    }

    return config;
  } catch (error) {
    const componentPath = `${cwd}/components.json`;
    if (error instanceof Error && error.message.includes("reserved registry")) {
      throw error;
    }
    throw new Error(`Invalid configuration found in ${highlighter.info(componentPath)}.`);
  }
}

export async function getWorkspaceConfig(config: Config) {
  const resolvedAliases: Record<string, Config> = {};

  for (const key of Object.keys(config.aliases)) {
    if (!isAliasKey(key, config)) {
      continue;
    }

    const resolvedPath = config.resolvedPaths[key];
    const packageRoot = await findPackageRoot(config.resolvedPaths.cwd, resolvedPath);

    if (!packageRoot) {
      resolvedAliases[key] = config;
      continue;
    }

    const workspaceConfig = await getConfig(packageRoot);

    if (!workspaceConfig) {
      throw new Error(
        [
          `Could not load the workspace config in ${highlighter.info(packageRoot)}.`,
          `Add ${highlighter.info(
            "components.json",
          )} to this workspace and configure its path aliases or package imports, then try again.`,
        ].join("\n"),
      );
    }

    resolvedAliases[key] = workspaceConfig;
  }

  const result = workspaceConfigSchema.safeParse(resolvedAliases);
  if (!result.success) {
    return null;
  }

  return result.data;
}

export async function findPackageRoot(cwd: string, resolvedPath: string) {
  const commonRoot = findCommonRoot(cwd, resolvedPath);
  const relativePath = path.relative(commonRoot, resolvedPath).replaceAll("\\", "/");

  const packageRoots = await fg.glob("**/package.json", {
    cwd: commonRoot,
    deep: 3,
    ignore: ["**/node_modules/**", "**/dist/**", "**/build/**", "**/public/**"],
    suppressErrors: true,
  });

  const matchingPackageRoot = packageRoots
    .map((pkgPath) => path.dirname(pkgPath))
    .find((pkgDir) => relativePath.startsWith(pkgDir));

  return matchingPackageRoot ? path.join(commonRoot, matchingPackageRoot) : null;
}

function isAliasKey(key: string, config: Config): key is keyof Config["aliases"] {
  return Object.keys(config.resolvedPaths)
    .filter((key) => key !== "utils")
    .includes(key);
}

export function findCommonRoot(cwd: string, resolvedPath: string) {
  const parts1 = cwd.split(path.sep);
  const parts2 = resolvedPath.split(path.sep);
  const commonParts = [];

  for (let i = 0; i < Math.min(parts1.length, parts2.length); i++) {
    if (parts1[i] !== parts2[i]) {
      break;
    }
    commonParts.push(parts1[i]);
  }

  return commonParts.join(path.sep);
}

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export function createConfig(partial?: DeepPartial<Config>): Config {
  const defaultConfig: Config = {
    resolvedPaths: {
      cwd: process.cwd(),
      tailwindConfig: "",
      tailwindCss: "",
      utils: "",
      components: "",
      ui: "",
      lib: "",
      hooks: "",
    },
    style: "",
    tailwind: {
      config: "",
      css: "",
      baseColor: "",
      cssVariables: false,
    },
    rsc: false,
    tsx: true,
    aliases: {
      components: "",
      utils: "",
    },
    registries: {
      ...BUILTIN_REGISTRIES,
    },
  };

  if (partial) {
    return {
      ...defaultConfig,
      ...partial,
      resolvedPaths: {
        ...defaultConfig.resolvedPaths,
        ...(partial.resolvedPaths || {}),
      },
      tailwind: {
        ...defaultConfig.tailwind,
        ...(partial.tailwind || {}),
      },
      aliases: {
        ...defaultConfig.aliases,
        ...(partial.aliases || {}),
      },
      registries: {
        ...defaultConfig.registries,
        ...(partial.registries || {}),
      },
    };
  }

  return defaultConfig;
}
