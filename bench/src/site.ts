import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { bench, type Example, library, root, rowOf } from "./examples.ts";

export const site = `${bench}/.site`;
export const dist = `${site}/dist`;
const run = promisify(execFile);
const cli = `${library}/packages/cli`;

async function served<Result>(folder: string, work: (address: string) => Promise<Result>): Promise<Result> {
  const server = createServer((request, response) => {
    const file = resolve(folder, `.${new URL(request.url ?? "/", "http://localhost").pathname}`);
    if (!file.startsWith(folder) || !existsSync(file)) return void response.writeHead(404).end();
    response.writeHead(200, { "content-type": "application/json" }).end(readFileSync(file));
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  try {
    return await work(`http://127.0.0.1:${(server.address() as AddressInfo).port}/r`);
  } finally {
    server.close();
  }
}

export async function makeSite(names: readonly string[]): Promise<void> {
  mkdirSync(`${root}/.tmp`, { recursive: true });
  const work = mkdtempSync(`${root}/.tmp/bench-`);
  const node = async (args: readonly string[], cwd: string, env: Record<string, string> = {}): Promise<void> => {
    await run(process.execPath, args, { cwd, env: { ...process.env, ...env }, maxBuffer: 2 ** 26 });
  };
  try {
    await node(["scripts/build.ts"], cli);
    await node(["scripts/registry/build.ts", "--output", `${work}/r`], cli);
    mkdirSync(`${work}/bin`);
    writeFileSync(`${work}/bin/npm`, "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    await served(work, async (address) => {
      const env = { REGISTRY_URL: address, PATH: `${work}/bin:${process.env.PATH ?? ""}`, npm_config_user_agent: "npm" };
      await node([`${cli}/dist/cli.js`, "init", "--preset", "nova", "--no-monorepo", "--yes", "--name", "site"], work, env);
      await node([`${cli}/dist/cli.js`, "add", "--yes", "--overwrite", ...names], `${work}/site`, env);
    });
    rmSync(site, { recursive: true, force: true });
    renameSync(`${work}/site`, site);
    rmSync(`${site}/.git`, { recursive: true, force: true });
    mkdirSync(`${site}/node_modules/@statosphere`, { recursive: true });
    for (const [name, folder] of [["ui", "ui"], ["ui-cli", "cli"]] as const) symlinkSync(`${library}/packages/${folder}`, `${site}/node_modules/@statosphere/${name}`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

export const needsTips = (text: string): boolean => /ui\/tooltip"|<SidebarProvider/.test(text);

const copied = (text: string): string =>
  text
    .replaceAll(/"@statosphere\/ui\/(lib|hooks)\/cn"/g, '"@/lib/utils"')
    .replaceAll(/"@statosphere\/ui\/(lib|hooks)\//g, '"@/$1/')
    .replaceAll(/"@statosphere\/ui\/([\w-]+)"/g, '"@/components/ui/$1"');

export function source(example: Example, filled: boolean): string {
  const { file, ours, toasts } = example;
  const text = readFileSync(ours, "utf8");
  const tips = needsTips(text);
  const shown = `<main${filled ? ` class="${rowOf(example)}"` : ""}>\n        <Example />\n      </main>`;
  const inside = filled ? `<Above />\n      <div data-example="" class="mx-auto max-w-5xl px-6 py-10">${shown}</div>\n      <Below />` : shown;
  return `import Example from "@/examples/${file}";
${filled ? `import { Above, Below } from "@/filler";\n` : ""}${tips ? 'import { TooltipProvider } from "@/components/ui/tooltip";\n' : ""}${toasts ? `import { Toaster } from "@/components/ui/${toasts}";\n` : ""}
export default function Page() {
  return (
    <${tips ? "TooltipProvider" : ""}>
      ${inside}${toasts ? "\n      <Toaster />" : ""}
    </${tips ? "TooltipProvider" : ""}>
  );
}
`;
}

export const layout = `import { Head, type LayoutProps } from "statosphere";
import "../styles.css";

export default function Root({ children }: LayoutProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Head>
          <title>Bench</title>
        </Head>
      </head>
      <body>{children}</body>
    </html>
  );
}
`;

export const styles = (sources: readonly string[]): string =>
  `${readFileSync(`${site}/src/index.css`, "utf8")}\n${sources.map((path) => `@source "${path}";`).join("\n")}\n`;

export async function buildSite(list: readonly Example[]): Promise<void> {
  await makeSite(list.map(({ name }) => name));
  const pages = `${site}/src/pages`;
  rmSync(pages, { recursive: true, force: true });
  rmSync(`${site}/src/theme`, { recursive: true, force: true });
  mkdirSync(`${pages}/filled`, { recursive: true });
  mkdirSync(`${site}/src/examples`, { recursive: true });
  writeFileSync(`${pages}/_layout.tsx`, layout);
  writeFileSync(`${site}/src/filler.tsx`, readFileSync(`${bench}/src/speed/filler.tsx`));
  for (const one of list) {
    writeFileSync(`${site}/src/examples/${one.file}.tsx`, copied(readFileSync(one.ours, "utf8")));
    writeFileSync(`${pages}/${one.name}.tsx`, source(one, false));
    writeFileSync(`${pages}/filled/${one.name}.tsx`, source(one, true));
  }
  const written = readFileSync(`${site}/src/styles.css`, "utf8");
  const own = written
    .replace(/@import "tailwindcss"[^;]*;/, '@import "tailwindcss" source(none);')
    .replace('@import "@fontsource-variable/geist";\n', "")
    .replace(/--font-sans: 'Geist Variable'[^;]*;/, "--font-sans: ui-sans-serif, system-ui, sans-serif;");
  if (/geist/i.test(own) || !own.includes("source(none)")) throw new Error("the stylesheet that our CLI writes has changed");
  writeFileSync(`${site}/src/index.css`, own);
  writeFileSync(`${site}/src/styles.css`, styles(["../src"]));
  const config = readFileSync(`${site}/stato.config.ts`, "utf8");
  writeFileSync(`${site}/stato.config.ts`, config.replace("defineConfig({", 'defineConfig({\n  links: "warn",\n  budgets: { component: 8192 },'));
  execFileSync(process.execPath, [`${root}/node_modules/statosphere/dist/cli/main.js`, "build"], { cwd: site, stdio: ["ignore", "ignore", "pipe"] });
}
