import path from "node:path";
import fs from "../fs.ts";
import type { Config } from "../get-config.ts";
import { getPackageJsonRegistries, getRegistriesIndex } from "../registry/api.ts";
import { BUILTIN_REGISTRIES } from "../registry/constants.ts";
import { resolveRegistryNamespaces } from "../registry/namespaces.ts";
import { spinner } from "../spinner.ts";

export async function ensureRegistriesInConfig(
  components: string[],
  config: Config,
  options: {
    silent?: boolean;
    writeFile?: boolean;
  } = {},
) {
  options = {
    silent: false,
    writeFile: true,
    ...options,
  };

  const registryNames = await resolveRegistryNamespaces(components, config);

  const missingRegistries = registryNames.filter(
    (registry) => !config.registries?.[registry] && !Object.keys(BUILTIN_REGISTRIES).includes(registry),
  );

  if (missingRegistries.length === 0) {
    return {
      config,
      newRegistries: [],
      discoveredRegistries: {},
      packageJsonRegistries: {},
    };
  }

  const declaredRegistries = await getPackageJsonRegistries(config.resolvedPaths.cwd);
  const packageJsonRegistries: NonNullable<Config["registries"]> = {};
  const unresolvedRegistries: string[] = [];
  for (const registry of missingRegistries) {
    if (declaredRegistries[registry]) {
      packageJsonRegistries[registry] = declaredRegistries[registry];
    } else {
      unresolvedRegistries.push(registry);
    }
  }

  const discoveredRegistries: Record<string, string> = {};
  if (unresolvedRegistries.length > 0) {
    const registryIndex = await getRegistriesIndex({
      useCache: process.env.NODE_ENV !== "development",
    });

    if (registryIndex) {
      for (const registry of unresolvedRegistries) {
        if (registryIndex[registry]) {
          discoveredRegistries[registry] = registryIndex[registry];
        }
      }
    }
  }

  const foundRegistries = {
    ...packageJsonRegistries,
    ...discoveredRegistries,
  };

  if (Object.keys(foundRegistries).length === 0) {
    return {
      config,
      newRegistries: [],
      discoveredRegistries: {},
      packageJsonRegistries: {},
    };
  }

  const existingRegistries = Object.fromEntries(
    Object.entries(config.registries || {}).filter(([key]) => !Object.keys(BUILTIN_REGISTRIES).includes(key)),
  );

  const newConfigWithRegistries = {
    ...config,
    registries: {
      ...existingRegistries,
      ...foundRegistries,
    },
  };

  if (options.writeFile && Object.keys(discoveredRegistries).length > 0) {
    const configPath = path.resolve(config.resolvedPaths.cwd, "components.json");
    if (fs.existsSync(configPath)) {
      const configSpinner = spinner("Updating components.json.", {
        silent: options.silent,
      }).start();
      const rawConfig = await fs.readJson(configPath);
      const updatedConfig = {
        ...rawConfig,
        registries: {
          ...rawConfig.registries,
          ...discoveredRegistries,
        },
      };
      await fs.writeFile(configPath, `${JSON.stringify(updatedConfig, null, 2)}\n`, "utf-8");
      configSpinner.succeed();
    }
  }

  return {
    config: newConfigWithRegistries,
    newRegistries: Object.keys(foundRegistries),
    discoveredRegistries,
    packageJsonRegistries,
  };
}
