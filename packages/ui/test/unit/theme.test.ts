import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file: string): string => readFileSync(new URL(`../../src/styles/${file}`, import.meta.url), "utf8");
const [light, dark] = read("theme.css").split(".dark {") as [string, string];
const colours = [...read("base.css").matchAll(/^ {2}--color-[\w-]+: var\((--[\w-]+)\);$/gm)].map(([, name]) => name!);

test("the theme gives every colour that base.css maps to utilities", () => {
  assert.ok(colours.length > 25);
  for (const values of [light, dark]) assert.deepEqual(colours.filter((name) => !values.includes(`\n  ${name}: `)), []);
});
