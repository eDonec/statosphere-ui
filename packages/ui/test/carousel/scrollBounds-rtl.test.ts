import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { SCROLL_BOUNDS_RTL_1 } from "./fixtures/scrollBounds-rtl.ts";
import { setLocationOutOfBounds } from "./moves.ts";

describe("ScrollBounds - Horizontal RTL", () => {
  describe("When the carousel is outside its bounds and its location is past the START bounds:", () => {
    test("It does NOT settle", () => {
      const carousel = createCarousel(mockTestElements(SCROLL_BOUNDS_RTL_1), {
        direction: "rtl"
      });
      const engine = carousel.internalEngine();
      const settleCallback = mock.fn();

      carousel.on("settle", settleCallback);

      setLocationOutOfBounds(engine, engine.limit.max + 1);
      engine.animation.render(1);

      assert.equal(settleCallback.mock.callCount(), 0);
    });

    test("Target is set to equal the START bound", () => {
      const carousel = createCarousel(mockTestElements(SCROLL_BOUNDS_RTL_1), {
        direction: "rtl"
      });
      const engine = carousel.internalEngine();

      setLocationOutOfBounds(engine, engine.limit.max + 1);
      engine.animation.update();

      assert.equal(engine.target.get(), engine.limit.max);
    });
  });

  describe("When the carousel is outside its bounds and its location is past the END bounds:", () => {
    test("It does NOT settle", () => {
      const carousel = createCarousel(mockTestElements(SCROLL_BOUNDS_RTL_1), {
        direction: "rtl"
      });
      const engine = carousel.internalEngine();
      const settleCallback = mock.fn();

      carousel.on("settle", settleCallback);

      setLocationOutOfBounds(engine, engine.limit.min - 1);
      engine.animation.render(1);

      assert.equal(settleCallback.mock.callCount(), 0);
    });

    test("Target is set to equal the END bound", () => {
      const carousel = createCarousel(mockTestElements(SCROLL_BOUNDS_RTL_1), {
        direction: "rtl"
      });
      const engine = carousel.internalEngine();

      setLocationOutOfBounds(engine, engine.limit.min - 1);
      engine.animation.update();

      assert.equal(engine.target.get(), engine.limit.min);
    });
  });
});
