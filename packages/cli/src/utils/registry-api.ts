import { logger } from "../logger.ts";
import { fetchRegistry } from "../registry/fetcher.ts";
import { iconsSchema, type registryIndexSchema, registryItemSchema, stylesSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import { handleError } from "./handle-error.ts";

export async function getRegistryStyles() {
  try {
    const [result] = await fetchRegistry(["styles/index.json"]);

    return stylesSchema.parse(result);
  } catch (error) {
    logger.error("\n");
    handleError(error);
    return [];
  }
}

export async function getRegistryIcons() {
  try {
    const [result] = await fetchRegistry(["icons/index.json"]);
    return iconsSchema.parse(result);
  } catch (error) {
    handleError(error);
    return {};
  }
}

export async function fetchTree(style: string, tree: z.infer<typeof registryIndexSchema>) {
  try {
    const paths = tree.map((item) => `styles/${style}/${item.name}.json`);
    const results = await fetchRegistry(paths);
    return results.map((result) => registryItemSchema.parse(result));
  } catch (error) {
    handleError(error);
    return [];
  }
}
