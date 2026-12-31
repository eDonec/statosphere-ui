import type { Config } from "../get-config.ts";
import type { registryConfigItemSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import { isGitHubItemAddress } from "./address.ts";
import { BUILTIN_REGISTRIES, REGISTRY_URL } from "./constants.ts";
import { expandEnvVars } from "./env.ts";
import { RegistryNotConfiguredError } from "./errors.ts";
import { parseRegistryAndItemFromString } from "./parser.ts";
import { rememberSecret } from "./secrets.ts";
import { isLocalFile, isUrl } from "./utils.ts";
import { validateRegistryConfig } from "./validator.ts";

const NAME_PLACEHOLDER = "{name}";
const STYLE_PLACEHOLDER = "{style}";
const ENV_VAR_PATTERN = /\${(\w+)}/g;
const QUERY_PARAM_SEPARATOR = "?";
const QUERY_PARAM_DELIMITER = "&";

function isLocalPath(path: string) {
  return path.startsWith("./") || path.startsWith("/");
}

export function buildUrlAndHeadersForRegistryItem(name: string, config?: Config) {
  let { registry, item } = parseRegistryAndItemFromString(name);

  if (!registry) {
    if (isUrl(name) || isLocalFile(name) || isLocalPath(name) || isGitHubItemAddress(name)) {
      return null;
    }
    registry = "@statosphere";
  }

  const registries = { ...BUILTIN_REGISTRIES, ...config?.registries };
  const registryConfig = registries[registry];
  if (!registryConfig) {
    throw new RegistryNotConfiguredError(registry);
  }

  validateRegistryConfig(registry, registryConfig);

  return {
    url: buildUrlFromRegistryConfig(item, registryConfig, config),
    headers: buildHeadersFromRegistryConfig(registryConfig),
  };
}

export function buildUrlFromRegistryConfig(
  item: string,
  registryConfig: z.infer<typeof registryConfigItemSchema>,
  config?: Config,
) {
  if (typeof registryConfig === "string") {
    let url = registryConfig.replace(NAME_PLACEHOLDER, item);
    if (config?.style && url.includes(STYLE_PLACEHOLDER)) {
      url = url.replace(STYLE_PLACEHOLDER, config.style);
    }
    return expandEnvVars(url);
  }

  let baseUrl = registryConfig.url.replace(NAME_PLACEHOLDER, item);
  if (config?.style && baseUrl.includes(STYLE_PLACEHOLDER)) {
    baseUrl = baseUrl.replace(STYLE_PLACEHOLDER, config.style);
  }
  baseUrl = expandEnvVars(baseUrl);

  if (!registryConfig.params) {
    return baseUrl;
  }

  return appendQueryParams(baseUrl, registryConfig.params);
}

export function buildHeadersFromRegistryConfig(config: z.infer<typeof registryConfigItemSchema>) {
  if (typeof config === "string" || !config.headers) {
    return {};
  }

  const headers: Record<string, string> = {};

  for (const [key, value] of Object.entries(config.headers)) {
    const expandedValue = expandEnvVars(value);

    if (shouldIncludeHeader(value, expandedValue)) {
      headers[key] = expandedValue;
    }
  }

  return headers;
}

function appendQueryParams(baseUrl: string, params: Record<string, string>) {
  const urlParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    const expandedValue = expandEnvVars(value);
    if (expandedValue) {
      rememberSecret(expandedValue);
      urlParams.append(key, expandedValue);
    }
  }

  const queryString = urlParams.toString();
  if (!queryString) {
    return baseUrl;
  }

  const separator = baseUrl.includes(QUERY_PARAM_SEPARATOR) ? QUERY_PARAM_DELIMITER : QUERY_PARAM_SEPARATOR;

  return `${baseUrl}${separator}${queryString}`;
}

function shouldIncludeHeader(originalValue: string, expandedValue: string) {
  const trimmedExpanded = expandedValue.trim();

  if (!trimmedExpanded) {
    return false;
  }

  if (originalValue.includes("${")) {
    const envVars = originalValue.match(ENV_VAR_PATTERN);
    if (envVars) {
      const templateWithoutVars = originalValue.replace(ENV_VAR_PATTERN, "").trim();
      return trimmedExpanded !== templateWithoutVars;
    }
  }

  return true;
}

export function resolveRegistryUrl(pathOrUrl: string) {
  if (isUrl(pathOrUrl)) {
    const url = new URL(pathOrUrl);
    if (url.pathname.match(/\/chat\/b\//) && !url.pathname.endsWith("/json")) {
      url.pathname = `${url.pathname}/json`;
    }

    return url.toString();
  }

  return `${REGISTRY_URL}/${pathOrUrl}`;
}
