import { baseColors, baseColorsOKLCH } from "@statosphere/ui/themes/legacy";

type Values = Readonly<Record<string, string>>;

const radius = 0.65;

const rules = (values: Values, indent: string, write = (value: string) => value): string =>
  Object.entries(values)
    .filter(([name]) => name !== "radius")
    .map(([name, value]) => `${indent}--${name}: ${write(value)};`)
    .join("\n");

const root = (light: Values, dark: Values, write?: (value: string) => string): string =>
  `:root {\n  --radius: ${radius}rem;\n${rules(light, "  ", write)}\n}\n\n.dark {\n${rules(dark, "  ", write)}\n}\n`;

const layer = (light: Values, dark: Values): string =>
  `@layer base {\n  :root {\n${rules(light, "    ")}\n    --radius: 0.5rem;\n  }\n\n  .dark {\n${rules(dark, "    ")}\n  }\n}\n`;

export interface ThemeText {
  oklch: string;
  hsl: string;
  v3: string;
}

export const themeTexts: Readonly<Record<string, ThemeText>> = Object.fromEntries(
  baseColors.flatMap(({ name, cssVars: { light, dark } }) => {
    const oklch = baseColorsOKLCH[name];
    return oklch ? [[name, { oklch: root(oklch.light, oklch.dark), hsl: root(light, dark, (value) => `hsl(${value})`), v3: layer(light, dark) }]] : [];
  }),
);
