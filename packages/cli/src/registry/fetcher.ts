import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { resolveInitUrl } from "../preset/init-url.ts";
import { registryItemSchema } from "../schema/schema.ts";
import { z } from "../schema/z.ts";
import { resolveRegistryUrl } from "./builder.ts";
import { SITE_URL } from "./constants.ts";
import { getRegistryHeadersFromContext } from "./context.ts";
import {
  RegistryFetchError,
  RegistryForbiddenError,
  RegistryGoneError,
  RegistryLocalFileError,
  RegistryNotFoundError,
  RegistryParseError,
  RegistryUnauthorizedError,
  RegistryUnreachableError,
} from "./errors.ts";
import { fetchWithProxy } from "./proxy.ts";

const registryCache = new Map<string, Promise<unknown>>();

export function clearRegistryCache() {
  registryCache.clear();
}

export async function fetchRegistry(paths: string[], options: { useCache?: boolean } = {}) {
  options = {
    useCache: true,
    ...options,
  };

  const results = await Promise.all(
    paths.map(async (path) => {
      const url = resolveRegistryUrl(path);
      const headers = getRegistryHeadersFromContext(url);
      const cacheKey = getRegistryCacheKey(url, headers);

      if (options.useCache && registryCache.has(cacheKey)) {
        return registryCache.get(cacheKey);
      }

      const fetchPromise = (async () => {
        if (url.startsWith(`${SITE_URL}/init?`)) {
          const { status, body } = resolveInitUrl(new URL(url));
          if (status !== 200) {
            throw new RegistryFetchError(url, status, String(body.error));
          }
          return body;
        }

        const requestHeaders = new Headers({
          Accept: "application/vnd.shadcn.v1+json, application/json;q=0.9",
          "User-Agent": "stato-ui",
        });

        for (const [key, value] of Object.entries(headers)) {
          requestHeaders.set(key, value);
        }

        const response = await fetchWithProxy(url, {
          headers: requestHeaders,
        }).catch((error: unknown) => {
          throw new RegistryUnreachableError(url, getReason(error), error);
        });

        if (!response.ok) {
          let messageFromServer;

          if (response.headers.get("content-type")?.includes("application/json")) {
            const json = await response.json();
            const parsed = z
              .object({
                detail: z.string().optional(),
                title: z.string().optional(),
                message: z.string().optional(),
                error: z.string().optional(),
              })
              .safeParse(json);

            if (parsed.success) {
              messageFromServer = parsed.data.detail || parsed.data.message;

              if (parsed.data.error) {
                messageFromServer = `[${parsed.data.error}] ${messageFromServer}`;
              }
            }
          }

          if (response.status === 401) {
            throw new RegistryUnauthorizedError(url, messageFromServer);
          }

          if (response.status === 404) {
            throw new RegistryNotFoundError(url, messageFromServer);
          }

          if (response.status === 410) {
            throw new RegistryGoneError(url, messageFromServer);
          }

          if (response.status === 403) {
            throw new RegistryForbiddenError(url, messageFromServer);
          }

          throw new RegistryFetchError(url, response.status, messageFromServer);
        }

        try {
          return await response.json();
        } catch (error) {
          throw new RegistryUnreachableError(url, "what came back is not JSON", error);
        }
      })();

      if (options.useCache) {
        registryCache.set(cacheKey, fetchPromise);
      }
      return fetchPromise;
    }),
  );

  return results;
}

function getReason(error: unknown) {
  const { message } = error instanceof Error ? error : new Error(String(error));
  return `the request failed, reason: ${message.replace(/^Request to \S+ failed, reason: /, "")}`;
}

function getRegistryCacheKey(url: string, headers: Record<string, string>): string {
  const normalizedHeaders = Object.entries(headers)
    .map(([key, value]) => [key.toLowerCase(), value] as const)
    .sort(([a], [b]) => a.localeCompare(b));
  const headersHash = createHash("sha256").update(JSON.stringify(normalizedHeaders)).digest("hex");

  return `${url}:${headersHash}`;
}

export async function fetchRegistryLocal(filePath: string) {
  try {
    let expandedPath = filePath;
    if (filePath.startsWith("~/")) {
      expandedPath = path.join(homedir(), filePath.slice(2));
    }

    const resolvedPath = path.resolve(expandedPath);
    const content = await fs.readFile(resolvedPath, "utf8");
    const parsed = JSON.parse(content);

    try {
      return registryItemSchema.parse(parsed);
    } catch (error) {
      throw new RegistryParseError(filePath, error);
    }
  } catch (error) {
    if (error instanceof Error && (error.message.includes("ENOENT") || error.message.includes("no such file"))) {
      throw new RegistryLocalFileError(filePath, error);
    }
    if (error instanceof RegistryParseError) {
      throw error;
    }
    throw new RegistryLocalFileError(filePath, error);
  }
}
