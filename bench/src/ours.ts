import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { stylesheet } from "./css.ts";
import { type Example, library } from "./examples.ts";
import { dist, site, styles } from "./site.ts";

export interface Page {
  document: string;
  html: string;
  inline: string;
  chunks: Map<string, string>;
}

export function page(path: string): Page {
  const html = readFileSync(`${dist}/${path}/index.html`, "utf8");
  const chunks = new Map<string, string>();
  const visit = (file: string): void => {
    if (chunks.has(file)) return;
    const text = readFileSync(`${dist}/_stato/${file}`, "utf8");
    chunks.set(file, text);
    for (const [, next] of text.matchAll(/["'`]\.?\/?(?:_stato\/)?([\w-]+\.js)["'`]/g)) visit(next!);
  };
  for (const [, file] of html.matchAll(/_stato\/([\w-]+\.js)/g)) visit(file!);
  const scripts = [...html.matchAll(/<script(?![^>]*(?:\bsrc=|type="application\/))[^>]*>([\s\S]*?)<\/script>/g)].map(([, text]) => text!);
  return { document: html, html: /<body[^>]*>([\s\S]*)<\/body>/.exec(html)![1]!.replaceAll(/<script[\s\S]*?<\/script>/g, ""), inline: scripts.join("\n"), chunks };
}

function closure(path: string, found: Set<string>): Set<string> {
  if (found.has(path)) return found;
  found.add(path);
  for (const [, to] of readFileSync(path, "utf8").matchAll(/from "([^"]+)"/g)) {
    const base = to!.startsWith("@/") ? `${site}/src/${to!.slice(2)}` : to!.startsWith(".") ? resolve(dirname(path), to!) : undefined;
    const next = base && [".tsx", ".ts", ".client.ts"].map((end) => base + end).find(existsSync);
    if (next) closure(next, found);
  }
  return found;
}

export const sources = ({ name }: Example): string[] => [...closure(`${site}/src/pages/${name}.tsx`, new Set())];

export async function style(list: readonly string[]): Promise<string> {
  const own = new Set(list.flatMap((path) => [...readFileSync(path, "utf8").matchAll(/^import "([^"]+\.css)"/gm)].map(([, to]) => to!)));
  return stylesheet(`${styles(list)}${[...own].map((path) => `@import "${path}";`).join("\n")}`, `${site}/src/index.css`);
}

export const siteStyle = (): string => {
  const file = readdirSync(`${dist}/_stato`).find((name) => /^styles-\w+\.css$/.test(name));
  if (!file) throw new Error("the bench site has no stylesheet");
  return readFileSync(`${dist}/_stato/${file}`, "utf8");
};

export const packageStyle = (): Promise<string> => {
  const from = `${library}/packages/ui/src`;
  return stylesheet(`@import "tailwindcss" source(none);\n@import "${from}/styles/ui.css";\n@import "${from}/styles/style-nova.css";\n@source "${from}";`, `${import.meta.dirname}/package.css`);
};
