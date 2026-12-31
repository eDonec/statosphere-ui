import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { utilities } from "./look.ts";

const from = new URL("../../../.reference/ui/apps/v4/registry/styles/", import.meta.url);
const to = new URL("../src/styles/", import.meta.url);

for (const file of readdirSync(from).filter((name) => /^style-\w+\.css$/.test(name)))
  writeFileSync(new URL(file, to), utilities(readFileSync(new URL(file, from), "utf8"), file.slice(0, -4), "ours"));

const source = readFileSync(new URL("../themes.ts", from), "utf8");
const neutral = /cssVars: (\{[\s\S]*?\n    \}),/.exec(source)?.[1];
if (!neutral) throw new Error("themes.ts has no neutral theme");
const { light, dark } = new Function(`return ${neutral}`)() as Record<"light" | "dark", Record<string, string>>;
const shaded = (values: Record<string, string>, foreground: string): Record<string, string> =>
  Object.fromEntries(Object.entries(values).flatMap(([name, value]) => (name === "destructive" ? [[name, value], ["destructive-foreground", foreground]] : [[name, value]])));
const block = (selector: string, values: Record<string, string>): string =>
  `${selector} {\n${Object.entries(values)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n")}\n}\n`;
writeFileSync(
  new URL("theme.css", to),
  `${block(":root", { ...shaded(light!, "oklch(0.985 0 0)"), "font-sans": "ui-sans-serif, system-ui, sans-serif", "font-heading": "var(--font-sans)", "font-mono": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" })}\n${block(".dark", shaded(dark!, "oklch(0.205 0 0)"))}`,
);

const checks = { lucide: "CheckIcon", tabler: "IconCheck", hugeicons: "Tick02Icon", phosphor: "CheckIcon", remixicon: "RiCheckLine" };
writeFileSync(
  new URL("checks.css", to),
  Object.entries(checks)
    .map(([library, name]) => {
      const text = readFileSync(new URL(`../src/icons/${library}.tsx`, import.meta.url), "utf8");
      const svg = new RegExp(`const ${name} = [^\\n]*\\n\\s*(<svg.*</svg>)`).exec(text)?.[1];
      if (!svg) throw new Error(`${library} has no ${name}`);
      const image = svg
        .replace(/ (?:width|height|color|class|aria-hidden)=(?:"[^"]*"|\{[^}]*\})/g, "")
        .replace(" {...props}", "")
        .replace(/=\{(\d+)\}/g, '="$1"')
        .replaceAll("currentColor", "black");
      return `@utility cn-check-${library} {\n  &::before {\n    mask: url('data:image/svg+xml,${encodeURIComponent(image).replace(/%20|%22|%2F|%3A|%3D/g, (code) => decodeURIComponent(code))}') center / contain no-repeat;\n  }\n}\n`;
    })
    .join("\n"),
);
