import { registryItemSchema } from "../schema/schema.ts";
import {
  buildPartialRegistryBase,
  buildRegistryBase,
  designSystemConfigSchema,
  parseRegistryBaseParts,
} from "./design-system.ts";
import { decodePreset, isPresetCode, type PresetConfig, V1_CHART_COLOR_MAP } from "./preset.ts";

const PRESET_FLAG_PATTERN = /^--preset\b\s+(.+)$/i;

export function parsePresetInput(value: string) {
  const input = value.trim();
  const preset = input.match(PRESET_FLAG_PATTERN)?.[1]?.trim() ?? input;
  return isPresetCode(preset) ? preset : null;
}

export function resolvePresetOverrides(
  searchParams: Pick<URLSearchParams, "get" | "has">,
  decoded: Pick<PresetConfig, "theme" | "chartColor" | "fontHeading">,
) {
  return {
    fontHeading: searchParams.get("fontHeading") ?? decoded.fontHeading,
    chartColor:
      searchParams.get("chartColor") ?? decoded.chartColor ?? V1_CHART_COLOR_MAP[decoded.theme] ?? decoded.theme,
  };
}

export function parseDesignSystemConfig(searchParams: URLSearchParams) {
  const own = {
    template: searchParams.get("template") ?? undefined,
    rtl: searchParams.get("rtl") === "true",
    pointer: searchParams.get("pointer") === "true",
  };
  const preset = searchParams.get("preset");
  const decoded = preset && isPresetCode(preset) ? decodePreset(preset) : undefined;
  if (decoded === null) {
    return { success: false as const, error: "Invalid preset code" };
  }

  const result = designSystemConfigSchema.safeParse(
    decoded
      ? { ...decoded, ...resolvePresetOverrides(searchParams, decoded), ...own }
      : {
          style: searchParams.get("style"),
          iconLibrary: searchParams.get("iconLibrary"),
          baseColor: searchParams.get("baseColor"),
          theme: searchParams.get("theme"),
          chartColor: searchParams.get("chartColor") ?? undefined,
          font: searchParams.get("font"),
          fontHeading: searchParams.get("fontHeading") ?? undefined,
          menuAccent: searchParams.get("menuAccent"),
          menuColor: searchParams.get("menuColor"),
          radius: searchParams.get("radius"),
          ...own,
        },
  );
  return result.success
    ? { success: true as const, data: result.data }
    : { success: false as const, error: result.error.issues[0].message };
}

export function resolveInitUrl({ searchParams }: URL): { status: number; body: Record<string, unknown> } {
  const config = parseDesignSystemConfig(searchParams);
  if (!config.success) {
    return { status: 400, body: { error: config.error } };
  }
  const only = parseRegistryBaseParts(searchParams.get("only"));
  if (!only.success) {
    return { status: 400, body: { error: only.error } };
  }
  const item = only.parts ? buildPartialRegistryBase(config.data, only.parts) : buildRegistryBase(config.data);
  return { status: 200, body: registryItemSchema.parse(item) };
}
