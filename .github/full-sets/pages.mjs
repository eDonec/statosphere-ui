import { appendFileSync, writeFileSync } from "node:fs";
import { comparePages } from "./compare.mjs";

const [first, second, title] = process.argv.slice(2);
const lines = [`# ${title}`, ""];
let findings = 0;
for (const site of ["www", "cases"]) {
  const found = comparePages(`${first}/${site}`, `${second}/${site}`);
  writeFileSync(`${site}.json`, JSON.stringify(found, null, 1));
  const visible = found.html.filter((one) => one.visible);
  findings += found.missing.length + found.added.length + visible.length + found.larger.length + found.gained.length;
  lines.push(
    `## ${site}: ${found.pages} pages`,
    "",
    `${found.same} the same, ${found.smaller.length} with a smaller script, ${found.larger.length} with a larger one, ${found.renamed.length} larger by names alone, ${found.sameSize.length} with another script of the same size, ${found.gained.length} that had none, ${found.html.length} with other HTML (${visible.length} of them visible), ${found.missing.length} missing, ${found.added.length} added.`,
    `Script of all pages: ${found.bytes.join(" -> ")} B gzip.`,
    "",
    "```",
    ...["smaller", "larger", "renamed", "gained", "sameSize"].flatMap((kind) => found[kind].map(({ id, js, gz }) => `${kind} ${id} ${js} B, ${gz} B gzip`)),
    ...["missing", "added"].flatMap((kind) => found[kind].map((id) => `${kind} ${id}`)),
    ...found.html.map(({ id, visible: isVisible, what }) => `html${isVisible ? "" : " (markers, templates or script tags only)"} ${id} ${what}`),
    "```",
    "",
  );
}
const text = lines.join("\n");
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text.slice(0, 900_000));
if (findings > 0) process.exit(1);
