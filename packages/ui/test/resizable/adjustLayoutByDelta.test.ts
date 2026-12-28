import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { adjustLayoutByDelta as adjust, type PanelConstraints } from "../../src/lib/resizable.ts";

interface Drag {
  delta: number;
  initialLayout: number[];
  panelConstraints: PanelConstraints[];
  pivotIndices?: [number, number];
  prevLayout: number[];
  trigger?: Parameters<typeof adjust>[5];
}

const adjustLayoutByDelta = ({ delta, initialLayout, panelConstraints, pivotIndices = [0, 1], prevLayout, trigger = "imperative-api" }: Drag) =>
  adjust(delta, initialLayout, panelConstraints, pivotIndices, prevLayout, trigger);

describe("adjustLayoutByDelta", () => {
  test("[1++,2]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [50, 50], panelConstraints: [{}, {}], prevLayout: [50, 50] }), [51, 49]);
  });

  test("[1++,2] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [50, 50], panelConstraints: [{}, {}], prevLayout: [50, 50] }), [75, 25]);

    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [50, 50], panelConstraints: [{}, {}], prevLayout: [50, 50] }), [100, 0]);
  });

  test("[1++,2] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [50, 50], panelConstraints: [{ minSize: 20, maxSize: 60 }, { minSize: 10, maxSize: 90 }], prevLayout: [50, 50] }), [60, 40]);
  });

  test("[1++,2] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [50, 50], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 25 }], prevLayout: [50, 50] }), [75, 25]);
  });

  test("[1++,2] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 40, initialLayout: [50, 50], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 25 }], prevLayout: [50, 50] }), [95, 5]);
  });
  test("[1++,2] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 5, initialLayout: [10, 90], panelConstraints: [{ collapsedSize: 10, collapsible: true, minSize: 25 }, {}], prevLayout: [10, 90] }), [10, 90]);
  });
  test("[1++,2] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 5, initialLayout: [10, 90], panelConstraints: [{ collapsedSize: 10, collapsible: true, minSize: 25 }, {}], prevLayout: [10, 90], trigger: "keyboard" }), [25, 75]);
  });
  test("[1++,2] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 5, initialLayout: [75, 25], panelConstraints: [{}, { collapsible: true, minSize: 25 }], prevLayout: [75, 25], trigger: "keyboard" }), [100, 0]);
  });
  test("[1++,2] (9)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [4, 96], panelConstraints: [{ collapsedSize: 4, collapsible: true, defaultSize: 15, maxSize: 15, minSize: 6 }, { minSize: 5 }], prevLayout: [4, 96] }), [4, 96]);
  });
  test("[1++,2] (10)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [4, 96], panelConstraints: [{ collapsedSize: 4, collapsible: true, defaultSize: 15, maxSize: 15, minSize: 6 }, { minSize: 5 }], prevLayout: [4, 96], trigger: "keyboard" }), [6, 94]);
  });
  test("[1++,2] (11)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [4, 96], panelConstraints: [{ collapsedSize: 4, collapsible: true, defaultSize: 15, maxSize: 15, minSize: 6 }, { minSize: 5 }], prevLayout: [4, 96] }), [15, 85]);
  });
  test("[1++,2] (12)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [5, 95], panelConstraints: [{ collapsedSize: 5, collapsible: true, maxSize: 50, minSize: 25 }, { minSize: 50 }], prevLayout: [5, 95] }), [35, 65]);
  });
  test("[1++,2] (13)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [5, 95], panelConstraints: [{ collapsedSize: 5, collapsible: true, maxSize: 50, minSize: 25 }, { minSize: 50 }], prevLayout: [5, 95], trigger: "keyboard" }), [35, 65]);
  });
  test("[1++,2] (14)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [0, 100], panelConstraints: [{ collapsedSize: 0, collapsible: true, maxSize: 50, minSize: 0 }, {}], prevLayout: [0, 100], trigger: "keyboard" }), [30, 70]);
  });

  test("[1--,2]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -1, initialLayout: [50, 50], panelConstraints: [{}, {}], prevLayout: [50, 50] }), [49, 51]);
  });

  test("[1--,2] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -25, initialLayout: [50, 50], panelConstraints: [{}, {}], prevLayout: [50, 50] }), [25, 75]);
  });

  test("[1--,2] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [50, 50], panelConstraints: [{}, {}], prevLayout: [50, 50] }), [0, 100]);
  });

  test("[1--,2] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [50, 50], panelConstraints: [{ minSize: 20, maxSize: 60 }, { minSize: 10, maxSize: 90 }], prevLayout: [50, 50] }), [20, 80]);
  });

  test("[1--,2] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -25, initialLayout: [50, 50], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 25 }, {}], prevLayout: [50, 50] }), [25, 75]);
  });

  test("[1--,2] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -30, initialLayout: [50, 50], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 25 }, {}], prevLayout: [50, 50] }), [25, 75]);

    assert.deepEqual(adjustLayoutByDelta({ delta: -36, initialLayout: [50, 50], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 25 }, {}], prevLayout: [50, 50] }), [5, 95]);
  });

  test("[1--,2] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -30, initialLayout: [50, 50], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 25 }, { maxSize: 80 }], prevLayout: [50, 50] }), [25, 75]);
  });
  test("[1--,2] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -5, initialLayout: [90, 10], panelConstraints: [{}, { collapsedSize: 10, collapsible: true, minSize: 25 }], prevLayout: [90, 10], trigger: "keyboard" }), [75, 25]);
  });
  test("[1++,2] (15)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -5, initialLayout: [25, 75], panelConstraints: [{ collapsedSize: 10, collapsible: true, minSize: 25 }, {}], prevLayout: [25, 75], trigger: "keyboard" }), [10, 90]);
  });

  test("[1++,2,3]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], prevLayout: [25, 50, 25] }), [26, 49, 25]);
  });

  test("[1++,2,3] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], prevLayout: [25, 50, 25] }), [50, 25, 25]);
  });

  test("[1++,2,3] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], prevLayout: [25, 50, 25] }), [75, 0, 25]);
  });

  test("[1++,2,3] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 75, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], prevLayout: [25, 50, 25] }), [100, 0, 0]);
  });

  test("[1++,2,3] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [25, 50, 25], panelConstraints: [{ maxSize: 35 }, { minSize: 25 }, {}], prevLayout: [25, 50, 25] }), [35, 40, 25]);
  });

  test("[1++,2,3] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [25, 50, 25], panelConstraints: [{ maxSize: 35 }, { minSize: 25 }, {}], prevLayout: [25, 50, 25] }), [35, 40, 25]);
  });

  test("[1++,2,3] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 5, initialLayout: [25, 40, 35], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 25 }, { minSize: 25 }], prevLayout: [25, 40, 35] }), [30, 35, 35]);
  });

  test("[1++,2,3] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 26, initialLayout: [25, 40, 35], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 25 }, { minSize: 25 }], prevLayout: [25, 40, 35] }), [60, 5, 35]);
  });

  test("[1++,2,3] (9)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 80, initialLayout: [25, 40, 35], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 25 }, { minSize: 25 }], prevLayout: [25, 40, 35] }), [70, 5, 25]);
  });

  test("[1--,2,3]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -1, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], prevLayout: [25, 50, 25] }), [24, 51, 25]);
  });

  test("[1--,2,3] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -25, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], prevLayout: [25, 50, 25] }), [0, 75, 25]);
  });

  test("[1--,2,3] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -1, initialLayout: [25, 50, 25], panelConstraints: [{ minSize: 20 }, {}, {}], prevLayout: [25, 50, 25] }), [24, 51, 25]);
  });

  test("[1--,2,3] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 50, 25], panelConstraints: [{ minSize: 20 }, {}, {}], prevLayout: [25, 50, 25] }), [20, 55, 25]);
  });

  test("[1--,2,3] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -5, initialLayout: [25, 50, 25], panelConstraints: [{ }, { maxSize: 70 }, { maxSize: 20 }], prevLayout: [25, 50, 25] }), [20, 55, 25]);
  });

  test("[1--,2,3] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -20, initialLayout: [25, 50, 25], panelConstraints: [{ }, { maxSize: 70 }, { maxSize: 20 }], prevLayout: [25, 50, 25] }), [10, 65, 25]);
  });

  test("[1--,2,3] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 50, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 15 }, {}, {}], prevLayout: [25, 50, 25] }), [15, 60, 25]);
  });

  test("[1--,2,3] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -20, initialLayout: [25, 50, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 15 }, {}, {}], prevLayout: [25, 50, 25] }), [5, 70, 25]);
  });

  test("[1--,2,3] (9)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -20, initialLayout: [45, 50, 5], panelConstraints: [{}, { maxSize: 50 }, { collapsedSize: 5, collapsible: true, minSize: 15 }], prevLayout: [45, 50, 5] }), [25, 50, 25]);
  });

  test("[1,2++,3]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -1, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 49, 26]);
  });

  test("[1,2++,3] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -25, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 25, 50]);
  });

  test("[1,2++,3] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 0, 75]);
  });

  test("[1,2++,3] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -75, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [0, 0, 100]);
  });

  test("[1,2++,3] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 5, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, { minSize: 15 }], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 55, 20]);
  });

  test("[1,2++,3] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 20, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, { minSize: 15 }], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 60, 15]);
  });

  test("[1,2++,3] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 5, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, { collapsible: true, minSize: 20 }], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 55, 20]);
  });

  test("[1,2++,3] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 10, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, { collapsible: true, minSize: 20 }], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 55, 20]);

    assert.deepEqual(adjustLayoutByDelta({ delta: 16, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, { collapsible: true, minSize: 20 }], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 75, 0]);
  });

  test("[1,2--,3]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 51, 24]);
  });

  test("[1,2--,3] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 75, 0]);
  });

  test("[1,2--,3] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -20, initialLayout: [25, 50, 25], panelConstraints: [{}, { minSize: 40 }, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [15, 40, 45]);
  });

  test("[1,2--,3] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 50, 25], panelConstraints: [{}, {}, { maxSize: 30 }], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 45, 30]);
  });

  test("[1,2--,3] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -35, initialLayout: [25, 50, 25], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 20 }, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [20, 20, 60]);

    assert.deepEqual(adjustLayoutByDelta({ delta: -40, initialLayout: [25, 50, 25], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 20 }, {}], pivotIndices: [1, 2], prevLayout: [25, 50, 25] }), [25, 5, 70]);
  });

  test("[1,2--,3] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 0, 75], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 0, 75] }), [20, 0, 80]);

    assert.deepEqual(adjustLayoutByDelta({ delta: -20, initialLayout: [25, 0, 75], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 0, 75] }), [5, 0, 95]);
  });
  test("[1,2--,3] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -100, initialLayout: [100 / 3, 100 / 3, 100 / 3], panelConstraints: [{}, {}, {}], pivotIndices: [1, 2], prevLayout: [100 / 3, 100 / 3, 100 / 3], trigger: "mouse-or-touch" }), [0, 0, 100]);
  });

  test("[1++,2,3,4]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [26, 24, 25, 25]);
  });

  test("[1++,2,3,4] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [50, 0, 25, 25]);
  });

  test("[1++,2,3,4] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [75, 0, 0, 25]);
  });

  test("[1++,2,3,4] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 75, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [100, 0, 0, 0]);
  });

  test("[1++,2,3,4] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 25, initialLayout: [25, 25, 25, 25], panelConstraints: [{ maxSize: 35 }, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [35, 15, 25, 25]);
  });

  test("[1++,2,3,4] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 100, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { minSize: 10 }, { minSize: 10 }, { minSize: 10 }], prevLayout: [25, 25, 25, 25] }), [70, 10, 10, 10]);
  });

  test("[1++,2,3,4] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 10, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }], prevLayout: [25, 25, 25, 25] }), [35, 20, 20, 25]);

    assert.deepEqual(adjustLayoutByDelta({ delta: 15, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }], prevLayout: [25, 25, 25, 25] }), [45, 5, 25, 25]);
  });

  test("[1++,2,3,4] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 40, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }], prevLayout: [25, 25, 25, 25] }), [65, 5, 5, 25]);
  });

  test("[1++,2,3,4] (9)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 100, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }], prevLayout: [25, 25, 25, 25] }), [85, 5, 5, 5]);
  });

  test("[1--,2,3,4]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -1, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [24, 26, 25, 25]);
  });

  test("[1--,2,3,4] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -25, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [0, 50, 25, 25]);
  });

  test("[1--,2,3,4] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 25, 25, 25], panelConstraints: [{ minSize: 20 }, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [20, 30, 25, 25]);
  });

  test("[1--,2,3,4] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -25, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { maxSize: 35 }, {}, {}], prevLayout: [25, 25, 25, 25] }), [0, 35, 40, 25]);
  });

  test("[1--,2,3,4] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [20, 30, 25, 25]);

    assert.deepEqual(adjustLayoutByDelta({ delta: -15, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, {}, {}, {}], prevLayout: [25, 25, 25, 25] }), [5, 45, 25, 25]);
  });

  test("[1--,2,3,4] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, { maxSize: 35 }, {}, {}], prevLayout: [25, 25, 25, 25] }), [20, 30, 25, 25]);

    assert.deepEqual(adjustLayoutByDelta({ delta: -15, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, { maxSize: 35 }, {}, {}], prevLayout: [25, 25, 25, 25] }), [5, 35, 35, 25]);
  });

  test("[1--,2,3,4] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, { maxSize: 30 }, {}, {}], prevLayout: [25, 25, 25, 25] }), [20, 30, 25, 25]);
  });

  test("[1--,2,3,4] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, { maxSize: 30 }, { maxSize: 35 }, {}], prevLayout: [25, 25, 25, 25] }), [20, 30, 25, 25]);
  });
  test("[1--,2,3,4] (9)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, { maxSize: 35 }, { maxSize: 35 }, { maxSize: 35 }], prevLayout: [25, 25, 25, 25] }), [20, 30, 25, 25]);
    assert.deepEqual(adjustLayoutByDelta({ delta: -20, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, { maxSize: 35 }, { maxSize: 35 }, { maxSize: 35 }], prevLayout: [25, 25, 25, 25] }), [5, 35, 35, 25]);
  });

  test("[1,2++,3,4]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 10, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 35, 15, 25]);
  });

  test("[1,2++,3,4] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 55, 0, 20]);
  });

  test("[1,2++,3,4] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 75, 0, 0]);
  });

  test("[1,2++,3,4] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { maxSize: 35 }, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [65, 35, 0, 0]);
  });

  test("[1,2++,3,4] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, { minSize: 20 }, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 55, 20, 0]);
  });

  test("[1,2++,3,4] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 10, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, { collapsedSize: 5, collapsible: true, minSize: 10 }], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 35, 15, 25]);
  });

  test("[1,2++,3,4] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, { collapsedSize: 5, collapsible: true, minSize: 10 }, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 55, 5, 15]);
  });

  test("[1,2++,3,4] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, { collapsedSize: 5, collapsible: true, minSize: 10 }, { minSize: 10 }], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 60, 5, 10]);
  });

  test("[1,2--,3,4]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -25, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 0, 50, 25]);
  });

  test("[1,2--,3,4] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [0, 0, 75, 25]);
  });

  test("[1,2--,3,4] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { minSize: 20 }, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [0, 20, 55, 25]);
  });

  test("[1,2--,3,4] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{ minSize: 20 }, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [20, 0, 55, 25]);
  });

  test("[1,2--,3,4] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{ minSize: 20 }, { minSize: 20 }, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [20, 20, 35, 25]);
  });

  test("[1,2--,3,4] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -5, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [25, 20, 30, 25]);
  });

  test("[1,2--,3,4] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, {}, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [5, 0, 70, 25]);
  });

  test("[1,2--,3,4] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { collapsedSize: 5, collapsible: true, minSize: 20 }, {}, {}], pivotIndices: [1, 2], prevLayout: [25, 25, 25, 25] }), [0, 5, 70, 25]);
  });

  test("[1,2,3++,4]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 10, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 25, 35, 15]);
  });

  test("[1,2,3++,4] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 25, 50, 0]);
  });

  test("[1,2,3++,4] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, { maxSize: 40 }, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 35, 40, 0]);
  });

  test("[1,2,3++,4] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 30, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, { minSize: 10 }], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 25, 40, 10]);
  });

  test("[1,2,3++,4] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 5, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, { collapsedSize: 5, collapsible: true, minSize: 20 }], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 25, 30, 20]);
  });

  test("[1,2,3++,4] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, { collapsedSize: 5, collapsible: true, minSize: 20 }], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 25, 45, 5]);
  });

  test("[1,2,3--,4]", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -10, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 25, 15, 35]);
  });

  test("[1,2,3--,4] (2)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -40, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 10, 0, 65]);
  });

  test("[1,2,3--,4] (3)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -100, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [0, 0, 0, 100]);
  });

  test("[1,2,3--,4] (4)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{ minSize: 10 }, { minSize: 10 }, { minSize: 10 }, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [10, 10, 10, 70]);
  });

  test("[1,2,3--,4] (5)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, {}, {}, { maxSize: 40 }], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [25, 25, 10, 40]);
  });

  test("[1,2,3--,4] (6)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -50, initialLayout: [25, 25, 25, 25], panelConstraints: [{}, { minSize: 5 }, {}, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [20, 5, 0, 75]);
  });

  test("[1,2,3--,4] (7)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -100, initialLayout: [25, 25, 25, 25], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [5, 5, 5, 85]);
  });

  test("[1,2,3--,4] (8)", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -100, initialLayout: [25, 25, 25, 25], panelConstraints: [{ minSize: 20 }, { collapsedSize: 5, collapsible: true, minSize: 20 }, { minSize: 20 }, {}], pivotIndices: [2, 3], prevLayout: [25, 25, 25, 25] }), [20, 5, 20, 55]);
  });

  describe("invalid layouts", () => {
    test("should ignore changes that violate max or min size constraints", () => {
      assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [50, 50], panelConstraints: [{ maxSize: 50 }, {}], prevLayout: [50, 50] }), [50, 50]);

      assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [50, 50], panelConstraints: [{}, { minSize: 50 }], prevLayout: [50, 50] }), [50, 50]);
    });
  });
  test("should fallback to the previous layout if an intermediate layout is invalid", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: 1, initialLayout: [5, 15, 40, 40], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 15, maxSize: 20 }, { minSize: 15, maxSize: 30 }, { minSize: 30 }, { minSize: 20, maxSize: 40 }], prevLayout: [5, 30, 30, 36] }), [5, 30, 30, 36]);
  });
  test("should (re)collapse an already-collapsed panel that's been expanded and (re)collapsed as part of a single drag", () => {
    assert.deepEqual(adjustLayoutByDelta({ delta: -3, initialLayout: [5, 15, 40, 40], panelConstraints: [{ collapsedSize: 5, collapsible: true, minSize: 15, maxSize: 20 }, { minSize: 15, maxSize: 30 }, { minSize: 30 }, { minSize: 20, maxSize: 40 }], prevLayout: [15, 15, 30, 36] }), [5, 15, 40, 40]);
  });
});
