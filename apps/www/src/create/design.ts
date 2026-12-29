import {
  decodePreset,
  encodePreset,
  generateRandomPreset,
  isPresetCode,
  PRESET_BASE_COLORS,
  PRESET_CHART_COLORS,
  PRESET_FONT_HEADINGS,
  PRESET_FONTS,
  PRESET_ICON_LIBRARIES,
  PRESET_MENU_ACCENTS,
  PRESET_MENU_COLORS,
  PRESET_RADII,
  PRESET_STYLES,
  PRESET_THEMES,
  type PresetConfig,
  V1_CHART_COLOR_MAP,
} from "../../../../packages/cli/src/preset/preset";

export type Design = Required<PresetConfig>;
export type Part = keyof Design;

export const DEFAULT_DESIGN: Design = {
  style: "rhea",
  baseColor: "neutral",
  theme: "neutral",
  chartColor: "neutral",
  iconLibrary: "lucide",
  font: "inter",
  fontHeading: "inherit",
  radius: "default",
  menuAccent: "subtle",
  menuColor: "default",
};

const choices: { readonly [Name in Part]: readonly string[] } = {
  style: PRESET_STYLES,
  baseColor: PRESET_BASE_COLORS,
  theme: PRESET_THEMES,
  chartColor: PRESET_CHART_COLORS,
  iconLibrary: PRESET_ICON_LIBRARIES,
  font: PRESET_FONTS,
  fontHeading: PRESET_FONT_HEADINGS,
  radius: PRESET_RADII,
  menuAccent: PRESET_MENU_ACCENTS,
  menuColor: PRESET_MENU_COLORS,
};

const parts = Object.keys(choices) as Part[];
const missing = "gray";

export const isAvailable = (theme: string, baseColor: string): boolean =>
  theme !== missing && (theme === baseColor || !(PRESET_BASE_COLORS as readonly string[]).includes(theme));

export const isTranslucent = (menuColor: string): boolean => menuColor.endsWith("translucent");

export const isSquare = (style: string): boolean => style === "lyra" || style === "sera";

export function normalise(design: Design): Design {
  const fallback = design.baseColor === missing ? "amber" : design.baseColor;
  return {
    ...design,
    fontHeading: design.fontHeading === design.font ? "inherit" : design.fontHeading,
    theme: isAvailable(design.theme, design.baseColor) ? design.theme : fallback,
    chartColor: isAvailable(design.chartColor, design.baseColor) ? design.chartColor : fallback,
    menuAccent: isTranslucent(design.menuColor) ? "subtle" : design.menuAccent,
  };
}

const known = (params: URLSearchParams, only: readonly Part[]): Partial<Design> =>
  Object.fromEntries(only.flatMap((part) => (choices[part].includes(params.get(part) ?? "") ? [[part, params.get(part)]] : [])));

export function designOf(code: string): Design | null {
  const decoded = isPresetCode(code) ? decodePreset(code) : null;
  return decoded && normalise({ ...decoded, chartColor: decoded.chartColor ?? ((V1_CHART_COLOR_MAP[decoded.theme] ?? decoded.theme) as Design["chartColor"]) });
}

export function readDesign(params: URLSearchParams): Design {
  const code = params.get("preset") ?? "";
  const decoded = designOf(code === "random" ? generateRandomPreset() : code);
  return normalise(decoded ? { ...decoded, ...known(params, ["fontHeading", "chartColor"]) } : { ...DEFAULT_DESIGN, ...known(params, parts) });
}

export const codeOf = (design: Design): string => encodePreset(design);

export function attributesOf({ style, baseColor, theme, chartColor, iconLibrary, font, fontHeading, radius, menuAccent, menuColor }: Design): Record<string, string> {
  return {
    "data-style": style,
    "data-base": baseColor,
    "data-theme": theme,
    "data-chart": chartColor,
    "data-icons": iconLibrary,
    "data-font": font,
    "data-heading": fontHeading,
    "data-radius": isSquare(style) ? "none" : style === "rhea" && radius === "large" ? "default" : radius,
    "data-accent": menuAccent,
    "data-menu": menuColor,
  };
}
