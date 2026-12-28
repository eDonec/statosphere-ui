import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_CONSTRUCTOR_1, FIXTURE_CONSTRUCTOR_2 } from "./fixtures/constructor.ts";

describe("EmblaCarousel", () => {
  describe("Does NOT TRHOW when initialized and", () => {
    test("All necessary nodes are provided", () => {
      assert.doesNotThrow(() => createCarousel(mockTestElements(FIXTURE_CONSTRUCTOR_1)));
    });

    test("The slide nodes are omitted", () => {
      assert.doesNotThrow(() => createCarousel(mockTestElements(FIXTURE_CONSTRUCTOR_2)));
    });
  });

  describe("Does TRHOW when initialized and", () => {
    test("The root node parameter is omitted", () => {
      assert.throws(() => createCarousel(undefined as any));
    });

    test("The container node is omitted", () => {
      assert.throws(() => createCarousel(
          mockTestElements({
            slideOffsets: [],
            endMargin: {
              property: "marginRight",
              value: 0
            }
          })
        ));
    });
  });
});
