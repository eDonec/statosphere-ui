import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

export interface ConfigLoaderSuccessResult {
  resultType: "success";
  configFileAbsolutePath: string;
  absoluteBaseUrl: string;
  paths: Record<string, string[]>;
}

export interface ConfigLoaderFailResult {
  resultType: "failed";
  message: string;
}

export type ConfigLoaderResult = ConfigLoaderSuccessResult | ConfigLoaderFailResult;

interface Paths {
  baseUrl?: string;
  paths?: Record<string, string[]>;
  pathsFolder?: string;
}

export function parseJsonc(text: string): any {
  const keepStrings = (_: string, string?: string) => string ?? "";
  return JSON.parse(
    text
      .replace(/^\uFEFF/, "")
      .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, keepStrings)
      .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, keepStrings),
  );
}

const isFile = (file: string) => existsSync(file) && statSync(file).isFile();

function findExtended(name: string, folder: string) {
  if (name.startsWith(".") || path.isAbsolute(name)) {
    const file = path.resolve(folder, name);
    return [file, `${file}.json`, path.join(file, "tsconfig.json")].find(isFile);
  }
  const { resolve } = createRequire(path.join(folder, "package.json"));
  for (const request of [name, `${name}.json`, `${name}/tsconfig.json`]) {
    try {
      return resolve(request);
    } catch {}
  }
}

function readPaths(file: string, seen: Set<string>): Paths {
  if (seen.has(file)) {
    return {};
  }
  seen.add(file);
  const folder = path.dirname(file);
  const config = parseJsonc(readFileSync(file, "utf8")) ?? {};
  const result: Paths = {};
  for (const name of [config.extends ?? []].flat()) {
    const extended = findExtended(name, folder);
    if (extended) {
      Object.assign(result, readPaths(extended, seen));
    }
  }
  const { baseUrl, paths } = config.compilerOptions ?? {};
  if (baseUrl) {
    result.baseUrl = path.resolve(folder, baseUrl);
  }
  if (paths) {
    result.paths = paths;
    result.pathsFolder = folder;
  }
  return result;
}

export function loadConfig(cwd: string): ConfigLoaderResult {
  let folder = path.resolve(cwd);
  for (;;) {
    const file = ["tsconfig.json", "jsconfig.json"].map((name) => path.join(folder, name)).find(isFile);
    if (file) {
      try {
        const { baseUrl, paths = {}, pathsFolder } = readPaths(file, new Set());
        return {
          resultType: "success",
          configFileAbsolutePath: file,
          absoluteBaseUrl: baseUrl ?? pathsFolder ?? folder,
          paths,
        };
      } catch (error) {
        return { resultType: "failed", message: `Could not read ${file}: ${(error as Error).message}` };
      }
    }
    const parent = path.dirname(folder);
    if (parent === folder) {
      return { resultType: "failed", message: "Couldn't find tsconfig.json" };
    }
    folder = parent;
  }
}

export function createMatchPath(absoluteBaseUrl: string, paths: Record<string, string[]>) {
  const patterns = Object.entries({ ...paths, ...("*" in paths ? {} : { "*": ["*"] }) })
    .map(([pattern, targets]) => {
      const [prefix, suffix] = pattern.split("*");
      return { pattern, prefix, suffix, targets: [targets].flat() };
    })
    .sort((a, b) => b.prefix.length - a.prefix.length);
  return (
    request: string,
    _readJson?: unknown,
    exists: (file: string) => boolean = existsSync,
    extensions: string[] = [".ts", ".tsx", ".js"],
  ): string | undefined => {
    if (request.startsWith(".") || request.startsWith("/")) {
      return undefined;
    }
    for (const { pattern, prefix, suffix, targets } of patterns) {
      const exact = suffix === undefined;
      const matches = exact
        ? pattern === request
        : request.length >= prefix.length + suffix.length && request.startsWith(prefix) && request.endsWith(suffix);
      if (!matches) {
        continue;
      }
      const value = exact ? "" : request.slice(prefix.length, request.length - suffix.length);
      for (const target of targets) {
        const file = path.join(
          absoluteBaseUrl,
          target.replace("*", () => value),
        );
        if (["", ...extensions].some((extension) => exists(file + extension))) {
          return file;
        }
      }
    }
    return undefined;
  };
}
