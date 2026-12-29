import path from "node:path";
import { getImportDeclarationSources, rewriteImportDeclarationSources } from "./codemod/import-declarations.ts";
import type { Config } from "./get-config.ts";
import type { RegistryItem } from "./schema/schema.ts";

type RegistryFile = NonNullable<RegistryItem["files"]>[number];

const FOLDERS: Record<string, "lib" | "hooks"> = { "registry:lib": "lib", "registry:hook": "hooks" };

const withoutExtension = (file: string) => file.replace(/\.[jt]sx?$/, "");

function getImportKey(specifier: string) {
  const [, folder, name] = specifier.match(/^@\/(?:registry\/.+?\/)?(lib|hooks)\/(.+)$/) ?? [];
  return folder ? `${folder}/${withoutExtension(name)}` : null;
}

function getFileKey(file: RegistryFile) {
  const folder = file.target ? undefined : FOLDERS[file.type ?? ""];
  if (!folder) {
    return null;
  }
  const [, name] = file.path.match(new RegExp(`(?:^|/)${folder}/(.+)$`)) ?? [];
  return `${folder}/${withoutExtension(name ?? path.posix.basename(file.path))}`;
}

function getImports(file: RegistryFile) {
  return file.content && /\.[jt]sx?$/.test(file.path)
    ? getImportDeclarationSources(file.content).map((source) => source.value)
    : [];
}

export function getFilesUsedByUi(files: RegistryFile[]) {
  const byKey = new Map(files.map((file) => [getFileKey(file), file] as const));
  const used = new Set<RegistryFile>();
  const queue = files.filter((file) => file.type === "registry:ui");

  for (const file of queue) {
    for (const specifier of getImports(file)) {
      const key = getImportKey(specifier);
      const dependency = key ? byKey.get(key) : undefined;
      if (dependency && !used.has(dependency)) {
        used.add(dependency);
        queue.push(dependency);
      }
    }
  }

  return used;
}

export function getPlacement(files: RegistryFile[], requestedPath?: string) {
  const used = getFilesUsedByUi(files);
  const own = files.filter((file) => !used.has(file));
  return (file: RegistryFile) => ({
    path: used.has(file) ? undefined : requestedPath,
    fileIndex: own.indexOf(file),
  });
}

export function isOwnUtils(filePath: string, content: string, config: Config) {
  return (
    withoutExtension(path.normalize(filePath)) === withoutExtension(path.normalize(config.resolvedPaths.utils)) &&
    /export\s+(?:function|const|let)\s+cn\b|export\s*\{[^}]*\bcn\b/.test(content)
  );
}

export async function importFromUiPackage(file: RegistryFile, shared: Set<RegistryFile>, config: Config) {
  const lib = config.aliases.utils.replace(/\/utils$/, "");
  if (!file.content || lib === config.aliases.utils || lib === config.aliases.lib || !getImports(file).length) {
    return file;
  }

  const folders = { lib, hooks: lib.replace(/\/lib$/, "/hooks") };
  const keys = new Set([...shared].map(getFileKey));
  const content = await rewriteImportDeclarationSources(file.content, async (specifier) => {
    const key = getImportKey(specifier);
    if (!key || key === "lib/utils" || !keys.has(key)) {
      return undefined;
    }
    const [folder, ...name] = key.split("/");
    return `${folders[folder as keyof typeof folders]}/${name.join("/")}`;
  });

  return { ...file, content };
}
