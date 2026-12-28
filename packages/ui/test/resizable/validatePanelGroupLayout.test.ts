import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { type PanelConstraints, validatePanelGroupLayout as validate } from "../../src/lib/resizable.ts";

const validatePanelGroupLayout = ({ layout, panelConstraints }: { layout: number[]; panelConstraints: PanelConstraints[] }) => validate(layout, panelConstraints);

describe("validatePanelGroupLayout", () => {
  test("should accept requested layout if there are no constraints provided", () => {
    assert.deepEqual(validatePanelGroupLayout({ layout: [10, 60, 30], panelConstraints: [{}, {}, {}] }), [10, 60, 30]);
  });

  test("should normalize layouts that do not total 100%", () => {
    assert.deepEqual(validatePanelGroupLayout({ layout: [10, 20, 20], panelConstraints: [{}, {}, {}] }), [20, 40, 40]);

    assert.deepEqual(validatePanelGroupLayout({ layout: [50, 100, 50], panelConstraints: [{}, {}, {}] }), [25, 50, 25]);
  });

  test("should reject layouts that do not match the number of panels", () => {
    assert.throws(() => validatePanelGroupLayout({ layout: [10, 20, 30], panelConstraints: [{}, {}] }), { message: /^Invalid 2 panel layout/ });

    assert.throws(() => validatePanelGroupLayout({ layout: [50, 50], panelConstraints: [{}, {}, {}] }), { message: /^Invalid 3 panel layout/ });
  });

  describe("minimum size constraints", () => {
    test("should adjust the layout to account for minimum percentage sizes", () => {
      assert.deepEqual(validatePanelGroupLayout({ layout: [25, 75], panelConstraints: [{ minSize: 35 }, {}] }), [35, 65]);
    });

    test("should account for multiple panels with minimum size constraints", () => {
      assert.deepEqual(validatePanelGroupLayout({ layout: [20, 60, 20], panelConstraints: [{ minSize: 25 }, {}, { minSize: 25 }] }), [25, 50, 25]);
    });
  });

  describe("maximum size constraints", () => {
    test("should adjust the layout to account for maximum percentage sizes", () => {
      assert.deepEqual(validatePanelGroupLayout({ layout: [25, 75], panelConstraints: [{}, { maxSize: 65 }] }), [35, 65]);
    });

    test("should account for multiple panels with maximum size constraints", () => {
      assert.deepEqual(validatePanelGroupLayout({ layout: [20, 60, 20], panelConstraints: [{ maxSize: 15 }, { maxSize: 50 }, {}] }), [15, 50, 35]);
    });
  });

  describe("collapsible panels", () => {
    test("should not collapse a panel that's at or above the minimum size", () => {
      assert.deepEqual(validatePanelGroupLayout({ layout: [25, 75], panelConstraints: [{ collapsible: true, minSize: 25 }, {}] }), [25, 75]);
    });

    test("should collapse a panel once it drops below the halfway point between collapsed and minimum percentage sizes", () => {
      assert.deepEqual(validatePanelGroupLayout({ layout: [15, 85], panelConstraints: [{ collapsible: true, collapsedSize: 10, minSize: 20 }, {}] }), [20, 80]);

      assert.deepEqual(validatePanelGroupLayout({ layout: [14, 86], panelConstraints: [{ collapsible: true, collapsedSize: 10, minSize: 20 }, {}] }), [10, 90]);
    });
  });
});
