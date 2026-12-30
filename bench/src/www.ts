import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { add, minus, none, type Size, sizeOf } from "./size.ts";

export interface Www {
  pages: number;
  sum: Size;
  median: Size;
  button: Size;
}

const single = "preview/button-example/index.html";
const middle = (numbers: number[]): number => numbers.sort((a, b) => a - b)[numbers.length >> 1] ?? 0;

export function scriptsOf(dist: string): Map<string, Size> {
  const there = new Set(readdirSync(`${dist}/_stato`));
  const known = new Map<string, { size: Size; next: string[] }>();
  const read = (file: string) => {
    const text = readFileSync(`${dist}/_stato/${file}`, "utf8");
    return { size: sizeOf(text), next: [...text.matchAll(/["'`]\.?\/?(?:_stato\/)?([\w-]+\.js)["'`]/g)].map(([, name]) => name ?? "") };
  };
  const script = (html: string): Size => {
    const found = new Set<string>();
    const visit = (file: string): Size => {
      if (found.has(file) || !there.has(file)) return none;
      found.add(file);
      const chunk = known.get(file) ?? read(file);
      known.set(file, chunk);
      return chunk.next.map(visit).reduce(add, chunk.size);
    };
    return [...html.matchAll(/_stato\/([\w-]+\.js)/g)].map(([, file]) => visit(file ?? "")).reduce(add, none);
  };
  const pages = readdirSync(dist, { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/"));
  return new Map(
    pages
      .filter((file) => file.endsWith("index.html"))
      .sort()
      .map((file) => [file, readFileSync(`${dist}/${file}`, "utf8")] as const)
      .filter(([, html]) => !/http-equiv="refresh"/i.test(html))
      .map(([file, html]) => [file, script(html)]),
  );
}

export function sum(scripts: Map<string, Size>): Www {
  const sizes = [...scripts.values()];
  const median = { raw: middle(sizes.map(({ raw }) => raw)), gzip: middle(sizes.map(({ gzip }) => gzip)), brotli: middle(sizes.map(({ brotli }) => brotli)) };
  const button = scripts.get(single);
  if (!button) throw new Error(`The site has no page ${single}, which stands for a page with buttons alone.`);
  return { pages: sizes.length, sum: sizes.reduce(add, none), median, button };
}

const file = new URL("../www.json", import.meta.url);
export const recorded = (): Www => JSON.parse(readFileSync(file, "utf8")) as Www;

if (process.argv[1] === import.meta.filename) {
  const [dist = "apps/www/dist", before] = process.argv.slice(2);
  const now = scriptsOf(resolve(dist));
  const all = sum(now);
  const show = (name: string, { raw, gzip, brotli }: Size): void => console.log(`${name.padEnd(44)}${`${raw}`.padStart(10)}${`${gzip}`.padStart(10)}${`${brotli}`.padStart(10)}`);
  const list = (title: string, { pages, sum, median, button }: Www): void => {
    console.log(`\n${title.padEnd(44)}${"minified".padStart(10)}${"gzip".padStart(10)}${"brotli".padStart(10)}`);
    show(`all ${pages} pages`, sum);
    show("the page in the middle", median);
    show("a page with buttons alone", button);
  };
  list("Script of the site", all);
  if (before) {
    const then = scriptsOf(resolve(before));
    list("Before", sum(then));
    const grown = [...now].filter(([page]) => then.has(page)).map(([page, size]) => [page, minus(size, then.get(page)!)] as const);
    console.log("\nGrown the most");
    for (const [page, size] of grown.sort(([, a], [, b]) => b.gzip - a.gzip).slice(0, 20)) show(page, size);
  } else writeFileSync(file, `${JSON.stringify(all, null, 2)}\n`);
}
