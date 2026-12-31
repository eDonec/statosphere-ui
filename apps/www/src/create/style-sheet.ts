import { readFile } from "node:fs/promises";
import { join } from "node:path";
import tailwind from "@tailwindcss/postcss";
import { transform } from "esbuild";
import postcss from "postcss";

const extra = ["lyra", "maia", "mira", "sera"];
const libraries = ["lucide", "tabler", "hugeicons", "phosphor", "remixicon"];

const marks = `.cn-check-every {\n${libraries.map((name) => `[data-icons="${name}"] & { @apply cn-check-${name}; }`).join("\n")}\n}`;

export async function styleSheet(): Promise<string> {
  const base = process.cwd();
  const styles = extra.map((name) => `@statosphere/ui/styles/style-${name}.css`);
  const sources = await Promise.all(styles.map((path) => readFile(new URL(import.meta.resolve(path)), "utf8")));
  const names = new Set(sources.flatMap((source) => [...source.matchAll(/^@utility ([\w-]+)/gm)].map(([, name]) => name!)));
  const source = [
    `@layer theme, base, components, utilities;`,
    `@import "tailwindcss/theme.css" layer(theme);`,
    `@import "tailwindcss/utilities.css" layer(utilities) source(none);`,
    `@import "@statosphere/ui/styles/base.css";`,
    ...styles.map((path) => `@import "${path}";`),
    `@source inline("${[...names].join(" ")}");`,
    marks,
  ].join("\n");
  const { css } = await postcss([tailwind({ base, optimize: false })]).process(source, { from: join(base, "src/preview.css") });
  const { code } = await transform(css, { loader: "css", minify: true });
  return code;
}
