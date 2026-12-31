import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { stripTypeScriptTypes } from "node:module";

const from = new URL("../../../.reference/ui/apps/v4/", import.meta.url);
const to = new URL("../src/themes/", import.meta.url);
const scratch = new URL("../../../.tmp/themes/", import.meta.url);

const load = async (file: string): Promise<Record<string, unknown>> => {
  const source = readFileSync(new URL(file, from), "utf8").replace(/^import [\s\S]*? from "[^"]+"\n/gm, "");
  const path = new URL(`${file.replace(/\W/g, "_")}.mjs`, scratch);
  writeFileSync(path, stripTypeScriptTypes(source));
  return import(pathToFileURL(path.pathname.replace(/^\/(?=\w:)/, "")).href) as Promise<Record<string, unknown>>;
};

const text = (value: unknown, depth = 0): string => {
  const pad = "  ".repeat(depth + 1);
  const end = "  ".repeat(depth);
  if (Array.isArray(value)) {
    if (value.every((entry) => typeof entry !== "object")) return `[${value.map((entry) => JSON.stringify(entry)).join(", ")}]`;
    return `[\n${value.map((entry) => `${pad}${text(entry, depth + 1)},\n`).join("")}${end}]`;
  }
  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value).map(([key, entry]) => `${/^[a-z]\w*$/i.test(key) ? key : JSON.stringify(key)}: ${text(entry, depth + 1)}`);
    const line = `{ ${entries.join(", ")} }`;
    return line.length < 150 && !line.includes("\n") ? line : `{\n${entries.map((entry) => `${pad}${entry},\n`).join("")}${end}}`;
  }
  return JSON.stringify(value);
};

rmSync(scratch, { recursive: true, force: true });
mkdirSync(scratch, { recursive: true });
mkdirSync(to, { recursive: true });
const write = (name: string, ...parts: string[]) => writeFileSync(new URL(name, to), `${parts.join("\n\n")}\n`);

type Values = Record<string, string>;
const { THEMES: given } = (await load("registry/themes.ts")) as { THEMES: { name: string; cssVars: { light: Values; dark: Values } }[] };
const standing = (values: Values, color: string): Values =>
  Object.fromEntries(Object.entries(values).flatMap((entry) => (entry[0] === "destructive" ? [entry, ["destructive-foreground", color]] : [entry])));
const THEMES = given.map((theme) => ({ ...theme, cssVars: { ...theme.cssVars, light: standing(theme.cssVars.light, "oklch(0.985 0 0)"), dark: standing(theme.cssVars.dark, "oklch(0.205 0 0)") } }));
write(
  "themes.ts",
  `export interface Theme {
  readonly name: ThemeName;
  readonly title: string;
  readonly type: "registry:theme";
  readonly cssVars: { readonly light: Readonly<Record<string, string>>; readonly dark: Readonly<Record<string, string>> };
}`,
  `export type ThemeName = ${THEMES.map(({ name }) => JSON.stringify(name)).join(" | ")};`,
  `export const THEMES: readonly Theme[] = ${text(THEMES)};`,
);

const { FONT_DEFINITIONS } = (await load("lib/font-definitions.ts")) as { FONT_DEFINITIONS: unknown[] };
write(
  "font-definitions.ts",
  `export interface FontDefinition {
  readonly name: string;
  readonly title: string;
  readonly type: "sans" | "mono" | "serif";
  readonly family: string;
  readonly registryVariable: "--font-sans" | "--font-mono" | "--font-serif";
  readonly previewVariable: string;
  readonly provider: "google";
  readonly import: string;
  readonly dependency: string;
  readonly subsets: readonly string[];
  readonly weight?: readonly string[];
}`,
  `export const FONT_DEFINITIONS = ${text(FONT_DEFINITIONS)} as const satisfies readonly FontDefinition[];`,
  `export type FontName = (typeof FONT_DEFINITIONS)[number]["name"];`,
);

const legacy = await load("registry/_legacy-base-colors.ts");
write(
  "legacy.ts",
  `type Values = Readonly<Record<string, string>>;

export interface LegacyTheme {
  readonly name: string;
  readonly label: string;
  readonly activeColor: { readonly light: string; readonly dark: string };
  readonly cssVars: { readonly light: Values; readonly dark: Values };
}`,
  `export const baseColors: readonly LegacyTheme[] = ${text(legacy.baseColors)};`,
  ...["baseColorsV4", "baseColorsOKLCH"].map(
    (name) => `export const ${name}: Readonly<Record<string, { readonly light: Values; readonly dark: Values; readonly theme?: Values }>> = ${text(legacy[name])};`,
  ),
);

const { colors } = (await load("registry/_legacy-colors.ts")) as { colors: Record<string, unknown> };
write(
  "tailwind-colors.ts",
  `export interface Shade {
  readonly scale: number;
  readonly hex: string;
  readonly rgb: string;
  readonly hsl: string;
  readonly oklch: string;
}`,
  `export const tailwindColors: Readonly<Record<string, readonly Shade[]>> = ${text(Object.fromEntries(Object.entries(colors).filter(([, value]) => Array.isArray(value))))};`,
);

const styles = [...readFileSync(new URL("registry/styles.tsx", from), "utf8").matchAll(/name: "(\w+)",\s+title: "(\w+)",\s+description: "([^"]+)",\s+icon: \(\s+<svg[\s\S]*?>\s+<(\w+)([\s\S]*?)>\s*<\/\4>/g)];
if (styles.length !== 8) throw new Error(`Found ${styles.length} styles`);
write(
  "styles.ts",
  `export const STYLES = ${text(
    styles.map(([, name, title, description, tag, attributes = ""]) => {
      const values = Object.fromEntries([...attributes.matchAll(/(\w+)="([^"]+)"/g)].map(([, key, value]) => [key, value]));
      const { x, y, width, height, cx, cy, r, d } = values as Record<string, string>;
      const path = tag === "path" ? d : tag === "rect" ? `M${x} ${y}h${width}v${height}H${x}Z` : `M${Number(cx) - Number(r)} ${cy}a${r} ${r} 0 1 0 ${2 * Number(r)} 0a${r} ${r} 0 1 0 -${2 * Number(r)} 0Z`;
      return { name, title, description, path };
    }),
  )} as const;`,
  `export type StyleName = (typeof STYLES)[number]["name"];`,
);
rmSync(scratch, { recursive: true });
