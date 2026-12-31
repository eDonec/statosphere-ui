import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { stylesheet } from "./css.ts";

const root = resolve(import.meta.dirname, "../..");
const site = `${root}/bench/site`;
const components = `${root}/packages/ui/src/ui`;

export const names = (folder: string): string[] =>
  readdirSync(folder)
    .filter((file) => /^[a-z].*\.tsx$/.test(file))
    .map((file) => file.slice(0, -4))
    .sort();

export const ported = (): string[] => names(components);
export const measured = (): string[] => names(`${site}/src/pages`).filter((name) => name !== "index");

export function buildSite(): void {
  execSync("npx stato build --config bench/site/stato.config.ts", { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
}

export interface Page {
  html: string;
  chunks: Map<string, string>;
}

export function page(name: string): Page {
  const html = readFileSync(`${site}/dist/${name}/index.html`, "utf8");
  const chunks = new Map<string, string>();
  const visit = (file: string): void => {
    if (chunks.has(file)) return;
    const text = readFileSync(`${site}/dist/_stato/${file}`, "utf8");
    chunks.set(file, text);
    for (const [, next] of text.matchAll(/["'`]\.?\/?(?:_stato\/)?([\w-]+\.js)["'`]/g)) visit(next!);
  };
  for (const [, file] of html.matchAll(/_stato\/([\w-]+\.js)/g)) visit(file!);
  return { html: /<body[^>]*>([\s\S]*)<\/body>/.exec(html)![1]!, chunks };
}

function closure(path: string, found: Set<string>): Set<string> {
  if (found.has(path)) return found;
  found.add(path);
  for (const [, to] of readFileSync(path, "utf8").matchAll(/from "(\.[^"]+)"/g)) {
    const next = [".tsx", ".ts", ".client.ts"].map((end) => resolve(dirname(path), to!) + end).find(existsSync) ?? resolve(dirname(path), to!);
    if (existsSync(next) && !/[\\/]icons[\\/]/.test(next)) closure(next, found);
  }
  return found;
}

export async function style(list: readonly string[]): Promise<string> {
  const sources = new Set<string>();
  for (const name of list) closure(resolve(components, `${name}.tsx`), sources);
  const own = [...sources].flatMap((path) => [...readFileSync(path, "utf8").matchAll(/^import "(\.[^"]+\.css)"/gm)].map(([, to]) => resolve(dirname(path), to!)));
  return stylesheet(
    `@import "tailwindcss" source(none);
@import "../../packages/ui/src/styles/base.css";
@import "../../packages/ui/src/styles/style-nova.css";
${own.map((path) => `@import "${path.replaceAll("\\", "/")}";\n`).join("")}${[...sources].map((path) => `@source "${path.replaceAll("\\", "/")}";`).join("\n")}`,
    `${import.meta.dirname.replaceAll("\\", "/")}/ours.css`,
  );
}
