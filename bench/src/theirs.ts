import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { relative } from "node:path";
import { pathToFileURL } from "node:url";
import type { InlineConfig, Plugin, Rollup } from "vite";
import { bench, type Example, rowOf } from "./examples.ts";
import { needsTips } from "./site.ts";

export const folder = `${bench}/shadcn`;
const made = `${folder}/.build`;
const filler = `${bench}/src/speed/filler.tsx`;
const from = createRequire(`${folder}/package.json`);
const load = async <Module>(name: string): Promise<Module> => (await import(pathToFileURL(from.resolve(name)).href)) as Module;
const { build } = await load<typeof import("vite")>("vite");
const { default: react } = await load<{ default: () => Plugin[] }>("@vitejs/plugin-react");
const { default: tailwind } = await load<{ default: () => Plugin[] }>("@tailwindcss/vite");

export const version = (name: string): string => {
  const { packages } = JSON.parse(readFileSync(`${folder}/package-lock.json`, "utf8")) as { packages: Record<string, { version: string }> };
  const found = packages[`node_modules/${name}`]?.version;
  if (!found) throw new Error(`${name} is not in bench/shadcn/package-lock.json`);
  return found;
};

export const isReact = (id: string): boolean => /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id);

const strict: Plugin = {
  name: "own-packages",
  moduleParsed({ id }) {
    if (id.includes("/node_modules/") && !id.replace(/^\0/, "").startsWith(`${folder}/node_modules/`)) throw new Error(`${id} is not from bench/shadcn`);
  },
};

const config = (extra: InlineConfig): InlineConfig => ({
  root: folder,
  configFile: false,
  logLevel: "error",
  mode: "production",
  plugins: [react(), strict, ...(extra.plugins ?? [])],
  resolve: {
    alias: { "@": `${folder}/src`, "next/link": `${folder}/src/shims/link.tsx`, "next/image": `${folder}/src/shims/image.tsx` },
    dedupe: ["react", "react-dom"],
  },
  build: { write: false, modulePreload: { polyfill: false }, ...extra.build },
  ...(extra.ssr ? { ssr: extra.ssr } : {}),
});

const output = (result: Awaited<ReturnType<typeof build>>): Rollup.OutputChunk[] => {
  const [first] = [result].flat() as Rollup.RollupOutput[];
  return first!.output.filter((file) => file.type === "chunk");
};

function page(example: Example, filled: boolean): string {
  const { file, theirs, toasts } = example;
  const source = readFileSync(theirs, "utf8");
  const [, named] = /export (?:default )?function (\w+)/.exec(source) ?? [];
  const main = /export default/.test(source) ? "import Example" : `import { ${named} as Example }`;
  const tips = needsTips(source);
  const shown = `<main${filled ? ` className="${rowOf(example)}"` : ""}>\n      <Example />\n    </main>`;
  const inside = `${filled ? `<Above />\n    <div data-example="" className="mx-auto max-w-5xl px-6 py-10">${shown}</div>\n    <Below />` : shown}${toasts ? "\n    <Toaster />" : ""}`;
  return `${main} from "@/examples/${file}"
${filled ? `import { Above, Below } from "../filler"\n` : ""}${tips ? 'import { TooltipProvider } from "@/components/ui/tooltip"\n' : ""}${toasts ? `import { Toaster } from "@/components/ui/${toasts}"\n` : ""}
export default function Page() {
  return (
    <${tips ? "TooltipProvider" : ""}>
    ${inside}
    </${tips ? "TooltipProvider" : ""}>
  )
}
`;
}

export interface Built {
  html: string;
  files: Map<string, string>;
  entry: string;
  preloads: string[];
  script: string[];
  react: string[];
  sources: string[];
}

const chunks = async (entry: string): Promise<Rollup.OutputChunk[]> => output(await build(config({ build: { rolldownOptions: { input: entry, output: { codeSplitting: { groups: [{ name: "react", test: isReact }] } } } } })));
const isOnlyReact = ({ moduleIds }: Rollup.OutputChunk): boolean => moduleIds.length > 0 && moduleIds.filter((id) => !id.startsWith("\0")).every(isReact);

export const shell = ({ html, entry, preloads }: Built, folder: string, style: string): string =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bench</title><link rel="stylesheet" href="${style}">${preloads.map((file) => `<link rel="modulepreload" href="${folder}/${file}">`).join("")}<script type="module" src="${folder}/${entry}"></script></head><body><div id="root">${html}</div></body></html>`;

export async function together(list: readonly Example[]): Promise<string> {
  const entry = `${made}/pages/all.tsx`;
  writeFileSync(entry, `${list.map(({ file }, index) => `import P${index} from "./${file}"`).join("\n")}\nimport { hydrateRoot } from "react-dom/client"\nhydrateRoot(document.getElementById("root")!, <>${list.map((_, index) => `<P${index} />`).join("")}</>)\n`);
  const own = (await chunks(entry)).filter((chunk) => !isOnlyReact(chunk));
  return own.map(({ code }) => code).join("\n");
}

export async function theirs(example: Example, filled = false): Promise<Built> {
  const path = `${made}/pages/${example.file}${filled ? "-filled" : ""}`;
  mkdirSync(`${made}/pages`, { recursive: true });
  if (filled) writeFileSync(`${made}/filler.tsx`, readFileSync(filler, "utf8").replaceAll(/\bclass=/g, "className="));
  writeFileSync(`${path}.tsx`, page(example, filled));
  writeFileSync(`${path}-client.tsx`, `import { hydrateRoot } from "react-dom/client"\nimport Page from "${path}"\nhydrateRoot(document.getElementById("root")!, <Page />)\n`);
  writeFileSync(`${path}-server.tsx`, `import { renderToString } from "react-dom/server"\nimport Page from "${path}"\nexport const html = () => renderToString(<Page />)\n`);
  const client = await chunks(`${path}-client.tsx`);
  const [server] = output(await build(config({ build: { ssr: `${path}-server.tsx` }, ssr: { noExternal: true } })));
  const module = `${path}-server.js`;
  writeFileSync(module, server!.code);
  const { html } = (await import(`${pathToFileURL(module).href}?${Date.now()}`)) as { html: () => string };
  return {
    html: html(),
    files: new Map(client.map(({ fileName, code }) => [fileName, code])),
    entry: client.find(({ isEntry }) => isEntry)!.fileName,
    preloads: client.filter(({ isEntry }) => !isEntry).map(({ fileName }) => fileName),
    script: client.filter((chunk) => !isOnlyReact(chunk)).map(({ code }) => code),
    react: client.filter(isOnlyReact).map(({ code }) => code),
    sources: [...new Set(client.flatMap(({ moduleIds }) => moduleIds))].filter((id) => id.startsWith(`${folder}/src/`) && id.endsWith(".tsx")).sort(),
  };
}

export async function theirStyle(sources: readonly string[] | "all"): Promise<string> {
  const css = `${made}/styles.css`;
  mkdirSync(made, { recursive: true });
  const all = sources === "all" ? [`${folder}/src`, filler] : sources;
  writeFileSync(css, `${readFileSync(`${folder}/src/index.css`, "utf8").replace('@import "tailwindcss";', '@import "tailwindcss" source(none);')}\n${all.map((path) => `@source "${relative(made, path)}";`).join("\n")}\n`);
  const result = await build(config({ plugins: [tailwind()], build: { rolldownOptions: { input: css } } }));
  const [first] = [result].flat() as Rollup.RollupOutput[];
  const sheet = first!.output.find((file) => file.type === "asset" && file.fileName.endsWith(".css")) as Rollup.OutputAsset;
  return String(sheet.source);
}

export const clear = (): void => rmSync(made, { recursive: true, force: true });
