import { resolve } from "node:path";
import { defineConfig } from "statosphere";
import { docs, docsRedirects } from "./docs-engine/plugin";
import { sheets } from "./sheets";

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
    sheets(resolve("src/styles.css")),
  ],
});
