import fuzzysort from "fuzzysort";
import type { Config } from "../get-config.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import {
  registryItemTypeSchema,
  type registryPaginationSchema,
  type searchResultErrorSchema,
  type searchResultItemSchema,
  searchResultsSchema,
} from "../schema/schema.ts";
import { z } from "../schema/z.ts";

import { resolveGitHubRegistrySource } from "./address.ts";
import { getRegistry } from "./api.ts";
import { BUILTIN_REGISTRIES } from "./constants.ts";
import { withRegistryContext } from "./context.ts";

export function resolveSearchRegistries(registries: string[], config?: Partial<Config>): string[] {
  if (registries.length > 0) {
    return registries;
  }

  return Object.keys(config?.registries ?? {}).filter((registry) => !(registry in BUILTIN_REGISTRIES));
}

export const SEARCH_CONCURRENCY = 8;

type SearchRegistriesOptions = {
  query?: string;
  types?: string[];
  limit?: number;
  offset?: number;
  config?: Partial<Config>;
  useCache?: boolean;
  continueOnError?: boolean;
};

async function mapSettledWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<PromiseSettledResult<R>[]> {
  const results: PromiseSettledResult<R>[] = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      try {
        results[index] = { status: "fulfilled", value: await fn(items[index]) };
      } catch (reason) {
        results[index] = { status: "rejected", reason };
      }
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);

  return results;
}

export async function searchRegistries(registries: string[], options?: SearchRegistriesOptions) {
  return withRegistryContext(() => searchRegistriesWithContext(registries, options));
}

async function searchRegistriesWithContext(registries: string[], options?: SearchRegistriesOptions) {
  const { query, types, limit, offset, config, useCache = false, continueOnError } = options || {};

  const errors: z.infer<typeof searchResultErrorSchema>[] = [];

  const isSingleRegistry = registries.length === 1;
  const wireTypes = types?.map((type) => toRegistryItemType(type));
  const searchParams = isSingleRegistry
    ? { query, types: wireTypes, limit, offset }
    : {
        query,
        types: wireTypes,
        limit: limit !== undefined ? (offset || 0) + limit : undefined,
        offset: undefined,
      };

  const outcomes = await mapSettledWithConcurrency(registries, SEARCH_CONCURRENCY, (registry) =>
    getRegistry(registry, { config, useCache, searchParams }),
  );

  let localItems: z.infer<typeof searchResultItemSchema>[] = [];
  const serverResults: {
    items: z.infer<typeof searchResultItemSchema>[];
    pagination: z.infer<typeof registryPaginationSchema>;
  }[] = [];

  for (let index = 0; index < registries.length; index++) {
    const registry = registries[index];
    const outcome = outcomes[index];

    if (outcome.status === "rejected") {
      if (!continueOnError) {
        throw outcome.reason;
      }
      errors.push({
        registry,
        message: outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason),
      });
      continue;
    }

    const itemsWithRegistry = (outcome.value.items || []).map((item) => ({
      name: item.name,
      title: item.title,
      type: item.type,
      description: item.description,
      registry,
      addCommandArgument: buildRegistryItemNameFromRegistry(item.name, registry),
    }));

    if (outcome.value.pagination) {
      serverResults.push({
        items: itemsWithRegistry,
        pagination: outcome.value.pagination,
      });
      continue;
    }

    localItems = localItems.concat(itemsWithRegistry);
  }

  if (isSingleRegistry && serverResults.length === 1) {
    const [serverResult] = serverResults;
    return searchResultsSchema.parse({
      pagination: serverResult.pagination,
      items: serverResult.items,
    });
  }

  if (types?.length) {
    const wantedTypes = new Set(types.map((type) => formatSearchResultType(type).toLowerCase()));
    localItems = localItems.filter(
      (item) => item.type && wantedTypes.has(formatSearchResultType(item.type).toLowerCase()),
    );
  }

  if (query) {
    localItems = searchItems(localItems, {
      query,
      limit: localItems.length,
      keys: ["name", "title", "description"],
    }) as z.infer<typeof searchResultItemSchema>[];
  }

  const allItems = serverResults.flatMap((serverResult) => serverResult.items).concat(localItems);
  const serverTotal = serverResults.reduce((sum, serverResult) => sum + serverResult.pagination.total, 0);

  const paginationOffset = offset || 0;
  const paginationLimit = limit || allItems.length;
  const totalItems = serverTotal + localItems.length;

  const serverHasMore = serverResults.some(
    (serverResult) =>
      serverResult.pagination.hasMore &&
      searchParams.limit !== undefined &&
      serverResult.items.length >= searchParams.limit,
  );

  const result: z.infer<typeof searchResultsSchema> = {
    pagination: {
      total: totalItems,
      offset: paginationOffset,
      limit: paginationLimit,
      hasMore: paginationOffset + paginationLimit < allItems.length || serverHasMore,
    },
    items: allItems.slice(paginationOffset, paginationOffset + paginationLimit),
    ...(errors.length > 0 ? { errors } : {}),
  };

  return searchResultsSchema.parse(result);
}

const searchableItemSchema = z
  .object({
    name: z.string(),
    title: z.string().optional(),
    type: z.string().optional(),
    description: z.string().optional(),
    registry: z.string().optional(),
    addCommandArgument: z.string().optional(),
  })
  .passthrough();

type SearchableItem = z.infer<typeof searchableItemSchema>;

function searchItems<
  T extends {
    name: string;
    title?: string;
    type?: string;
    description?: string;
    addCommandArgument?: string;
    [key: string]: unknown;
  } = SearchableItem,
>(
  items: T[],
  options: {
    query: string;
  } & Pick<Parameters<typeof fuzzysort.go>[2], "keys" | "threshold" | "limit">,
) {
  options = {
    limit: 100,
    threshold: -10000,
    ...options,
  };

  const searchResults = fuzzysort.go(options.query, items, {
    keys: options.keys,
    threshold: options.threshold,
    limit: options.limit,
  });

  const results = searchResults.map((result) => result.obj);

  return z.array(searchableItemSchema).parse(results);
}

function isUrl(string: string): boolean {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
}

export function buildRegistryItemNameFromRegistry(name: string, registry: string) {
  const githubSource = resolveGitHubRegistrySource(registry);
  if (githubSource) {
    const itemAddress = `${githubSource.owner}/${githubSource.repo}/${name}`;
    return githubSource.ref ? `${itemAddress}#${githubSource.ref}` : itemAddress;
  }

  if (!isUrl(registry)) {
    return `${registry}/${name}`;
  }

  const protocolEnd = registry.indexOf("://") + 3;
  const hostEnd = registry.indexOf("/", protocolEnd);

  if (hostEnd === -1) {
    const queryStart = registry.indexOf("?", protocolEnd);
    if (queryStart !== -1) {
      const beforeQuery = registry.substring(0, queryStart);
      const queryAndAfter = registry.substring(queryStart);
      const updatedQuery = queryAndAfter.replace(/\bregistry\b/g, name);
      return beforeQuery + updatedQuery;
    }
    return registry;
  }

  const hostPart = registry.substring(0, hostEnd);
  const pathAndQuery = registry.substring(hostEnd);

  const pathEnd = pathAndQuery.indexOf("?") !== -1 ? pathAndQuery.indexOf("?") : pathAndQuery.length;
  const pathOnly = pathAndQuery.substring(0, pathEnd);
  const queryAndAfter = pathAndQuery.substring(pathEnd);

  const lastIndex = pathOnly.lastIndexOf("registry");
  let updatedPath = pathOnly;
  if (lastIndex !== -1) {
    updatedPath = pathOnly.substring(0, lastIndex) + name + pathOnly.substring(lastIndex + "registry".length);
  }

  const updatedQuery = queryAndAfter.replace(/\bregistry\b/g, name);

  return hostPart + updatedPath + updatedQuery;
}

export const SEARCH_RESULT_DESCRIPTION_MAX_LENGTH = 80;

export function formatSearchResultType(type?: string) {
  if (!type) {
    return "";
  }

  return type.startsWith("registry:") ? type.slice("registry:".length) : type;
}

export function toRegistryItemType(type: string) {
  return type.startsWith("registry:") ? type : `registry:${type}`;
}

const INTERNAL_TYPES = ["registry:example", "registry:internal"];

export const SEARCHABLE_TYPES = registryItemTypeSchema.options
  .filter((type) => !INTERNAL_TYPES.includes(type))
  .map((type) => formatSearchResultType(type));

export function findUnknownSearchTypes(types: string[]): string[] {
  const valid = new Set(SEARCHABLE_TYPES.map((type) => type.toLowerCase()));
  return types.filter((type) => !valid.has(formatSearchResultType(type).toLowerCase()));
}

export function formatSearchResultDescription(description: string, maxLength = SEARCH_RESULT_DESCRIPTION_MAX_LENGTH) {
  const normalized = description.trim().replace(/\s+/g, " ");

  if (normalized.length <= maxLength) {
    return normalized;
  }

  const truncated = normalized.slice(0, maxLength - 3).trimEnd();
  const lastSpace = truncated.lastIndexOf(" ");
  const base = lastSpace > maxLength * 0.6 ? truncated.slice(0, lastSpace) : truncated;

  return `${base.trimEnd()}...`;
}

function formatSearchResultItem(
  item: z.infer<typeof searchResultsSchema>["items"][number],
  options: {
    showRegistry: boolean;
  },
) {
  const name = item.addCommandArgument ?? item.name;
  const type = formatSearchResultType(item.type);
  const typeSuffix = type ? ` (${type})` : "";
  const registrySuffix = options.showRegistry && item.registry ? ` · ${item.registry}` : "";
  const descriptionSuffix = item.description ? ` — ${formatSearchResultDescription(item.description)}` : "";

  return `- ${highlighter.info(name)}${typeSuffix}${registrySuffix}${descriptionSuffix}`;
}

function formatSearchScope(options: { query?: string; types?: string[]; registries: string[] }) {
  const { query, types, registries } = options;

  let scope = "";
  if (types?.length) {
    scope += ` of type ${types.map((type) => formatSearchResultType(type)).join(", ")}`;
  }
  if (query) {
    scope += ` matching ${highlighter.info(`"${query}"`)}`;
  }
  if (registries.length > 0) {
    scope += ` in ${registries.join(", ")}`;
  }

  return scope;
}

export function printSearchResults(
  results: z.infer<typeof searchResultsSchema>,
  options: {
    query?: string;
    types?: string[];
    registries: string[];
  },
) {
  const { pagination, items, errors } = results;
  const showRegistry = options.registries.length > 1;

  if (errors?.length) {
    for (const { registry, message } of errors) {
      logger.warn(`Skipped ${registry}: ${message}`);
    }
    logger.break();
  }

  if (items.length === 0) {
    logger.warn(`No items found${formatSearchScope(options)}.`);
    return;
  }

  const itemCount = `${pagination.total} item${pagination.total === 1 ? "" : "s"}`;
  logger.info(`Found ${itemCount}${formatSearchScope(options)}`);

  const start = pagination.offset + 1;
  const end = Math.min(pagination.offset + pagination.limit, pagination.total);
  logger.log(`Showing ${start}-${end} of ${pagination.total}`);
  logger.break();

  logger.log(items.map((item) => formatSearchResultItem(item, { showRegistry })).join("\n"));

  if (pagination.hasMore) {
    logger.break();
    logger.log(
      `More items available. Use ${highlighter.info(
        `--offset ${pagination.offset + pagination.limit}`,
      )} to see the next page.`,
    );
  }
}
