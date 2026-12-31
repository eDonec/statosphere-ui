import { pages } from "docs:content";
import { type Pair, type Sizes, sizes, versions } from "./sizes";
import { load } from "./speed";
import type { Measured, Unmeasured } from "../../../../bench/src/speed/shape";

export interface Compared extends Sizes {
  readonly name: string;
  readonly title: string;
  readonly href: string;
  readonly speed: Measured | Unmeasured | undefined;
}

const titles = new Map(pages.map(({ url, meta }) => [url, meta.title]));

export const speed = load(sizes.keys(), versions);

export const compared: readonly Compared[] = [...sizes].map(([name, own]) => {
  const href = `/docs/components/${name}/`;
  const title = titles.get(href);
  if (!title) throw new Error(`bench/results.json has ${name}, which has no page at ${href}`);
  return { name, title, href, ...own, speed: speed?.components[name] };
});

export const find = (name: string): Compared | undefined => compared.find((row) => row.name === name);

export const larger = ({ ours, theirs }: Pair): boolean => ours > theirs;
export const count = (fits: (row: Compared) => boolean): number => compared.filter(fits).length;
export const code = ({ script, style }: Pick<Sizes, "script" | "style">): Pair => ({ ours: script.ours + style.ours, theirs: script.theirs + style.theirs });

const middle = (values: readonly number[]): number => {
  const sorted = values.toSorted((a, b) => a - b);
  const half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half]! : (sorted[half - 1]! + sorted[half]!) / 2;
};

export const page: Pair = { ours: middle(compared.map((row) => row.page.ours)), theirs: middle(compared.map((row) => row.page.theirs)) };
