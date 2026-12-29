import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import tailwind from "@tailwindcss/postcss";
import postcss from "postcss";
import { defineConfig } from "statosphere";

export default defineConfig({
  site: "https://ui.statosphere.dev",
  links: "off",
  publicDir: "../../../apps/www/public",
  budgets: { component: 4096 },
  esbuildPlugins: [
    {
      name: "tailwind",
      setup(build) {
        const base = build.initialOptions.absWorkingDir ?? process.cwd();
        const processor = postcss([tailwind({ base, optimize: false })]);
        build.onLoad({ filter: /\.css$/ }, async ({ path }) => {
          const source = await readFile(path, "utf8");
          if (!/@import\s+["']tailwindcss|@reference|@apply/.test(source)) return undefined;
          const { css } = await processor.process(source, { from: path });
          return { contents: css, loader: "css", resolveDir: dirname(path) };
        });
      },
    },
  ],
});
