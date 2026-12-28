import deepmerge from "../deepmerge.ts";
import { type Config, createConfig, type DeepPartial } from "../get-config.ts";
import { configSchema } from "../schema/schema.ts";
import { BUILTIN_REGISTRIES, FALLBACK_STYLE } from "./constants.ts";

export function configWithDefaults(config?: DeepPartial<Config>) {
  const baseConfig = createConfig({
    style: FALLBACK_STYLE,
    registries: BUILTIN_REGISTRIES,
  });

  if (!config) {
    return baseConfig;
  }

  return configSchema.parse(
    deepmerge(baseConfig, {
      ...config,
      style: config.style || FALLBACK_STYLE,
      registries: { ...BUILTIN_REGISTRIES, ...config.registries },
    }),
  );
}
