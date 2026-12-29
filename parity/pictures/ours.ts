import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const pages = `${import.meta.dirname}/site/src/pages`;
export const dist = `${import.meta.dirname}/site/dist`;

export function buildOurs(names: readonly string[], looks: readonly string[], rtl = false): void {
  mkdirSync(pages, { recursive: true });
  for (const file of readdirSync(pages)) rmSync(`${pages}/${file}`, { recursive: true });
  writeFileSync(
    `${pages}/_layout.tsx`,
    `import { Head, type LayoutProps } from "statosphere";
export default ({ children, url }: LayoutProps) => (
  <html lang="en"${rtl ? ' dir="rtl"' : ""} class={\`style-\${url.pathname.split("/")[1]}\`}>
    <head>
      <meta charset="utf-8" />
      <Head>
        <title>Ours</title>
      </Head>
    </head>
    <body>{children}</body>
  </html>
);
`,
  );
  for (const look of looks) {
    mkdirSync(`${pages}/${look}`);
    writeFileSync(
      `${import.meta.dirname}/site/src/styles-${look}.css`,
      `@import "tailwindcss" source("../../../../apps/www/src");
@import "@statosphere/ui/styles/ui.css";
@import "@statosphere/ui/styles/style-${look}.css";
@source "../../../../packages/ui/src";
`,
    );
    writeFileSync(
      `${pages}/${look}/_layout.tsx`,
      `import type { LayoutProps } from "statosphere";
import "../../styles-${look}.css";
export default ({ children }: LayoutProps) => <main>{children}</main>;
`,
    );
    for (const name of names) {
      const folder = existsSync(`${root}/apps/www/src/examples/${name}.tsx`) ? "examples" : "previews";
      const toasts = /ui\/lib\/(toast|sonner)"/.exec(readFileSync(`${root}/apps/www/src/${folder}/${name}.tsx`, "utf8"))?.[1];
      writeFileSync(
        `${pages}/${look}/${name}.tsx`,
        `import Example from "../../../../../../apps/www/src/${folder}/${name}";
import { Translation } from "../../../../../../apps/www/src/lib/language";
${toasts ? `import { Toaster } from "@statosphere/ui/${toasts}";` : ""}
export default () => (
  <Translation.Provider value={{ language: "ar", dir: "rtl" }}>
    <Example />
    ${toasts ? "<Toaster />" : ""}
  </Translation.Provider>
);
`,
      );
    }
  }
  execSync("npx stato build --config parity/pictures/site/stato.config.ts", { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
}
