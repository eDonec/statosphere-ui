import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_AXIS_X_RTL } from "./fixtures/axis-rtl.ts";

describe("Axis - Horizontal RTL", () => {
  test("Translates correctly", () => {
    const carousel = createCarousel(mockTestElements(FIXTURE_AXIS_X_RTL), {
      containScroll: false,
      direction: "rtl"
    });

    assert.equal(carousel.containerNode().style.transform, "translate3d(-100px,0px,0px)");
  });
});
