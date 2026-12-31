import { writeFileSync } from "node:fs";
import { measure } from "./measure.ts";
import type { Size } from "./size.ts";

const report = await measure();
const show = ({ raw, gzip, brotli }: Size): string => `${raw} / ${gzip} / ${brotli}`.padEnd(24);
const line = (name: string, sizes: readonly Size[]): void => console.log(`${name.padEnd(20)}${sizes.map(show).join("")}`);

console.log("Bytes minified / gzip / brotli. The CSS of a component is what it adds to the base stylesheet. React and the base stand apart.\n");
console.log(`${"".padEnd(20)}${["script", "shadcn", "css", "shadcn", "html", "shadcn", "whole page", "shadcn"].map((title) => title.padEnd(24)).join("")}`);
for (const { name, ours, theirs } of report.rows) line(name, [ours.script, theirs.script, ours.style, theirs.style, ours.html, theirs.html, ours.page, theirs.page]);
line("all", [report.all.ours.script, report.all.theirs.script, report.all.ours.style, report.all.theirs.style, report.all.ours.html, report.all.theirs.html]);
console.log(`\nReact, on every page of shadcn's side: ${show(report.react)}\nBase stylesheet: ours ${show(report.base.ours)} shadcn's ${show(report.base.theirs)}\nStylesheet of a site that scans every component: ours ${show(report.everything.ours)} shadcn's ${show(report.everything.theirs)}`);
console.log(`Stylesheet of a site with our npm package: the dialog alone ${show(report.package.dialog)} every component ${show(report.package.all)} with the @source line of 0.1.1 and before ${show(report.package.full)}`);

writeFileSync(new URL("../results.json", import.meta.url), `${JSON.stringify(report, null, 2)}\n`);
