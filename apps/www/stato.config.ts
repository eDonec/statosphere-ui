import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import tailwind from "@tailwindcss/postcss";
import postcss from "postcss";
import { defineConfig } from "statosphere";
import { docs, docsRedirects } from "./docs-engine/plugin";

const site = "https://ui.statosphere.dev";

export default defineConfig({
  site,
  links: "warn",
  speculation: true,
  csp: { "img-src": "'self' data: https://github.com https://avatars.githubusercontent.com https://avatar.vercel.sh https://images.unsplash.com" },
  budgets: { component: 4096 },
  redirects: { ...docsRedirects("content/docs"), "/themes/": "/create/" },
  esbuildPlugins: [
    docs({ site, docs: "content/docs", examples: ["src/examples"], source: (name) => `../../packages/ui/src/ui/${name}.tsx`, strict: false, fresh: ["components/code-block", "components/toast"] }),
    {
      name: "tailwind",
      setup(build) {
        const base = build.initialOptions.absWorkingDir ?? process.cwd();
        const processor = postcss([tailwind({ base, optimize: { minify: false } })]);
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
