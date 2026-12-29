import { FONT_DEFINITIONS } from "@statosphere/ui/themes/font-definitions";
import { BASE_COLORS } from "@statosphere/ui/themes/base-colors";
import { THEMES } from "@statosphere/ui/themes/themes";
import { PRESET_ICON_LIBRARIES } from "../../../../packages/cli/src/preset/preset";

type Values = Readonly<Record<string, string>>;

export const radii: Values = { none: "0", small: "0.45rem", medium: "0.625rem", large: "0.875rem" };

const rule = (selector: string, values: Values): string =>
  `${selector}{${Object.entries(values)
    .map(([name, value]) => `--${name}:${value}`)
    .join(";")}}`;
const dark = (attribute: string): string => `:root${attribute}.dark,:root${attribute} .dark`;
const charts = (values: Values): Values => Object.fromEntries(Object.entries(values).filter(([name]) => name.startsWith("chart-")));
const both = (attribute: string, light: Values, night: Values): string[] => [rule(`:root${attribute}`, light), rule(dark(attribute), night)];

const accent = { accent: "var(--primary)", "accent-foreground": "var(--primary-foreground)" };
const isBase = (name: string): boolean => BASE_COLORS.some((base) => base.name === name);

export const themeRules = (): string =>
  [
    ...BASE_COLORS.flatMap(({ name, cssVars }) => both(`[data-base=${name}]`, cssVars.light, cssVars.dark)),
    ...THEMES.filter(({ name }) => !isBase(name)).flatMap(({ name, cssVars }) => both(`[data-theme=${name}]`, cssVars.light, cssVars.dark)),
    ...THEMES.flatMap(({ name, cssVars }) => both(`[data-chart=${name}]`, charts(cssVars.light), charts(cssVars.dark))),
    ...both("[data-accent=bold]", accent, accent),
    ...Object.entries(radii).map(([name, radius]) => rule(`:root[data-radius=${name}]`, { radius })),
    ...FONT_DEFINITIONS.flatMap(({ name, family }) => [
      rule(`:root[data-font=${name}]`, { "font-sans": family }),
      rule(`:root[data-heading=${name}]`, { "font-heading": family }),
    ]),
    rule(":root[data-heading=inherit]", { "font-heading": "var(--font-sans)" }),
    ...PRESET_ICON_LIBRARIES.map((name) => `:root:not([data-icons=${name}]) .icons-${name}{display:none}`),
    `:root.pointers :is(button:not(:disabled),[role=button]:not(:disabled)){cursor:pointer}`,
    "",
  ].join("\n");
