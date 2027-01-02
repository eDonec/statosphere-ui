import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createCollector } from "./collect.ts";

const collected = createCollector()(fileURLToPath(new URL("fixtures/cases.tsx", import.meta.url)));
const names = collected.cases.map(({ name }) => name.replace("<Thing /> > ", ""));

test("lists every case in the order in which it is written", () => {
  assert.deepEqual(names, [
    "Shared suite > runs one",
    "Shared suite > has the dialog role",
    "Shared suite > runs one (2)",
    "Shared suite > runs two",
    "opened by click > reacts to click",
    "opened by hover > reacts to hover",
    "ArrowUp moves to 1",
    "ArrowDown moves to 2",
    "adds 1 and 2",
    "adds 3 and 4",
    "is small",
    "is large",
    'presses "Enter"',
    'presses " "',
    "round 0: opens",
    "round 0: closes",
    "round 1: opens",
    "round 1: closes",
    "twice",
    "twice (2)",
    "never",
    "later",
    "from [ [Function (anonymous)], 100 ]",
    "from [ [Function least], 5 ]",
    "names nothing inside",
    "only in a browser",
    "fixture %s",
    "size small > fits small",
    "size large > fits large",
  ]);
});

test("marks what the source skips and leaves out nothing", () => {
  const skipped = collected.cases.filter((found) => found.skipped).map(({ name }) => name);
  assert.deepEqual(skipped, ["<Thing /> > never", "<Thing /> > later"]);
  assert.deepEqual(collected.unreached, []);
});
