import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import tailwind from "@tailwindcss/postcss";
import postcss from "postcss";

const ours = readFileSync(new URL("../../src/styles/tailwind.css", import.meta.url), "utf8").match(/^@custom-variant (?:first|last|only|odd|even) .*$/gm)!;
const names = ["first", "last", "only", "odd", "even"];
const around = ["", "not-", "group-", "peer-", "has-", "in-", "*:", "dark:", "hover:", "md:", "[&>tr]:", "data-open:"];
const classes = ["mt-1", "hover:mt-2", "focus:mt-3", "disabled:mt-4", "md:mt-5", "dark:mt-6", "before:mt-7", ...around.flatMap((by) => names.flatMap((name) => [`${by}${name}:mt-1`, `${by}${name}:hover:mt-2`, `${by}${name}:before:mt-3`]))];

async function built(variants: string): Promise<string> {
  const source = `@import "tailwindcss/theme" theme(reference); @import "tailwindcss/utilities" source(none); @source inline("${classes.join(" ")}"); ${variants}`;
  return (await postcss([tailwind({ optimize: false })]).process(source, { from: fileURLToPath(import.meta.url) })).css;
}

test("first, last, only, odd and even stand where Tailwind has them, alone and with other variants", async () => {
  assert.equal(ours.length, names.length);
  const plain = await built("");
  const skipping = await built(ours.join("\n"));
  for (const name of ["first-child", "last-child", "only-child", "nth-child(odd)", "nth-child(even)"]) assert.ok(plain.includes(`:${name}`), name);
  const rest = ":where(:not(template, script, [data-shield]))";
  const named = skipping
    .replaceAll(`:nth-child(1 of ${rest}):where(:nth-last-child(1 of ${rest}))`, ":only-child")
    .replaceAll(`:nth-child(1 of ${rest})`, ":first-child")
    .replaceAll(`:nth-last-child(1 of ${rest})`, ":last-child")
    .replaceAll(` of ${rest})`, ")");
  const lines = [named, plain].map((css) => css.trimEnd().split("\n"));
  const at = lines[1]!.findIndex((line, index) => line !== lines[0]![index]);
  assert.deepEqual([lines[0]!.length, lines[0]![at]], [lines[1]!.length, lines[1]![at]]);
});
