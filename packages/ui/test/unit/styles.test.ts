import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const folder = new URL("../../src/styles/", import.meta.url);

for (const file of readdirSync(folder).filter((name) => name.endsWith(".css")))
  test(`${file} has no rule that the browser tries on every element`, () => {
    const css = readFileSync(new URL(file, folder), "utf8");
    const slow = css.match(/@apply [^;]*(?<=[\s:])\*{1,2}:[^;]*|:is\(\s*&\s*>?\s*\*\s*\)/g);
    assert.deepEqual(slow, null, "write [&_*]: for **: and [&>*]: for *:");
  });
