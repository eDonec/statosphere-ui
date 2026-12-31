import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { add, minus, none, type Size, sizeOf } from "./size.ts";

export interface Group {
  pages: number;
  sum: Size;
}

export interface Www extends Group {
  median: Size;
  button: Size;
  whole: Group;
  charts?: Group & { whole: Group };
}

export interface Page {
  files: Size;
  inline: Size;
  chart: boolean;
}

const single = "preview/button-example/index.html";
const middle = (numbers: number[]): number => numbers.sort((a, b) => a - b)[numbers.length >> 1] ?? 0;

export function chunksOf(dist: string): { text: Map<string, string>; pages: Map<string, string[]>; inline: Map<string, string> } {
  const folder = `${dist}/_stato/`;
  const names = readdirSync(folder).filter((file) => file.endsWith(".js"));
  const text = new Map(names.map((file) => [file, readFileSync(folder + file, "utf8")]));
  const named = (code: string): string[] => [...code.matchAll(/["'`]\.?\/?(?:_stato\/)?([\w-]+\.js)["'`]/g)].map(([, name]) => name ?? "").filter((name) => text.has(name));
  const next = new Map([...text].map(([file, code]) => [file, named(code)]));
  const reached = (html: string): string[] => {
    const found = new Set<string>();
    const visit = (file: string): void => {
      if (found.has(file) || !text.has(file)) return;
      found.add(file);
      next.get(file)?.forEach(visit);
    };
    for (const [, file] of html.matchAll(/_stato\/([\w-]+\.js)/g)) visit(file ?? "");
    return [...found];
  };
  const pages = readdirSync(dist, { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => file.endsWith("index.html"))
    .sort()
    .map((file) => [file, readFileSync(`${dist}/${file}`, "utf8")] as const)
    .filter(([, html]) => !/http-equiv="refresh"/i.test(html));
  const written = (html: string): string => [...html.matchAll(/<script(?![^>]*(?:\bsrc=|ld\+json))[^>]*>([\s\S]*?)<\/script>/g)].map(([, code]) => code ?? "").join("\n");
  return { text, pages: new Map(pages.map(([file, html]) => [file, reached(html)])), inline: new Map(pages.map(([file, html]) => [file, written(html)])) };
}

export function scriptsOf(dist: string): Map<string, Page> {
  const { text, pages, inline } = chunksOf(dist);
  const sizes = new Map([...text].map(([file, code]) => [file, sizeOf(code)]));
  return new Map(
    [...pages].map(([page, files]) => [
      page,
      {
        files: files.map((file) => sizes.get(file) ?? none).reduce(add, none),
        inline: sizeOf(inline.get(page) ?? ""),
        chart: files.some((file) => text.get(file)?.includes("recharts-")),
      },
    ]),
  );
}

const group = (sizes: Size[]): Group => ({ pages: sizes.length, sum: sizes.reduce(add, none) });
const whole = ({ files, inline }: Page): Size => add(files, inline);

export function sum(scripts: Map<string, Page>): Www {
  const all = [...scripts.values()];
  const [plain, charts] = [all.filter(({ chart }) => !chart), all.filter(({ chart }) => chart)];
  const sizes = plain.map(({ files }) => files);
  const median = { raw: middle(sizes.map(({ raw }) => raw)), gzip: middle(sizes.map(({ gzip }) => gzip)), brotli: middle(sizes.map(({ brotli }) => brotli)) };
  const button = scripts.get(single)?.files;
  if (!button) throw new Error(`The site has no page ${single}, which stands for a page with buttons alone.`);
  return {
    ...group(sizes),
    median,
    button,
    whole: group(plain.map(whole)),
    ...(charts.length > 0 && { charts: { ...group(charts.map(({ files }) => files)), whole: group(charts.map(whole)) } }),
  };
}

const file = new URL("../www.json", import.meta.url);
export const recorded = (): Www => JSON.parse(readFileSync(file, "utf8")) as Www;

if (process.argv[1] === import.meta.filename) {
  const [dist = "apps/www/dist", before] = process.argv.slice(2);
  const now = scriptsOf(resolve(dist));
  const all = sum(now);
  const show = (name: string, { raw, gzip, brotli }: Size): void => console.log(`${name.padEnd(44)}${`${raw}`.padStart(10)}${`${gzip}`.padStart(10)}${`${brotli}`.padStart(10)}`);
  const list = (title: string, { pages, sum, median, button, whole, charts }: Www): void => {
    console.log(`\n${title.padEnd(44)}${"minified".padStart(10)}${"gzip".padStart(10)}${"brotli".padStart(10)}`);
    show(`the ${pages} pages without a chart`, sum);
    show("the same with the scripts in the page", whole.sum);
    show("the page in the middle", median);
    show("a page with buttons alone", button);
    if (charts) show(`the ${charts.pages} pages with a chart`, charts.sum);
    if (charts) show("the same with the scripts in the page", charts.whole.sum);
  };
  list("Script of the site", all);
  if (before) {
    const then = scriptsOf(resolve(before));
    list("Before", sum(then));
    const grown = [...now].filter(([page]) => then.has(page)).map(([page, size]) => [page, minus(whole(size), whole(then.get(page)!))] as const);
    console.log("\nGrown the most");
    for (const [page, size] of grown.sort(([, a], [, b]) => b.gzip - a.gzip).slice(0, 20)) show(page, size);
  } else writeFileSync(file, `${JSON.stringify(all, null, 2)}\n`);
}
