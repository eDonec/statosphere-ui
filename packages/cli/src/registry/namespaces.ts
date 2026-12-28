import type { Config } from "../get-config.ts";
import { BUILTIN_REGISTRIES } from "./constants.ts";
import { RegistryNotConfiguredError } from "./errors.ts";
import { parseRegistryAndItemFromString } from "./parser.ts";
import { fetchRegistryItems } from "./resolver.ts";

export async function resolveRegistryNamespaces(components: string[], config: Config) {
  const discoveredNamespaces = new Set<string>();
  const visitedItems = new Set<string>();
  const itemsToProcess = [...components];

  while (itemsToProcess.length > 0) {
    const currentItem = itemsToProcess.shift()!;

    if (visitedItems.has(currentItem)) {
      continue;
    }
    visitedItems.add(currentItem);

    const { registry } = parseRegistryAndItemFromString(currentItem);
    if (registry && !BUILTIN_REGISTRIES[registry]) {
      discoveredNamespaces.add(registry);
    }

    try {
      const [item] = await fetchRegistryItems([currentItem], config, {
        useCache: true,
      });

      if (item?.registryDependencies) {
        for (const dep of item.registryDependencies) {
          const { registry: depRegistry } = parseRegistryAndItemFromString(dep);
          if (depRegistry && !BUILTIN_REGISTRIES[depRegistry]) {
            discoveredNamespaces.add(depRegistry);
          }

          if (!visitedItems.has(dep)) {
            itemsToProcess.push(dep);
          }
        }
      }
    } catch (error) {
      if (error instanceof RegistryNotConfiguredError) {
        const { registry } = parseRegistryAndItemFromString(currentItem);
        if (registry && !BUILTIN_REGISTRIES[registry]) {
          discoveredNamespaces.add(registry);
        }
      }
    }
  }

  return Array.from(discoveredNamespaces);
}
