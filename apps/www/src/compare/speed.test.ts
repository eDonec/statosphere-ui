import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import type { Report } from "../../../../bench/src/speed/shape";
import { byChance, checked, losses } from "./speed";

const root = resolve(import.meta.dirname, "../..");
const example = JSON.parse(readFileSync(resolve(root, "../../bench/speed.example.json"), "utf8")) as Report;
const names = Object.keys(example.components);
const real = (): Report => {
  const copy = structuredClone(example);
  copy.conditions.samples = 1;
  copy.conditions.machine.processor = copy.conditions.machine.memory = copy.conditions.machine.system = "measured";
  copy.conditions.versions = { react: "1.0.0" };
  return copy;
};

test("the invented times of the example file are refused", () => {
  assert.throws(() => checked(example, names, {}), /no real measurement/);
});

test("a file without one of the components is refused", () => {
  const report = real();
  assert.equal(checked(report, names, { react: "1.0.0" }), report);
  delete report.components.accordion;
  assert.throws(() => checked(report, names, {}), /nothing about accordion/);
});

test("times and sizes of different versions are not shown together", () => {
  assert.throws(() => checked(real(), names, { react: "2.0.0" }), /measures react 1.0.0/);
});

test("nothing of the site reads the example file", () => {
  const files = ["src", "docs-engine", "."].flatMap((folder) =>
    readdirSync(join(root, folder), { recursive: folder !== ".", withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.(tsx?|m?js|json|mdx?|css)$/.test(entry.name) && !entry.name.endsWith(".test.ts"))
      .map((entry) => join(entry.parentPath, entry.name)),
  );
  assert.ok(files.length > 20);
  assert.deepEqual(files.filter((file) => readFileSync(file, "utf8").includes("speed.example")), []);
});

test("the share that chance can turn is computed", () => {
  assert.equal(byChance(180, 0.99), "1 or 2");
  assert.equal(byChance(200, 0.99), "about 2");
});

test("losses are counted over all timings", () => {
  assert.equal(losses({ none: "no" }), undefined);
  assert.match(losses(example.components.accordion) ?? "", /^slower in \d+ of 8 timings$/);
});
