import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { calculateDefaultLayout, calculateSeparatorAriaValues, compareLayoutNumbers, formatLayoutNumber, getDistanceBetweenPointAndRect, layoutNumbersEqual, layoutsEqual, parseSizeAndUnit, sizeStyleToPixels } from "../../src/lib/resizable.ts";
import { FakeElement, FakeRect, setFontSize } from "./dom.ts";

describe("formatLayoutNumber", () => {
  for (const [input, expected] of [[0, 0], [0.1, 0.1], [0.12, 0.12], [0.123, 0.123], [0.5551, 0.555], [0.5559, 0.556], [-0.1, -0.1], [-0.12, -0.12], [-0.123, -0.123], [-0.1234, -0.123], [-0.5551, -0.555], [-0.5559, -0.556]] as const) {
    test(`format: ${input} -> ${expected}`, () => assert.equal(formatLayoutNumber(input), expected));
  }
});

describe("compareLayoutNumbers", () => {
  for (const [a, b, expected] of [[0, 0, 0], [0, 1, -1], [0, 25, -1], [50, 100, -1], [0, -1, 1], [50, 25, 1], [-50, -100, 1]] as const) {
    test(`compare: ${a}, ${b} -> ${expected}`, () => assert.equal(compareLayoutNumbers(a, b), expected));
  }
});

describe("layoutNumbersEqual", () => {
  for (const [a, b, expected] of [[0, 0, true], [-1, -1, true], [1, 1, true], [0, 1, false], [0, -1, false], [1, -1, false], [-1, 1, false]] as const) {
    test(`compare: ${a}, ${b} -> ${expected}`, () => assert.equal(layoutNumbersEqual(a, b), expected));
  }
});

describe("layoutsEqual", () => {
  const empty = {};
  const a = { a: 25, b: 75 };
  const b = { a: 75, b: 25 };
  for (const [one, two, expected] of [[empty, empty, true], [a, a, true], [b, b, true], [empty, a, false], [a, empty, false], [a, b, false], [b, a, false]] as const) {
    test(`layoutsEqual: ${JSON.stringify(one)}, ${JSON.stringify(two)} -> ${expected}`, () => assert.equal(layoutsEqual(one, two), expected));
  }
});

describe("calculateDefaultLayout", () => {
  test("inferred", () => {
    assert.deepEqual(calculateDefaultLayout([{}, {}, {}]), [33.333, 33.333, 33.333]);
  });

  test("explicit", () => {
    assert.deepEqual(calculateDefaultLayout([{ defaultSize: 25 }, { defaultSize: 50 }, { defaultSize: 25 }]), [25, 50, 25]);
  });

  test("mix of explicit and inferred", () => {
    assert.deepEqual(calculateDefaultLayout([{ defaultSize: 25 }, {}, {}]), [25, 37.5, 37.5]);
    assert.deepEqual(calculateDefaultLayout([{ defaultSize: 20 }, { defaultSize: 50 }, {}]), [20, 50, 30]);
  });
});

describe("calculateSeparatorAriaValues", () => {
  test("should calculate the correct min/max/now values for collapsible panels", () => {
    assert.deepEqual(calculateSeparatorAriaValues([35, 65], [{ collapsedSize: 5, collapsible: true, maxSize: 70, minSize: 20 }, { minSize: 20 }], 0), { valueMax: 70, valueMin: 5, valueNow: 35 });
  });

  test("should consider other panel constraints when computing min/max values", () => {
    const constraints = [{ minSize: 10 }, { minSize: 20 }, { minSize: 30 }];
    assert.deepEqual(calculateSeparatorAriaValues([35, 25, 40], constraints, 1), { valueMax: 35, valueMin: 20, valueNow: 25 });
    assert.deepEqual(calculateSeparatorAriaValues([10, 35, 55], constraints, 1), { valueMax: 60, valueMin: 20, valueNow: 35 });
  });
});

describe("getDistanceBetweenPointAndRect", () => {
  const rect = new FakeRect(25, 25, 100, 50);

  test("should report the distance between the nearest border and an external point", () => {
    assert.deepEqual(getDistanceBetweenPointAndRect({ x: 5, y: 10 }, rect), { x: 20, y: 15 });
    assert.deepEqual(getDistanceBetweenPointAndRect({ x: 175, y: 100 }, rect), { x: 50, y: 25 });
  });

  test("should report the distance between the nearest border and an external point alt", () => {
    assert.deepEqual(getDistanceBetweenPointAndRect({ x: 35, y: 10 }, rect), { x: 0, y: 15 });
    assert.deepEqual(getDistanceBetweenPointAndRect({ x: 175, y: 75 }, rect), { x: 50, y: 0 });
  });

  test("should report the distance between the nearest border and an internal point", () => {
    assert.deepEqual(getDistanceBetweenPointAndRect({ x: 35, y: 55 }, rect), { x: 0, y: 0 });
    assert.deepEqual(getDistanceBetweenPointAndRect({ x: 110, y: 70 }, rect), { x: 0, y: 0 });
  });
});

describe("parseSizeAndUnit", () => {
  describe("implicit units", () => {
    test("% units", () => assert.deepEqual(parseSizeAndUnit("50"), [50, "%"]));
    test("px units", () => assert.deepEqual(parseSizeAndUnit(50), [50, "px"]));
  });

  describe("explicit units", () => {
    for (const unit of ["%", "px", "rem", "em", "vh", "vw"]) test(`${unit} units`, () => assert.deepEqual(parseSizeAndUnit(`50${unit}`), [50, unit]));
  });
});

describe("sizeStyleToPixels", () => {
  const panel = new FakeElement() as unknown as HTMLElement;
  const pixels = (size: number | string, extent: number) => sizeStyleToPixels(size, extent, panel);

  describe("implicit units", () => {
    test("% units", () => assert.deepEqual([pixels("100", 800), pixels("50", 800), pixels("0", 800)], [800, 400, 0]));
    test("px units", () => assert.deepEqual([pixels(800, 800), pixels(400, 800), pixels(0, 800)], [800, 400, 0]));
  });

  describe("explicit units", () => {
    test("% units", () => assert.deepEqual([pixels("100%", 800), pixels("50%", 800), pixels("0%", 800)], [800, 400, 0]));
    test("px units", () => assert.deepEqual([pixels("800px", 800), pixels("400px", 800), pixels("0px", 800)], [800, 400, 0]));

    for (const unit of ["rem", "em"]) {
      test(`${unit} units`, () => {
        setFontSize(20);
        assert.deepEqual([pixels(`1${unit}`, 100), pixels(`.5${unit}`, 100), pixels(`0${unit}`, 100)], [20, 10, 0]);
      });
    }

    test("vh units", () => {
      Object.assign(globalThis, { innerHeight: 800, innerWidth: 1200 });
      assert.deepEqual([pixels("100vh", 1600), pixels("50vh", 1600), pixels("0vh", 1600)], [800, 400, 0]);
    });

    test("vw units", () => {
      Object.assign(globalThis, { innerHeight: 1200, innerWidth: 800 });
      assert.deepEqual([pixels("100vw", 1600), pixels("50vw", 1600), pixels("0vw", 1600)], [800, 400, 0]);
    });
  });
});
