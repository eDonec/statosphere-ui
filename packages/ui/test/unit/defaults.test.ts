import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const source = new URL("../../src/", import.meta.url);
const files = ["ui", "lib"].flatMap((folder) => readdirSync(new URL(`${folder}/`, source)).filter((file) => file.endsWith(".tsx")).map((file) => `${folder}/${file}`));

test("no part writes a default attribute on the element that `<Slot>` falls back to, where it would beat the page", () => {
  const found = files.flatMap((file) => [...readFileSync(new URL(file, source), "utf8").matchAll(/\bof=\{[^}]*<[a-z]+ +[a-z][^>]*>/g)].map(([text]) => `${file}: ${text}`));
  assert.ok(files.length > 50);
  assert.deepEqual(found, []);
});
