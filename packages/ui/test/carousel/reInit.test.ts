import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElementDimensions, mockTestElements } from "./dom.ts";
import { FIXTURE_REINIT_1, FIXTURE_REINIT_2 } from "./fixtures/reInit.ts";

const FIRST_SNAP_INDEX = 0;

describe("ReInit", () => {
  test("Picks up changes in element dimensions", () => {
    const carousel = createCarousel(mockTestElements(FIXTURE_REINIT_1));

    const engine = carousel.internalEngine();
    const expectedScrollSnaps = [0, -500, -800, -1150, -1200];
    assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
    assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

    mockTestElementDimensions(FIXTURE_REINIT_2, carousel.rootNode());
    carousel.reInit();

    const newEngine = carousel.internalEngine();
    const newExpectedScrollSnaps = [0, -530, -850, -1220, -1300];
    assert.deepEqual(newEngine.scrollSnaps, newExpectedScrollSnaps);
    assert.equal(newEngine.location.get(), newExpectedScrollSnaps[FIRST_SNAP_INDEX]);
  });

  test("Picks up changes in slide count changes", () => {
    const carousel = createCarousel(mockTestElements(FIXTURE_REINIT_1));

    const engine = carousel.internalEngine();
    const expectedScrollSnaps = [0, -500, -800, -1150, -1200];
    assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
    assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

    const slideOffsets = FIXTURE_REINIT_1.slideOffsets;
    const fixtureAllSlidesButFirst = {
      ...FIXTURE_REINIT_1,
      slideOffsets: slideOffsets.slice(0, slideOffsets.length - 1)
    };
    mockTestElementDimensions(fixtureAllSlidesButFirst, carousel.rootNode());
    carousel.reInit();

    const newEngine = carousel.internalEngine();
    const newExpectedScrollSnaps = [0, -500, -800, -900];
    assert.deepEqual(newEngine.scrollSnaps, newExpectedScrollSnaps);
    assert.equal(newEngine.location.get(), newExpectedScrollSnaps[FIRST_SNAP_INDEX]);
  });
});
