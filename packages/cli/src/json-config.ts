import { readFile } from "node:fs/promises";
import path from "node:path";

export type JsonConfigResult = { config: unknown; filepath: string } | null;

const UNREADABLE = new Set(["ENOENT", "EISDIR", "ENOTDIR", "EACCES"]);

export function createJsonConfigExplorer(options: { filename: string; property?: string }) {
  const searchCache = new Map<string, Promise<JsonConfigResult>>();
  const loadCache = new Map<string, Promise<JsonConfigResult>>();

  return {
    search(dir: string) {
      dir = path.resolve(dir);
      return cached(searchCache, dir, async () => {
        try {
          return await readJsonConfig(path.join(dir, options.filename), options.property);
        } catch (error) {
          if (UNREADABLE.has((error as NodeJS.ErrnoException).code ?? "")) {
            return null;
          }
          throw error;
        }
      });
    },
    load(filepath: string) {
      filepath = path.resolve(filepath);
      return cached(loadCache, filepath, () => readJsonConfig(filepath, options.property));
    },
    clearCaches() {
      searchCache.clear();
      loadCache.clear();
    },
  };
}

async function readJsonConfig(filepath: string, property?: string): Promise<JsonConfigResult> {
  const contents = (await readFile(filepath, "utf8")).replace(/^\uFEFF/, "");
  if (contents.trim() === "") {
    return null;
  }

  let config: unknown;
  try {
    config = JSON.parse(contents);
  } catch (error) {
    throw new SyntaxError(`JSON Error in ${filepath}:\n${(error as Error).message}`);
  }

  if (property) {
    config = (config as Record<string, unknown>)[property] ?? null;
  }

  return config === null ? null : { config, filepath };
}

function cached<T>(cache: Map<string, Promise<T>>, key: string, read: () => Promise<T>) {
  let result = cache.get(key);
  if (!result) {
    result = read();
    cache.set(key, result);
  }
  return result;
}
