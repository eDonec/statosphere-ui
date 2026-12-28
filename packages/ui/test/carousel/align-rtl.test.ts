import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_ALIGN_RTL_1, FIXTURE_ALIGN_RTL_2 } from "./fixtures/align-rtl.ts";

const FIRST_SNAP_INDEX = 0;

describe("Align - Horizontal RTL", () => {
  describe("Is correct for slides WITHOUT MARGINS and ALIGN is:", () => {
    const carousel = createCarousel(mockTestElements(FIXTURE_ALIGN_RTL_1), {
      containScroll: false,
      direction: "rtl"
    });

    test("Start", () => {
      carousel.reInit({ align: "start" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -800, -1200, -1400, -1900];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });

    test("Center", () => {
      carousel.reInit({ align: "center" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [100, -500, -800, -1150, -1550];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });

    test("End", () => {
      carousel.reInit({ align: "end" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [200, -200, -400, -900, -1200];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });

    test("Custom", () => {
      carousel.reInit({ align: (viewSize) => viewSize * 0.1 });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [100, -700, -1100, -1300, -1800];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });
  });

  describe("Is correct for slides WITH MARGINS and ALIGN is:", () => {
    const carousel = createCarousel(mockTestElements(FIXTURE_ALIGN_RTL_2), {
      containScroll: false,
      direction: "rtl"
    });

    test("Start", () => {
      carousel.reInit({ align: "start" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [-10, -830, -1250, -1470, -1990];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });

    test("Center", () => {
      carousel.reInit({ align: "center" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [90, -530, -850, -1220, -1640];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });

    test("End", () => {
      carousel.reInit({ align: "end" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [190, -230, -450, -970, -1290];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });

    test("Custom", () => {
      carousel.reInit({ align: (viewSize) => viewSize * 0.1 });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [90, -730, -1150, -1370, -1890];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);
    });
  });
});
