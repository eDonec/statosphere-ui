import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { stylesheet } from "./css.ts";
import { bench, type Example, library, root } from "./examples.ts";
import { layout, site, source } from "./site.ts";

const folder = `${bench}/.site-package`;
const setup = `@import "tailwindcss" source("./");
@import "@statosphere/ui/styles/ui.css";
@import "@statosphere/ui/styles/style-nova.css";
`;

export function packageStyle(list: readonly Example[]): string {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(`${folder}/src/pages`, { recursive: true });
  mkdirSync(`${folder}/src/examples`);
  mkdirSync(`${folder}/node_modules/@statosphere`, { recursive: true });
  symlinkSync(`${library}/packages/ui`, `${folder}/node_modules/@statosphere/ui`);
  for (const file of ["package.json", "tsconfig.json", "stato.config.ts"]) copyFileSync(`${site}/${file}`, `${folder}/${file}`);
  writeFileSync(`${folder}/src/styles.css`, setup);
  writeFileSync(`${folder}/src/pages/_layout.tsx`, layout.replace('<html lang="en">', '<html lang="en" class="style-nova">'));
  for (const one of list) {
    copyFileSync(one.ours, `${folder}/src/examples/${one.file}.tsx`);
    writeFileSync(`${folder}/src/pages/${one.name}.tsx`, source(one, false).replaceAll("@/components/ui/", "@statosphere/ui/"));
  }
  execFileSync(process.execPath, [`${root}/node_modules/statosphere/dist/cli/main.js`, "build"], { cwd: folder, stdio: ["ignore", "ignore", "pipe"] });
  const file = readdirSync(`${folder}/dist/_stato`).filter((name) => /^styles-\w+\.css$/.test(name));
  if (file.length !== 1) throw new Error(`the site of the package has ${file.length} stylesheets`);
  return readFileSync(`${folder}/dist/_stato/${file[0]}`, "utf8");
}

export const fullPackageStyle = (): Promise<string> => {
  const from = `${library}/packages/ui/src`;
  return stylesheet(`@import "tailwindcss" source(none);\n@import "${from}/styles/base.css";\n@import "${from}/styles/style-nova.css";\n@source "${from}";`, `${import.meta.dirname}/package.css`);
};
