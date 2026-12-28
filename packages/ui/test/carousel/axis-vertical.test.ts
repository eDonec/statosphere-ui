import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_AXIS_Y } from "./fixtures/axis-vertical.ts";

describe("Axis - Vertical LTR", () => {
  describe("Translates correctly when direction is:", () => {
    test("Vertical", () => {
      const carousel = createCarousel(mockTestElements(FIXTURE_AXIS_Y), {
        containScroll: false,
        axis: "y"
      });

      assert.equal(carousel.containerNode().style.transform, "translate3d(0px,100px,0px)");
    });
  });
});

describe("Axis - Vertical RTL", () => {
  test("Translates correctly", () => {
    const carousel = createCarousel(mockTestElements(FIXTURE_AXIS_Y), {
      containScroll: false,
      direction: "rtl",
      axis: "y"
    });

    assert.equal(carousel.containerNode().style.transform, "translate3d(0px,100px,0px)");
  });
});
