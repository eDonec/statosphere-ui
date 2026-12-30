import { type Dirent, readdirSync } from "node:fs";
import { resolve } from "node:path";

export interface GlobOptions {
  cwd?: string;
  deep?: number;
  ignore?: string[];
  onlyFiles?: boolean;
  onlyDirectories?: boolean;
  absolute?: boolean;
  dot?: boolean;
  suppressErrors?: boolean;
  followSymbolicLinks?: boolean;
}

function expandBraces(pattern: string): string[] {
  const match = pattern.match(/\{([^{}]*)\}/);
  if (!match) {
    return [pattern];
  }
  return match[1].split(",").flatMap((part) => expandBraces(pattern.replace(match[0], () => part)));
}

function toBranches(pattern: string) {
  return expandBraces(pattern.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/$/, ""));
}

function toSteps(branch: string) {
  return branch.split("/").map((step) => (step.includes("**") ? null : toRegExp(step)));
}

function leadsTo(steps: (RegExp | null)[], folder: string) {
  const names = folder.split("/");
  const open = steps.indexOf(null);
  return (
    (open !== -1 || names.length < steps.length) &&
    names.every((name, at) => (open !== -1 && at >= open) || steps[at]?.test(name))
  );
}

function toRegExp(pattern: string) {
  const branches = toBranches(pattern);
  const sources = branches.map((branch) =>
    branch.replace(/\*\*\/|\/\*\*$|\*\*|[*?.+^$()|[\]]/g, (token) => {
      switch (token) {
        case "**/":
          return "(?:[^/]+/)*";
        case "/**":
          return "/.+";
        case "**":
          return ".*";
        case "*":
          return "[^/]*";
        case "?":
          return "[^/]";
        default:
          return `\\${token}`;
      }
    }),
  );
  return new RegExp(`^(?:${sources.join("|")})$`);
}

function sync(patterns: string | string[], options: GlobOptions = {}) {
  const all = [patterns].flat();
  const wanted = all.filter((pattern) => !pattern.startsWith("!"));
  const include = wanted.map(toRegExp);
  const ways = wanted.flatMap(toBranches).map(toSteps);
  const unwanted = all.filter((pattern) => pattern.startsWith("!")).map((pattern) => pattern.slice(1));
  const exclude = [...(options.ignore ?? []), ...unwanted].map(toRegExp);
  const dot = options.dot || wanted.some((pattern) => /(^|\/)\.[^./]/.test(pattern));
  const cwd = resolve(options.cwd ?? ".")
    .replaceAll("\\", "/")
    .replace(/\/$/, "");
  const wantsFiles = !options.onlyDirectories;
  const wantsFolders = options.onlyDirectories || options.onlyFiles === false;
  const found: string[] = [];

  function visit(folder: string, depth: number) {
    let entries: Dirent[];
    try {
      entries = readdirSync(`${cwd}/${folder}`, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const path = folder ? `${folder}/${entry.name}` : entry.name;
      const isFolder = entry.isDirectory();
      const skipped =
        (!dot && entry.name.startsWith(".")) ||
        exclude.some((pattern) => pattern.test(path) || (isFolder && pattern.test(`${path}/_`)));
      if (skipped) {
        continue;
      }
      if ((isFolder ? wantsFolders : wantsFiles) && include.some((pattern) => pattern.test(path))) {
        found.push(options.absolute ? `${cwd}/${path}` : path);
      }
      if (
        isFolder &&
        depth < (options.deep ?? Number.POSITIVE_INFINITY) &&
        ways.some((steps) => leadsTo(steps, path))
      ) {
        visit(path, depth + 1);
      }
    }
  }

  visit("", 1);
  return found.sort((a, b) => a.split("/").length - b.split("/").length || (a < b ? -1 : 1));
}

const glob = async (patterns: string | string[], options?: GlobOptions) => sync(patterns, options);
glob.glob = glob;
glob.sync = sync;

export default glob;
