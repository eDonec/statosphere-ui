import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";
import { createCarousel, defaults } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_SLIDES_TO_SCROLL_RTL_1, FIXTURE_SLIDES_TO_SCROLL_RTL_2, FIXTURE_SLIDES_TO_SCROLL_RTL_3 } from "./fixtures/slidesToScroll-rtl.ts";

const FIRST_SNAP_INDEX = 0;

describe("SlidesToScroll - Horizontal RTL", () => {
  describe('"auto" is correct for slides WITHOUT MARGINS and:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_SLIDES_TO_SCROLL_RTL_1)
    );

    beforeEach(() => {
      carousel.reInit({
        ...defaults,
        slidesToScroll: "auto",
        direction: "rtl"
      });
    });

    test("LOOP:FALSE", () => {
      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -1000, -2000, -3001];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3, 4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:FALSE and CONTAINSCROLL:FALSE", () => {
      carousel.reInit({ containScroll: false });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -1000, -2000, -3000.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3, 4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:TRUE", () => {
      carousel.reInit({ loop: true });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -1000, -2000, -3000.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3, 4, 5],
        [6, 7],
        [8, 9]
      ]);
    });
  });

  describe('"auto" is correct for slides WITH MARGINS and:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_SLIDES_TO_SCROLL_RTL_2)
    );

    beforeEach(() => {
      carousel.reInit({
        ...defaults,
        slidesToScroll: "auto",
        direction: "rtl"
      });
    });

    test("LOOP:FALSE", () => {
      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -1020, -2030, -3041];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3, 4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:FALSE and CONTAINSCROLL:FALSE", () => {
      carousel.reInit({ containScroll: false });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [-10, -1020, -2030, -3030.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3, 4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:TRUE", () => {
      carousel.reInit({ loop: true });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [-10, -1020, -2030, -3030.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3, 4, 5],
        [6, 7],
        [8, 9]
      ]);
    });
  });

  describe('"auto" is correct for edge cases when slide width is greater than viewport and:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_SLIDES_TO_SCROLL_RTL_3)
    );

    beforeEach(() => {
      carousel.reInit({
        ...defaults,
        slidesToScroll: "auto",
        direction: "rtl"
      });
    });

    test("LOOP:FALSE", () => {
      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -624, -1200, -1776, -2352, -2976];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0], [1], [2], [3], [4], [5]]);
    });

    test("LOOP:FALSE and CONTAINSCROLL:FALSE", () => {
      carousel.reInit({ containScroll: false });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [-48, -624, -1200, -1776, -2352, -2928];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0], [1], [2], [3], [4], [5]]);
    });

    test("LOOP:TRUE", () => {
      carousel.reInit({ loop: true });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [-48, -624, -1200, -1776, -2352, -2928];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0], [1], [2], [3], [4], [5]]);
    });
  });

  describe('"Custom number 2" is correct for slides WITHOUT MARGINS and:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_SLIDES_TO_SCROLL_RTL_1)
    );

    beforeEach(() => {
      carousel.reInit({
        ...defaults,
        slidesToScroll: 2,
        direction: "rtl"
      });
    });

    test("LOOP:FALSE", () => {
      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -750, -1250, -2000, -3001];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:FALSE and CONTAINSCROLL:FALSE", () => {
      carousel.reInit({ containScroll: false });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -750, -1250, -2000, -3000.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:TRUE", () => {
      carousel.reInit({ loop: true });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -750, -1250, -2000, -3000.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [8, 9]
      ]);
    });
  });

  describe('"Custom number 2" is correct for slides WITH MARGINS and:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_SLIDES_TO_SCROLL_RTL_2)
    );

    beforeEach(() => {
      carousel.reInit({
        ...defaults,
        slidesToScroll: 2,
        direction: "rtl"
      });
    });

    test("LOOP:FALSE", () => {
      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -765, -1275, -2030, -3041];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:FALSE and CONTAINSCROLL:FALSE", () => {
      carousel.reInit({ containScroll: false });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [-10, -765, -1275, -2030, -3030.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [8, 9]
      ]);
    });

    test("LOOP:TRUE", () => {
      carousel.reInit({ loop: true });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [-10, -765, -1275, -2030, -3030.5];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [8, 9]
      ]);
    });
  });
});
