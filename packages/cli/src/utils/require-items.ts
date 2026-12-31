import type { Config, DeepPartial } from "../get-config.ts";
import { resolveItemAddress } from "../registry/address.ts";
import { getRegistryItems } from "../registry/api.ts";

export async function requireItems(components: string[], config?: DeepPartial<Config>) {
  const items = components.filter((component) => resolveItemAddress(component).scheme === "statosphere");
  if (items.length > 0) {
    await getRegistryItems(items, { config: config as Partial<Config>, useCache: true });
  }
}
