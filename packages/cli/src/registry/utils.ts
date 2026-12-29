import type { Config } from "../get-config.ts";
import { getProjectInfo } from "../get-project-info.ts";
import { findCommonRoot, resolveFilePath } from "../resolve-file-path.ts";
import { registryItemFileSchema, type registryItemSchema } from "../schema/schema.ts";
import { z } from "../schema/z.ts";

export {
  getDependencyFromModuleSpecifier,
  recursivelyResolveFileImports,
} from "./resolve-file-imports.ts";

export function isUrl(path: string) {
  if (/^[a-zA-Z]:[\\/]/.test(path)) {
    return false;
  }

  try {
    new URL(path);
    return true;
  } catch (_error) {
    return false;
  }
}

export function isLocalFile(path: string) {
  return path.endsWith(".json") && !isUrl(path);
}

export function isUniversalRegistryItem(
  registryItem: Pick<z.infer<typeof registryItemSchema>, "files" | "type"> | null | undefined,
): boolean {
  if (!registryItem) {
    return false;
  }

  if (registryItem.type !== "registry:item" && registryItem.type !== "registry:file") {
    return false;
  }

  const files = registryItem.files ?? [];

  return files.every((file) => !!file.target && (file.type === "registry:file" || file.type === "registry:item"));
}

export async function deduplicateFilesByTarget(
  filesArrays: Array<z.infer<typeof registryItemFileSchema>[] | undefined>,
  config: Config,
) {
  if (!canDeduplicateFiles(config)) {
    return z.array(registryItemFileSchema).parse(filesArrays.flat().filter(Boolean));
  }

  const projectInfo = await getProjectInfo(config.resolvedPaths.cwd);
  const targetMap = new Map<string, z.infer<typeof registryItemFileSchema>>();
  const allFiles = z.array(registryItemFileSchema).parse(filesArrays.flat().filter(Boolean));

  allFiles.forEach((file) => {
    const resolvedPath = resolveFilePath(file, config, {
      isSrcDir: projectInfo?.isSrcDir,
      framework: projectInfo?.framework.name,
      commonRoot: findCommonRoot(
        allFiles.map((f) => f.path),
        file.path,
      ),
    });

    if (resolvedPath) {
      targetMap.set(resolvedPath, file);
    }
  });

  return Array.from(targetMap.values());
}

export function canDeduplicateFiles(config: Config) {
  return !!(
    config?.resolvedPaths?.cwd &&
    (config?.resolvedPaths?.ui ||
      config?.resolvedPaths?.lib ||
      config?.resolvedPaths?.components ||
      config?.resolvedPaths?.hooks)
  );
}
