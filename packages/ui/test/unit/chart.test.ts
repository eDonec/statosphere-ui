import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { type CurveType, curve } from "../../src/lib/chart/curve";
import { type Row, type Scale, type Span, layout } from "../../src/lib/chart/layout";
import { fixedTicks, niceTicks } from "../../src/lib/chart/ticks";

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

type Ticks = [name: string, min: number, max: number, count: number, ticks: number[]];

describe("getNiceTickValues", () => {
  describe("getTickOfSingleValue", () => {
    const cases: Ticks[] = [
      ["should generate ticks for single value", 5, 5, 5, [3, 4, 5, 6, 7]],
      ["should generate ticks for single decimal value", 5.5, 5.5, 5, [3, 4, 5, 6, 7]],
      ["should generate ticks for single value with decimals", 0.5, 0.5, 5, [0.3, 0.4, 0.5, 0.6, 0.7]],
    ];
    for (const [name, min, max, count, ticks] of cases) test(name, () => assert.deepEqual(niceTicks(min, max, count), ticks));
  });

  test("below and above zero there are at least three ticks", () => assert.deepEqual(niceTicks(-100, 100, 2), [-100, 0, 100]));

  describe("getNiceTickValues", () => {
    const cases: Ticks[] = [
      ["should return correct ticks with positive integer and odd tick count", 5, 5, 3, [4, 5, 6]],
      ["should return correct ticks with positive integer and even tick count", 5, 5, 4, [4, 5, 6, 7]],
      ["should return correct ticks with negative integer and odd tick count", -5, -5, 5, [-7, -6, -5, -4, -3]],
      ["should return correct ticks with negative integer and even tick count", -5, -5, 2, [-5, -4]],
      ["should return correct ticks with all zeros and odd tick count", 0, 0, 5, [0, 1, 2, 3, 4]],
      ["should return correct ticks with all zeros and even tick count", 0, 0, 4, [0, 1, 2, 3]],
      ["should return correct ticks with positive pure decimal and odd tick count", 0.05, 0.05, 3, [0.04, 0.05, 0.06]],
      ["should return correct ticks with positive pure decimal and even tick count", 0.8, 0.8, 4, [0.7, 0.8, 0.9, 1]],
      ["should return correct ticks with positive unpure decimal and odd tick count", 5.2, 5.2, 3, [4, 5, 6]],
      ["should return correct ticks with positive unpure decimal and even tick count", 3.92, 3.92, 2, [3, 4]],
      ["should return correct ticks with negative pure decimal and odd tick count", -0.053, -0.053, 5, [-0.08, -0.07, -0.06, -0.05, -0.04]],
      ["should return correct ticks with negative pure decimal and even tick count", -0.832, -0.832, 4, [-1, -0.9, -0.8, -0.7]],
      ["should return correct ticks with negative unpure decimal and odd tick count", -5.2, -5.2, 3, [-7, -6, -5]],
      ["should return correct ticks with negative unpure decimal and even tick count", -3.92, -3.92, 2, [-4, -3]],
      ["should return correct ticks with unequal values of positive integer", 1, 5, 5, [1, 2, 3, 4, 5]],
      ["should return correct ticks with unequal values of negative to positive integer & has odd ticks", -5, 95, 7, [-20, 0, 20, 40, 60, 80, 100]],
      ["should return correct ticks with unequal values of negative integer", -105, -25, 6, [-120, -100, -80, -60, -40, -20]],
      ["should return correct ticks with float [39.9156, 42.5401, 5]", 39.9156, 42.5401, 5, [39.9, 40.6, 41.3, 42, 42.7]],
      ["should return correct ticks with float [-4.10389, 0.59414, 7]", -4.10389, 0.59414, 7, [-4.25, -3.4, -2.55, -1.7, -0.85, 0, 0.85]],
      ["should return correct ticks with integers [0, 14, 5]", 0, 14, 5, [0, 4, 8, 12, 16]],
      ["should return correct ticks with integers [0, 1, 5]", 0, 1, 5, [0, 0.25, 0.5, 0.75, 1]],
      ["should return correct ticks with integers [0, 1e+100, 6]", 0, 1e100, 6, [0, 2e99, 4e99, 6e99, 8e99, 1e100]],
      ["should return correct ticks with very small values [0, 0.000013202017268238587, 5]", 0, 0.000013202017268238587, 5, [0, 0.0000035, 0.000007, 0.0000105, 0.000014]],
    ];
    for (const [name, min, max, count, ticks] of cases) test(name, () => assert.deepEqual(niceTicks(min, max, count), ticks));
  });
});

describe("getTickValuesFixedDomain", () => {
  const cases: Ticks[] = [
    ["returns fewer ticks than requested for close values", 1, 7, 5, [1, 3, 5, 7]],
    ["of unequal values of positive integer", 1, 70, 5, [1, 21, 41, 61, 70]],
    ["of unequal values of negative to positive integer & has odd ticks", -50, 95, 7, [-50, -25, 0, 25, 50, 75, 95]],
    ["of unequal values of negative integer", -205, -25, 6, [-205, -165, -125, -85, -45, -25]],
    ["of unequal values of float [-4.10389, 0.59414, 7]", -4.10389, 0.59414, 7, [-4.10389, -3.30389, -2.50389, -1.70389, -0.90389, -0.10389, 0.59414]],
    ["of unequal values of integers [0, 14, 5]", 0, 14, 5, [0, 4, 8, 12, 14]],
    ["of unequal values of integers [0, 1e+100, 6]", 0, 1e100, 6, [0, 2e99, 4e99, 6e99, 8e99, 1e100]],
    ["of equal values of positive integer", 1, 1, 5, [1]],
  ];
  for (const [name, min, max, count, ticks] of cases) test(name, () => assert.deepEqual(fixedTicks(min, max, count), ticks));
});

describe("getStackedData", () => {
  const pages = [
    { uv: 590, pv: 800 },
    { uv: 868, pv: 967 },
  ];
  const keys = [
    { dataKey: "uv", stackId: "a" },
    { dataKey: "pv", stackId: "a" },
  ];
  const stacked = (data: Row[], scale: Scale = {}) => {
    const { spans, domain, ends } = layout(data, keys, scale);
    const value = (share: number) => +(domain[1] - share * (domain[1] - domain[0])).toPrecision(12);
    return { ends, stacks: spans.map((list) => list.map((span) => span!.map(value))) };
  };

  test("should return empty array if there is no data", () => assert.deepEqual(layout([], []).spans, []));

  test("should return empty array if there is some data but no data keys", () => assert.deepEqual(layout([{ x: 1 }], []).spans, []));

  test("should return one empty array for each data key even if it is not part of the data", () => assert.deepEqual(layout([], keys).spans, [[], []]));

  test("with offset expand > should stack numerical data", () => {
    const { stacks } = stacked(pages, { expand: true });
    pages.forEach(({ uv, pv }, at) => {
      assert.deepEqual(stacks[0]![at], [0, +(uv / (uv + pv)).toPrecision(12)]);
      assert.deepEqual(stacks[1]![at], [+(uv / (uv + pv)).toPrecision(12), 1]);
    });
  });

  test("should stack numerical data with offset: none", () =>
    assert.deepEqual(stacked(pages).stacks, [
      [[0, 590], [0, 868]],
      [[590, 1390], [868, 1835]],
    ]));

  test("stacking numbers encoded as strings produces numbers", () =>
    assert.deepEqual(stacked([{ uv: "1", pv: "2" }, { uv: "3", pv: "4" }]).stacks, [
      [[0, 1], [0, 3]],
      [[1, 3], [3, 7]],
    ]));

  test("stacking strings that are not numbers counts them as nothing", () => assert.deepEqual(layout([{ uv: "a", pv: "b" }], keys).ends, [[0], [0]]));
});

describe("getDomainOfStackGroups", () => {
  test("correctly calculates the highest and lowest values in a stack of many values", () => {
    const rows = [{ a: 8, b: 14, c: -3 }, { a: 34, b: 11, c: 5 }];
    assert.deepEqual(layout(rows, [{ dataKey: "a", stackId: "x" }, { dataKey: "b", stackId: "x" }, { dataKey: "c", stackId: "y" }], { domain: ["dataMin", "dataMax"] }).domain, [-3, 45]);
  });

  test("deals with a null value without assuming it should be === 0", () => assert.deepEqual(layout([{ a: 8 }, { a: null }, { a: 34 }], [{ dataKey: "a" }], { domain: ["dataMin", "dataMax"] }).domain, [8, 34]));

  test("infinite values are left out like missing ones", () => assert.deepEqual(layout([{ a: 8 }, { a: Infinity }, { a: -Infinity }, { a: Number.NaN }], [{ dataKey: "a" }]).spans[0]!.slice(1), [null, null, null]));

  test("domain of all nulls should return [0, 0]", () => assert.deepEqual(layout([{ a: null }], [{ dataKey: "a" }], { domain: ["dataMin", "dataMax"] }).domain, [0, 0]));
});

describe("parsing axis domain provided by user", () => {
  const between = (domain: Scale["domain"], data: Row[] = [{ a: -100 }, { a: 100 }]) => layout(data, [{ dataKey: "a" }], { domain }).domain;

  const ticksOf = (domain?: Scale["domain"]) => layout([400, 300, 300, 200, 278, 189].map((uv) => ({ uv })), [{ dataKey: "uv" }], { domain }).ticks;

  test("a number at one end and auto at the other", () => {
    assert.deepEqual(ticksOf([-500, "auto"]), [-500, -250, 0, 250, 500]);
    assert.deepEqual(ticksOf(["auto", 3000]), [0, 750, 1500, 2250, 3000]);
  });

  test("auto at both ends, and the ends of the data", () => {
    assert.deepEqual(ticksOf(), [0, 100, 200, 300, 400]);
    assert.deepEqual(ticksOf(["auto", "auto"]), [180, 240, 300, 360, 420]);
    assert.deepEqual(between(["dataMin", "dataMax"]), [-100, 100]);
  });

  test("a domain narrower than the data gives way to them", () => assert.deepEqual(between([0, 50]), [-100, 100]));

  test("a domain wider than the data stays", () => assert.deepEqual(between([-117, 150]), [-117, 150]));

  test("without data a domain of numbers stands, and the rest is 0", () => {
    assert.deepEqual(between([0, 10000], []), [0, 10000]);
    assert.deepEqual(between(["dataMin", "dataMax"], []), [0, 0]);
  });
});

describe("Curve", () => {
  const spans = [10, 40, 10, 40, 10].map((value): Span => [1, value / 100]);
  const numbers = (path: string) => [...path.matchAll(/-?[\d.]+/g)].map(([number]) => +number);

  test("renders a broken line when connectNulls is false and points have nulls", () => {
    const path = curve([spans[0]!, spans[1]!, null, spans[3]!, spans[4]!], "monotone", false);
    assert.equal(path.match(/M/g)!.length, 2);
  });

  test("should render a broken area when connectNulls is false and baseLine has nulls", () => {
    const path = curve([spans[0]!, null, spans[4]!], "linear", true);
    assert.equal(path.match(/M/g)!.length, 2);
    assert.equal(path.match(/Z/g)!.length, 2);
  });

  test("Not render when points is empty", () => assert.equal(curve([], "monotone", false), ""));

  test("should return null when point.y is null", () => assert.equal(curve([null], "linear", false), ""));

  test("should return path if points has some points in it", () => assert.equal(curve([[1, 0.2]], "linear", false), "M500,200"));

  test("should return new path if baseLine is an array", () => assert.equal(curve([[0.7, 0.2]], "linear", true), "M500,200L500,700Z"));

  const drawn: [CurveType, string][] = [
    ["linear", "M0,100L250,400L500,100L750,400L1000,100"],
    ["natural", ""],
    ["monotone", "M0,100C83.3,250,166.7,400,250,400C333.3,400,416.7,100,500,100C583.3,100,666.7,400,750,400C833.3,400,916.7,250,1000,100"],
    ["step", "M0,100L125,100L125,400L250,400L375,400L375,100L500,100L625,100L625,400L750,400L875,400L875,100L1000,100"],
  ];
  for (const [type, path] of drawn)
    test(`renders a ${type} curve`, () => {
      const made = curve(spans, type, false);
      if (path) assert.deepEqual(numbers(made).length, numbers(path).length);
      if (path) numbers(made).forEach((value, at) => assert.ok(Math.abs(value - numbers(path)[at]!) < 0.15, `${made} is not ${path}`));
    });
});
