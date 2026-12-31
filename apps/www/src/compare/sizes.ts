import results from "../../../../bench/results.json";
import reference from "../../../../docs/reference.json";

export interface Pair {
  readonly ours: number;
  readonly theirs: number;
}

export interface Sizes {
  readonly script: Pair;
  readonly style: Pair;
  readonly html: Pair;
  readonly page: Pair;
}

type Side = Readonly<Record<"gzip", number>>;

const pair = (ours: Side, theirs: Side): Pair => ({ ours: ours.gzip, theirs: theirs.gzip });

if (results.shape !== 2 || results.missing.length) throw new Error("bench/results.json has another shape, or lacks components");

export const sizes: ReadonlyMap<string, Sizes> = new Map(
  results.rows.map(({ name, ours, theirs }) => [name, { script: pair(ours.script, theirs.script), style: pair(ours.style, theirs.style), html: pair(ours.html, theirs.html), page: pair(ours.page, theirs.page) }]),
);

const { ours, theirs } = results.all;

export const together: Omit<Sizes, "page"> = { script: pair(ours.script, theirs.script), style: pair(ours.style, theirs.style), html: pair(ours.html, theirs.html) };
export const base = pair(results.base.ours, results.base.theirs);
export const npm = { dialog: results.package.dialog.gzip, all: results.package.all.gzip, full: results.package.full.gzip } as const;
export const react = results.react.gzip;
export const measured = results.date;
export const versions: Readonly<Record<string, string>> = results.versions;
export const shadcn = { ...results.shadcn, repository: reference.repository } as const;
