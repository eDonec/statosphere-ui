import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Results, Sample } from "./run.ts";
import { median, quantile } from "./trace.ts";

const folder = resolve(import.meta.dirname, "results");
const [ours = "ours", theirs = "shadcn", metric = "shown"] = process.argv.slice(2);
const read = (name: string): Results => (existsSync(`${folder}/${name}.json`) ? JSON.parse(readFileSync(`${folder}/${name}.json`, "utf8")) : {});
const [a, b] = [read(ours), read(theirs)];
const value = (sample: Sample): number => (metric === "shown" || metric === "settled" || metric === "event" ? sample[metric] : Number(sample.split?.[metric as "script"] ?? Number.NaN));
const of = (list: Sample[] | undefined): number[] => (list ?? []).map(value).filter((number) => Number.isFinite(number));
const one = (number: number): string => (Number.isFinite(number) ? number.toFixed(number < 10 ? 1 : 0) : "-");
const part = (list: Sample[] | undefined, key: keyof NonNullable<Sample["split"]>): string => one(median((list ?? []).map((sample) => Number(sample.split?.[key] ?? Number.NaN)).filter(Number.isFinite)));

const rows = [...new Set([...Object.keys(a), ...Object.keys(b)])].map((key) => {
  const [mine, other] = [of(a[key]), of(b[key])];
  return { key, mine, other, ratio: median(mine) / median(other), a: a[key], b: b[key] };
});
rows.sort((x, y) => (Number.isFinite(y.ratio) ? y.ratio : -1) - (Number.isFinite(x.ratio) ? x.ratio : -1));

const head = ["scenario", "step", "cpu", "use", `${ours} ${metric} median`, "p10-p90", "n", `${theirs} median`, "p10-p90", "n", "ratio", "ours script/style/layout/paint/forced", "theirs script/style/layout/paint/forced", "ours restyled/layouts/forced", "theirs restyled/layouts/forced"];
const lines = rows.map(({ key, mine, other, ratio, a: x, b: y }) =>
  [
    ...key.split("|"),
    one(median(mine)),
    `${one(quantile(mine, 0.1))}-${one(quantile(mine, 0.9))}`,
    String(mine.length),
    one(median(other)),
    `${one(quantile(other, 0.1))}-${one(quantile(other, 0.9))}`,
    String(other.length),
    Number.isFinite(ratio) ? ratio.toFixed(2) : "-",
    ["script", "style", "layout", "paint", "forced"].map((name) => part(x, name as "script")).join("/"),
    ["script", "style", "layout", "paint", "forced"].map((name) => part(y, name as "script")).join("/"),
    ["restyled", "layouts", "forcedCount"].map((name) => part(x, name as "script")).join("/"),
    ["restyled", "layouts", "forcedCount"].map((name) => part(y, name as "script")).join("/"),
  ].join("\t"),
);
const text = `${[head.join("\t"), ...lines].join("\n")}\n`;
writeFileSync(`${folder}/${ours}-vs-${theirs}-${metric}.tsv`, text);
console.log(text);
