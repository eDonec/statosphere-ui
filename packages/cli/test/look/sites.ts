import { execFile } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { buildRegistry } from "../../scripts/registry/build.ts";
import { serveNpm, serveRegistry } from "../cli/utils/servers.ts";
import { SAME_AS_SHADCN } from "./accepted.ts";
import { CHARTS, getExamples, SITES, type SiteName } from "./pages.ts";

const CLI = path.resolve(import.meta.dirname, "../..");
const ROOT = path.resolve(CLI, "../..");
const EXAMPLES = path.join(ROOT, "apps/www/src/examples");
const OWN_PAGES = path.join(import.meta.dirname, "pages");
const PACKAGE = /(["'])@statosphere\/ui\/([^"']+)\1/g;
const run = promisify(execFile);

function readExample(name: string) {
  const own = path.join(OWN_PAGES, `${name}.tsx`);
  return readFile(existsSync(own) ? own : path.join(EXAMPLES, `${name}.tsx`), "utf8");
}

function getOwnImport(site: string, name: string) {
  if (name.startsWith("icons/") || name === "lib/icon-library") {
    return `@statosphere/ui/${name}`;
  }
  const file = name === "lib/cn" ? "utils" : name.replace(/^(?:lib|behaviours)\//, "");
  const folder = /^(?:lib|behaviours)\//.test(name) || name === "slot" ? "lib" : "components/ui";
  const end = ["", "-behaviour", ".client", "/index"].find((candidate) =>
    [".ts", ".tsx"].some((extension) => existsSync(path.join(site, "src", folder, `${file}${candidate}${extension}`))),
  );
  if (end === undefined) {
    throw new Error(`An example imports ${name}, and no item of the registry gives it.`);
  }
  return `@/${folder}/${file}${end === "/index" ? "" : end}`;
}

async function writePages(site: string, name: SiteName, isTwin: boolean) {
  const { icons, rtl, style } = SITES[name];
  const convert = (code: string) =>
    isTwin
      ? code
      : code.replaceAll(PACKAGE, (_, quote: string, from: string) => `${quote}${getOwnImport(site, from)}${quote}`);
  for (const folder of ["examples", "lib", "pages/look"]) {
    await mkdir(path.join(site, "src", folder), { recursive: true });
  }
  await cp(path.join(ROOT, "apps/www/src/lib/language.ts"), path.join(site, "src/lib/language.ts"));
  for (const example of getExamples(name)) {
    await writeFile(path.join(site, "src/examples", `${example}.tsx`), convert(await readExample(example)));
    const toaster = /^(?:sonner|toast)(?=-)/.exec(example)?.[0];
    const page = `import { IconLibrary } from "@statosphere/ui/lib/icon-library";
${toaster ? `import { Toaster } from "@statosphere/ui/${toaster}";\n` : ""}import Example from "../../examples/${example}";

export default () => (
  <IconLibrary.Provider value="${icons}">
    <div class="flex min-h-svh w-full items-center justify-center p-6">
      <Example />
    </div>
    ${toaster ? "<Toaster />" : ""}
  </IconLibrary.Provider>
);
`;
    await writeFile(path.join(site, "src/pages/look", `${example}.tsx`), convert(page));
  }
  if (!isTwin) {
    await mkdir(path.join(site, "src/pages/charts"), { recursive: true });
    for (const chart of Object.keys(CHARTS)) {
      await writeFile(
        path.join(site, "src/pages/charts", `${chart}.tsx`),
        `import Chart from "@/components/${chart}";\n\nexport default () => <Chart />;\n`,
      );
    }
  }
  const config = path.join(site, "stato.config.ts");
  await writeFile(config, (await readFile(config, "utf8")).replace("defineConfig({", '$&\n  links: "warn",'));
  const layout = path.join(site, "src/pages/_layout.tsx");
  const tag = `<html lang="${rtl ? "ar" : "en"}" dir="${rtl ? "rtl" : "ltr"}"${isTwin ? ` class="style-${style}"` : ""}>`;
  await writeFile(layout, (await readFile(layout, "utf8")).replace(/<html [^>]*>/, tag));
  await run(process.execPath, [path.join(site, "node_modules/statosphere/dist/cli/main.js"), "build"], {
    cwd: site,
    maxBuffer: 2 ** 26,
  });
}

async function makeTwin(site: string, twin: string, name: SiteName) {
  const { rtl, style } = SITES[name];
  const left = ["src/components", "src/lib", "src/hooks", "src/pages/index.tsx", "dist"];
  await cp(site, twin, {
    recursive: true,
    verbatimSymlinks: true,
    filter: (file) => !left.includes(path.relative(site, file).replaceAll("\\", "/")),
  });
  for (const menu of rtl ? ["context-menu", "dropdown-menu"] : []) {
    const component = path.join(twin, `node_modules/@statosphere/ui/src/ui/${menu}.tsx`);
    await writeFile(component, (await readFile(component, "utf8")).replaceAll('side = "right"', 'side = "inline-end"'));
  }
  const file = path.join(twin, "src/styles.css");
  const css = (await readFile(file, "utf8"))
    .replace(/^@import "tw-animate-css";\n/m, "")
    .replace(
      /^@import "@statosphere\/ui-cli\/tailwind\.css";\n/m,
      `@import "@statosphere/ui/styles/ui.css";\n@import "@statosphere/ui/styles/style-${style}.css";\n`,
    );
  if (!css.includes("@statosphere/ui/styles/ui.css")) {
    throw new Error("The styles of the site do not import @statosphere/ui-cli/tailwind.css.");
  }
  const fonts = [...css.matchAll(/^\s*(--font-(?:sans|heading): .+;)$/gm)].map(([, font]) => font);
  const mono = "--font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;";
  const rules = SAME_AS_SHADCN.filter(({ sites }) => sites.includes(name)).map(({ rule }) => rule);
  await writeFile(
    file,
    `${css.replace(/(?:^@import .*\n)+/m, (imports) => `${imports}\n@source "../node_modules/@statosphere/ui/src";\n`)}
:root {
  ${[...fonts, mono].join("\n  ")}
}
@layer utilities {
  ${rules.join("\n  ")}
}
`,
  );
}

export async function makeSites(folder: string) {
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  await buildRegistry({
    components: path.join(ROOT, "packages/ui"),
    blocks: path.join(ROOT, "apps/www/src/blocks"),
    charts: path.join(ROOT, "apps/www/src/charts"),
    output: path.join(folder, "r"),
    styles: Object.values(SITES).map(({ style }) => style),
  });
  const registry = await serveRegistry(path.join(folder, "r"));
  const npm = await serveNpm(
    [path.join(ROOT, "packages/ui"), CLI, path.join(ROOT, "node_modules/statosphere")],
    path.join(folder, "packages"),
  );
  const env = {
    ...process.env,
    CI: "true",
    REGISTRY_URL: `${registry.url}/r`,
    npm_config_registry: npm.url,
    npm_config_user_agent: "npm/11.0.0",
  };
  const cli = (from: string, cwd: string, ...args: string[]) =>
    run(process.execPath, [path.join(from, "dist/cli.js"), ...args], { cwd, env, maxBuffer: 2 ** 26 });

  try {
    for (const name of Object.keys(SITES) as SiteName[]) {
      const { style, rtl } = SITES[name];
      const site = path.join(folder, name);
      const direction = rtl ? "--rtl" : "--no-rtl";
      await cli(CLI, folder, "init", "--name", name, "--preset", style, direction, "--no-monorepo", "-y");
      for (const wanted of [["--all"], ["sonner", "data-table", "highlight-code", "natural-date", ...Object.keys(CHARTS)]]) {
        await cli(path.join(site, "node_modules/@statosphere/ui-cli"), site, "add", ...wanted, "-y");
      }
      const added = new Set(readdirSync(path.join(site, "src/components/ui")));
      const missing = readdirSync(path.join(ROOT, "packages/ui/src/ui")).filter((file) => !added.has(file));
      if (missing.length > 0) {
        throw new Error(`The site did not get ${missing.join(", ")}.`);
      }
      const twin = path.join(folder, `${name}-package`);
      await makeTwin(site, twin, name);
      await writePages(site, name, false);
      await writePages(twin, name, true);
    }
  } finally {
    await registry.close();
    await npm.close();
  }
}
