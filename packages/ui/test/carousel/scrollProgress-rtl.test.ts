import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_SCROLL_PROGRESS_RTL_1, FIXTURE_SCROLL_PROGRESS_RTL_2 } from "./fixtures/scrollProgress-rtl.ts";

describe("ScrollProgress - Horizontal RTL", () => {
  describe("Is correct for each snap point when:", () => {
    test("Slides are WITHOUT MARGINS", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_SCROLL_PROGRESS_RTL_1),
        { direction: "rtl" }
      );

      assert.equal(carousel.scrollProgress(), -0);

      carousel.reInit({ startIndex: 1 });
      assert.equal(carousel.scrollProgress(), 0.4166666666666667);

      carousel.reInit({ startIndex: 2 });
      assert.equal(carousel.scrollProgress(), 0.6666666666666666);

      carousel.reInit({ startIndex: 3 });
      assert.equal(carousel.scrollProgress(), 0.9583333333333334);

      carousel.reInit({ startIndex: 4 });
      assert.equal(carousel.scrollProgress(), 1);
    });

    test("Slides are WITH MARGINS", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_SCROLL_PROGRESS_RTL_2),
        { direction: "rtl" }
      );

      assert.equal(carousel.scrollProgress(), -0);

      carousel.reInit({ startIndex: 1 });
      assert.equal(carousel.scrollProgress(), 0.4076923076923077);

      carousel.reInit({ startIndex: 2 });
      assert.equal(carousel.scrollProgress(), 0.6538461538461539);

      carousel.reInit({ startIndex: 3 });
      assert.equal(carousel.scrollProgress(), 0.9384615384615385);

      carousel.reInit({ startIndex: 4 });
      assert.equal(carousel.scrollProgress(), 1);
    });
  });
});
