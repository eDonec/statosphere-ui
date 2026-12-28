import { writeFileSync } from "node:fs";
import { measure } from "./measure.ts";
import type { Size } from "./size.ts";

const report = await measure();
const show = ({ raw, gzip, brotli }: Size): string => `${raw} / ${gzip} / ${brotli}`.padEnd(24);

console.log("Bytes minified / gzip / brotli. CSS of a component is what it adds to the base stylesheet.\n");
console.log(`${"".padEnd(20)}${"script".padEnd(24)}${"shadcn".padEnd(24)}${"css".padEnd(24)}${"shadcn".padEnd(24)}html`);
for (const { name, ours, theirs } of [...report.rows, report.all])
  console.log(`${name.padEnd(20)}${show(ours.script)}${show(theirs.script)}${show(ours.style)}${show(theirs.style)}${show(ours.html)}`);
console.log(`\nReact and React DOM, not counted above: ${show(report.react)}`);
if (report.missing.length > 0) console.log(`No page in bench/site/src/pages: ${report.missing.join(", ")}`);

writeFileSync(new URL("../results.json", import.meta.url), `${JSON.stringify(report, null, 2)}\n`);
