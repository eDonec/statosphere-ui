import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { curve } from "../../src/lib/chart/curve";
import { layout } from "../../src/lib/chart/layout";
import { niceTicks } from "../../src/lib/chart/ticks";

const rows = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
];

describe("chart geometry", () => {
  test("ticks are those of Recharts 3.8.0", () => {
    assert.deepEqual(niceTicks(0, 305), [0, 80, 160, 240, 320]);
    assert.deepEqual(niceTicks(0, 505), [0, 150, 300, 450, 600]);
    assert.deepEqual(niceTicks(0, 0.9), [0, 0.25, 0.5, 0.75, 1]);
    assert.deepEqual(niceTicks(0, 0), [0, 1, 2, 3, 4]);
    assert.deepEqual(niceTicks(-207, 305), [-400, -200, 0, 200, 400]);
  });

  test("bars side by side start at zero", () => {
    const { ticks, spans } = layout(rows, [{ dataKey: "desktop" }, { dataKey: "mobile" }]);
    assert.equal(ticks.at(-1), 320);
    assert.deepEqual(spans[0]![0], [1, (320 - 186) / 320]);
    assert.deepEqual(spans[1]![0], [1, (320 - 80) / 320]);
  });

  test("a stack starts where the series below ends", () => {
    const { spans } = layout(rows, [{ dataKey: "desktop", stackId: "a" }, { dataKey: "mobile", stackId: "a" }]);
    spans[1]!.forEach((span, at) => assert.equal(span![0], spans[0]![at]![1]));
  });

  test("a missing value leaves a gap, and in a stack counts as nothing", () => {
    const holes = [{ a: 1 }, { a: null }, { a: 2 }];
    assert.equal(layout(holes, [{ dataKey: "a" }]).spans[0]![1], null);
    assert.deepEqual(layout(holes, [{ dataKey: "a", stackId: "s" }]).spans[0]![1], [1, 1]);
    assert.equal(curve(layout(holes, [{ dataKey: "a" }]).spans[0]!, "linear", false).match(/M/g)!.length, 2);
  });

  test("no rows draw nothing and do not fail", () => {
    const { spans } = layout([], [{ dataKey: "a" }]);
    assert.deepEqual(spans, [[]]);
    assert.equal(curve(spans[0]!, "natural", true), "");
  });

  test("curves pass through their points", () => {
    const spans = layout(rows, [{ dataKey: "desktop" }]).spans[0]!;
    for (const type of ["linear", "natural", "monotone", "step"] as const) {
      const path = curve(spans, type, false);
      assert.match(path, /^M0,418\.8/);
      assert.match(path, /1000,259\.4$/);
    }
  });
});
