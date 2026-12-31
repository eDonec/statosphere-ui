import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { bench, ported } from "../examples.ts";
import { none, scenarios } from "./scenarios.ts";
import type { Report, Speed, Turn } from "./shape.ts";
import { compare, smallest } from "./stats.ts";

const read = <Value>(file: string): Value => JSON.parse(readFileSync(`${bench}/${file}`, "utf8")) as Value;

test("every component has an interaction or a reason, and not both", () => {
  assert.deepEqual([...Object.keys(scenarios), ...Object.keys(none)].sort(), [...ported()].sort());
});

test("a clear difference has a winner, and none or one too small to see is a tie", () => {
  const around = (middle: number): number[] => Array.from({ length: 30 }, (_, index) => middle + (index % 7) - 3);
  assert.equal(compare(around(20), around(50)).verdict, "faster");
  assert.equal(compare(around(50), around(20)).verdict, "slower");
  assert.equal(compare(around(20), around(20)).verdict, "tie");
  assert.equal(compare(around(20), around(20.5)).verdict, "tie");
  assert.deepEqual(compare(around(20), around(50)), compare(around(20), around(50)));
});

const isMeasured = existsSync(`${bench}/speed.json`);

test("speed.json is whole and belongs to results.json", { skip: isMeasured ? false : "there is no speed.json yet" }, () => {
  const { shape, conditions, components } = read<Report>("speed.json");
  const sizes = read<{ versions: Record<string, string>; shadcn: Report["conditions"]["shadcn"]; rows: { name: string; example: string }[] }>("results.json");
  assert.equal(shape, 1);
  assert.deepEqual(conditions.versions, sizes.versions);
  assert.deepEqual(conditions.shadcn, sizes.shadcn);
  assert.ok(conditions.samples >= 26);
  assert.deepEqual(Object.keys(components).sort(), sizes.rows.map(({ name }) => name).sort());
  for (const { name, example } of sizes.rows) {
    const entry = components[name]!;
    if ("none" in entry) {
      assert.equal(entry.none, none[name]);
      continue;
    }
    assert.equal(entry.example, example);
    assert.deepEqual(entry.interactions.map(({ id }) => id), scenarios[name]!.map(({ id }) => id));
    for (const { id, results } of entry.interactions)
      for (const speed of ["slowed", "full"] satisfies Speed[])
        for (const turn of ["first", "later"] satisfies Turn[]) {
          const { ours, theirs, difference, verdict } = results[speed][turn];
          const what = `${name} ${id} ${speed} ${turn}`;
          for (const { median, p95, samples } of [ours, theirs]) {
            assert.equal(samples, conditions.samples, what);
            assert.ok(median > 0 && median <= p95 && p95 < 5000, what);
          }
          assert.ok(difference.low <= difference.high, what);
          assert.ok(Math.abs(difference.median - (ours.median - theirs.median)) < 0.2, what);
          if (verdict !== "tie") {
            assert.ok(Math.abs(difference.median) >= smallest && difference.low * difference.high >= 0, what);
            assert.equal(verdict, difference.median < 0 ? "faster" : "slower", what);
          }
        }
  }
});
