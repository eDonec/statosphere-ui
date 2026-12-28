import { existsSync } from "node:fs";
import path from "node:path";
import { type Config, explorer } from "../get-config.ts";
import { createJsonConfigExplorer } from "../json-config.ts";
import {
  configJsonSchema,
  type registriesIndexSchema,
  registriesSchema,
  registryBaseColorSchema,
  registryConfigSchema,
  registryIndexSchema,
  type registryItemSchema,
  registrySchema,
} from "../schema/schema.ts";
import { z } from "../schema/z.ts";
import { resolveGitHubRegistrySource } from "./address.ts";
import { buildUrlAndHeadersForRegistryItem } from "./builder.ts";
import { configWithDefaults } from "./config.ts";
import { BASE_COLORS, BUILTIN_REGISTRIES, REGISTRY_URL } from "./constants.ts";
import { setRegistryHeaders, withRegistryContext } from "./context.ts";
import {
  ConfigParseError,
  RegistriesIndexParseError,
  RegistryInvalidNamespaceError,
  RegistryNotFoundError,
  RegistryParseError,
  RegistryValidationError,
} from "./errors.ts";
import { fetchRegistry } from "./fetcher.ts";
import { fetchGitHubRegistryCatalog } from "./github.ts";
import { fetchRegistryItems, resolveRegistryTree } from "./resolver.ts";
import { isUrl } from "./utils.ts";

const packageRegistriesExplorer = createJsonConfigExplorer({
  filename: "package.json",
  property: "registries",
});

const registriesConfigFileSchema = z.object({
  registries: registryConfigSchema.optional(),
});

type RegistryApiOptions = {
  config?: Partial<Config>;
  useCache?: boolean;
};

type RegistrySearchParams = {
  query?: string;
  types?: string[];
  limit?: number;
  offset?: number;
};

type GetRegistryOptions = RegistryApiOptions & {
  searchParams?: RegistrySearchParams;
};

function appendSearchParamsToUrl(url: string, searchParams?: RegistrySearchParams) {
  if (!searchParams) {
    return url;
  }

  const parsedUrl = new URL(url);

  if (searchParams.query) {
    parsedUrl.searchParams.set("q", searchParams.query);
  }

  if (searchParams.types?.length) {
    parsedUrl.searchParams.set("type", searchParams.types.join(","));
  }

  if (searchParams.limit !== undefined) {
    parsedUrl.searchParams.set("limit", String(searchParams.limit));
  }

  if (searchParams.offset !== undefined) {
    parsedUrl.searchParams.set("offset", String(searchParams.offset));
  }

  return parsedUrl.toString();
}

export async function getRegistry(name: string, options?: GetRegistryOptions) {
  return withRegistryContext(() => getRegistryWithContext(name, options));
}

async function getRegistryWithContext(name: string, options?: GetRegistryOptions) {
  const { config, useCache, searchParams } = options || {};

  if (isUrl(name)) {
    const url = appendSearchParamsToUrl(name, searchParams);
    const [result] = await fetchRegistry([url], { useCache });
    return parseRegistryCatalog(name, result);
  }

  const githubSource = resolveGitHubRegistrySource(name);
  if (githubSource) {
    return fetchGitHubRegistryCatalog(githubSource, { useCache });
  }

  if (!name.startsWith("@")) {
    throw new RegistryInvalidNamespaceError(name);
  }

  let registryName = name;
  if (!registryName.endsWith("/registry")) {
    registryName = `${registryName}/registry`;
  }

  const urlAndHeaders = buildUrlAndHeadersForRegistryItem(registryName as `@${string}`, configWithDefaults(config));

  if (!urlAndHeaders?.url) {
    throw new RegistryNotFoundError(registryName);
  }

  const url = appendSearchParamsToUrl(urlAndHeaders.url, searchParams);

  if (urlAndHeaders.headers && Object.keys(urlAndHeaders.headers).length > 0) {
    setRegistryHeaders({
      [url]: urlAndHeaders.headers,
    });
  }

  const [result] = await fetchRegistry([url], { useCache });

  return parseRegistryCatalog(registryName, result);
}

function parseRegistryCatalog(name: string, result: unknown) {
  try {
    const registry = registrySchema.parse(result);

    if (registry.include?.length) {
      throw new RegistryValidationError(
        `Registry catalog "${name}" uses "include", but consumer registry endpoints must serve a resolved registry catalog. Run "npx @statosphere/ui-cli build" and serve the built registry.json, or use loadRegistry() in a dynamic route.`,
        {
          context: {
            registry: name,
            include: registry.include,
          },
          suggestion:
            "Serve a flattened registry.json for CLI consumers. Source registry.json files with include are supported by stato-ui build and loadRegistry().",
        },
      );
    }

    return registry;
  } catch (error) {
    if (error instanceof RegistryValidationError) {
      throw error;
    }

    throw new RegistryParseError(name, error, {
      subject: "registry catalog",
      suggestion:
        "The registry catalog may be corrupted or have an invalid format. Please make sure it returns a valid registry.json object. See https://ui.statosphere.dev/schema/registry.json.",
    });
  }
}

export async function getRegistryItems(items: string[], options?: RegistryApiOptions) {
  const { config, useCache = false } = options || {};

  return withRegistryContext(() => fetchRegistryItems(items, configWithDefaults(config), { useCache }));
}

export async function resolveRegistryItems(items: string[], options?: RegistryApiOptions) {
  const { config, useCache = false } = options || {};

  return withRegistryContext(() => resolveRegistryTree(items, configWithDefaults(config), { useCache }));
}

export async function getRegistriesConfig(cwd: string, options?: { useCache?: boolean }) {
  const { useCache = true } = options || {};

  if (!useCache) {
    explorer.clearCaches();
    packageRegistriesExplorer.clearCaches();
  }

  const packageJsonRegistries = await getPackageJsonRegistries(cwd);

  const componentsJsonPath = path.resolve(cwd, "components.json");
  if (existsSync(componentsJsonPath)) {
    const configResult = await explorer.load(componentsJsonPath);
    const config = parseRegistriesConfig(cwd, configResult?.config, "components.json");

    return {
      registries: {
        ...BUILTIN_REGISTRIES,
        ...packageJsonRegistries,
        ...config.registries,
      },
    };
  }

  return {
    registries: packageJsonRegistries,
  };
}

export async function getPackageJsonRegistries(cwd: string): Promise<z.infer<typeof registryConfigSchema>> {
  const packageJsonPath = path.resolve(cwd, "package.json");
  if (!existsSync(packageJsonPath)) {
    return {};
  }

  const configResult = await packageRegistriesExplorer.load(packageJsonPath);
  return parseRegistriesConfig(
    cwd,
    {
      registries: configResult?.config,
    },
    "package.json",
  ).registries;
}

function parseRegistriesConfig(cwd: string, config: unknown, configFile: "components.json" | "package.json") {
  const result = registriesConfigFileSchema.safeParse(config);

  if (!result.success) {
    throw new ConfigParseError(cwd, result.error, configFile);
  }

  return {
    registries: result.data.registries || {},
  };
}

export async function getBuiltinRegistryIndex() {
  const [result] = await fetchRegistry(["index.json"]);

  return registryIndexSchema.parse(result);
}

export async function getRegistryBaseColors() {
  return BASE_COLORS;
}

export async function getRegistryBaseColor(baseColor: string) {
  const [result] = await fetchRegistry([`colors/${baseColor}.json`]);

  return registryBaseColorSchema.parse(result);
}

export async function resolveTree(index: z.infer<typeof registryIndexSchema>, names: string[]) {
  const tree: z.infer<typeof registryIndexSchema> = [];

  for (const name of names) {
    const entry = index.find((entry) => entry.name === name);

    if (!entry) {
      continue;
    }

    tree.push(entry);

    if (entry.registryDependencies) {
      const dependencies = await resolveTree(index, entry.registryDependencies);
      tree.push(...dependencies);
    }
  }

  return tree.filter((component, index, self) => self.findIndex((c) => c.name === component.name) === index);
}

export async function getItemTargetPath(
  config: Config,
  item: Pick<z.infer<typeof registryItemSchema>, "type">,
  override?: string,
) {
  if (override) {
    return override;
  }

  if (item.type === "registry:ui") {
    return config.resolvedPaths.ui ?? config.resolvedPaths.components;
  }

  const [parent, type] = item.type?.split(":") ?? [];
  if (!(parent in config.resolvedPaths)) {
    return null;
  }

  return path.join(config.resolvedPaths[parent as keyof typeof config.resolvedPaths], type);
}

export async function getRegistries(options?: { useCache?: boolean }) {
  options = {
    useCache: true,
    ...options,
  };

  const url = `${REGISTRY_URL}/registries.json`;
  const [data] = await fetchRegistry([url], {
    useCache: options.useCache,
  });

  try {
    return registriesSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new RegistriesIndexParseError(error);
    }

    throw error;
  }
}

export async function getRegistriesIndex(options?: { useCache?: boolean }) {
  const registries = await getRegistries(options);
  if (!registries) return null;
  return Object.fromEntries(registries.map((r) => [r.name, r.url])) as z.infer<typeof registriesIndexSchema>;
}

export async function getPresets(options?: { useCache?: boolean }) {
  options = {
    useCache: true,
    ...options,
  };

  const url = `${REGISTRY_URL}/config.json`;
  const [data] = await fetchRegistry([url], {
    useCache: options.useCache,
  });

  const result = configJsonSchema.parse(data);
  return result.presets;
}

export async function getPreset(name: string, options?: { useCache?: boolean }) {
  const presets = await getPresets(options);
  return presets.find((preset) => preset.name.toLowerCase() === name.toLowerCase()) ?? null;
}
