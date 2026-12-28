import deepmerge from "../deepmerge.ts";
import { type Config, createConfig, type DeepPartial } from "../get-config.ts";
import { configSchema } from "../schema/schema.ts";
import { BUILTIN_REGISTRIES, FALLBACK_STYLE } from "./constants.ts";

function resolveStyleFromConfig(config: DeepPartial<Config>) {
  if (!config.style || (config.style === "new-york" && config.tailwind?.config === "")) {
    return FALLBACK_STYLE;
  }

  return config.style;
}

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
      style: resolveStyleFromConfig(config),
      registries: { ...BUILTIN_REGISTRIES, ...config.registries },
    }),
  );
}
