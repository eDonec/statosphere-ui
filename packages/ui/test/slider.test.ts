import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clamp, move, placeAt, push, toStep, type Scale } from "../src/lib/slider.ts";

const scale = (gap = 0, max = 100): Scale => ({ min: 0, max, step: 1, gap });

describe("getPushedThumbValues", () => {
  it("pushes the next thumb forward when moving past it", () => assert.deepEqual(push([20, 40], 0, 70, scale()), [70, 70]));
  it("ensures minimum distance between thumbs while pushing forward", () => assert.deepEqual(push([20, 40], 0, 60, scale(5)), [60, 65]));
  it("pushes previous thumbs backward when moving before them", () => assert.deepEqual(push([20, 40], 1, -10, scale()), [0, 0]));
  it("pushes multiple thumbs in sequence", () => assert.deepEqual(push([10, 50, 90], 1, 95, scale(5)), [10, 95, 100]));
  it("allows fractional minimum distances", () => assert.deepEqual(push([0, 1], 0, 1.4, scale(0.4, 10)), [1.4, 1.8]));
  it("restores pushed thumbs towards their initial value when space allows", () => {
    const pushed = push([30, 50], 1, 20, scale(), [30, 50]);
    assert.deepEqual(pushed, [20, 20]);
    assert.deepEqual(push(pushed, 1, 35, scale(), [30, 50]), [30, 35]);
  });
});

describe("resolveThumbCollision", () => {
  it('prevents thumbs from passing each other when behavior is "none"', () => {
    assert.deepEqual(move("none", [20, 40], [20, 40], 0, 70, scale()), { values: [40, 40], index: 0 });
  });

  it('pushes thumbs forward without cling when behavior is "push"', () => {
    assert.deepEqual(move("push", [20, 40], [20, 40], 0, 70, scale()), { values: [70, 70], index: 0 });
  });

  it("keeps pushed thumbs in place when moving backward in push mode", () => {
    const pushed = move("push", [20, 40], [20, 40], 0, 70, scale()).values;
    assert.deepEqual(pushed, [70, 70]);
    assert.deepEqual(move("push", pushed, [20, 40], 0, 30, scale()), { values: [30, 70], index: 0 });
  });

  it('swaps thumbs when behavior is "swap"', () => {
    assert.deepEqual(move("swap", [20, 40], [20, 40], 0, 65, scale()), { values: [40, 65], index: 1 });
  });

  it("maintains swap continuity with minimum steps when provided current and initial values", () => {
    const first = move("swap", [20, 80], [20, 80], 0, 85, scale(10));
    assert.deepEqual(first, { values: [70, 85], index: 1 });
    assert.deepEqual(move("swap", first.values, [20, 80], first.index, 95, scale(10)), { values: [70, 95], index: 1 });
  });

  it("does not swap before reaching neighbour value with minimum steps", () => {
    assert.deepEqual(move("swap", [40, 45], [25, 45], 0, 44, scale(5)), { values: [40, 45], index: 0 });
  });

  it("swaps once reaching the neighbour value with minimum steps", () => {
    assert.deepEqual(move("swap", [40, 45], [25, 45], 0, 45, scale(5)), { values: [40, 45], index: 1 });
  });

  it("does not swap backward before reaching neighbour value with minimum steps", () => {
    assert.deepEqual(move("swap", [25, 40], [25, 45], 1, 29, scale(5)), { values: [25, 30], index: 1 });
  });

  it("swaps backward once reaching the neighbour value with minimum steps", () => {
    assert.deepEqual(move("swap", [25, 40], [25, 45], 1, 25, scale(5)), { values: [25, 30], index: 0 });
  });

  it("does not move the clamped neighbour when swapping across with minimum steps", () => {
    assert.deepEqual(move("swap", [40, 45], [25, 45], 0, 46, scale(5)), { values: [40, 46], index: 1 });
  });
});

describe("getSliderValue", () => {
  it("clamps a single value to the min/max range", () => {
    assert.deepEqual(placeAt([50], 0, 150, scale()), [100]);
    assert.deepEqual(placeAt([50], 0, -10, scale()), [0]);
    assert.equal(clamp(150, 0, 100), 100);
  });

  it("range neighbours > does not let a thumb cross a neighbour whose value is 0", () => {
    assert.deepEqual(placeAt([-10, 0], 0, 5, { min: -10, max: 10 }), [0, 0]);
    assert.deepEqual(placeAt([0, 10], 1, -5, { min: -10, max: 10 }), [0, 0]);
  });

  it("range neighbours > bounds a thumb between its real neighbours", () => {
    assert.deepEqual(placeAt([20, 40, 80], 1, 50, scale()), [20, 50, 80]);
    assert.deepEqual(placeAt([20, 40, 80], 1, 90, scale()), [20, 80, 80]);
    assert.deepEqual(placeAt([20, 40, 80], 1, 10, scale()), [20, 20, 80]);
  });

  it("range neighbours > leaves the outer edges unbounded by missing neighbours", () => {
    assert.deepEqual(placeAt([-20, 0], 0, -30, { min: -50, max: 50 }), [-30, 0]);
    assert.deepEqual(placeAt([-20, 0], 1, 40, { min: -50, max: 50 }), [-20, 40]);
  });
});

describe("roundValueToStep", () => {
  it("preserves precision from the step origin", () => assert.equal(toStep(0.35, { min: 0.25, max: 1, step: 0.1 }), 0.35));
});
