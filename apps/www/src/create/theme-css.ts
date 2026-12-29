import { THEMES } from "@statosphere/ui/themes/themes";
import { type Design, isSquare } from "./design";
import { radii } from "./radii";

type Values = Record<string, string>;

const rule = (selector: string, values: Values): string =>
  `${selector} {\n${Object.entries(values)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n")}\n}`;

export function themeCss({ style, baseColor, theme, chartColor, menuAccent, radius }: Design): string {
  const values = (mode: "light" | "dark"): Values => {
    const of = (name: string): Values => THEMES.find((other) => other.name === name)?.cssVars[mode] ?? {};
    const all: Values = { ...of(baseColor), ...of(theme) };
    for (const [name, value] of Object.entries(of(chartColor))) if (name.startsWith("chart-")) all[name] = value;
    if (menuAccent === "bold") {
      all.accent = all.primary!;
      all["accent-foreground"] = all["primary-foreground"]!;
    }
    return all;
  };
  const chosen = radii[isSquare(style) ? "none" : radius];
  const light = values("light");
  return `${rule(":root", { ...light, radius: chosen ?? light.radius ?? "0.625rem" })}\n\n${rule(".dark", values("dark"))}`;
}
