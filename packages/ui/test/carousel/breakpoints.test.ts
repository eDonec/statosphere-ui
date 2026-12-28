import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements, resetMatchingMediaQuery, setMatchingMediaQuery } from "./dom.ts";
import { FIXTURE_BREAKPOINTS } from "./fixtures/breakpoints.ts";

const MEDIA_QUERY_EXTRA_LARGE = "(min-width: 1200px)";
const MEDIA_QUERY_EXTRA_SMALL = "(min-width: 576px)";

describe("Breakpoints", () => {
  const carousel = createCarousel(mockTestElements(FIXTURE_BREAKPOINTS), {
    align: "start",
    breakpoints: {
      [MEDIA_QUERY_EXTRA_LARGE]: {
        align: "center",
        startIndex: 1
      },
      [MEDIA_QUERY_EXTRA_SMALL]: {
        align: "end"
      }
    }
  });

  beforeEach(() => {
    resetMatchingMediaQuery();
  });

  test("Applies options at the root level when no media query match", () => {
    carousel.reInit();

    const engine = carousel.internalEngine();
    const expectedScrollSnaps = [0, -800, -1200];

    assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
  });

  test("Applies options for a matching media query", () => {
    setMatchingMediaQuery(MEDIA_QUERY_EXTRA_LARGE);
    carousel.reInit();

    const engine = carousel.internalEngine();
    const expectedScrollSnaps = [0, -500, -800, -1150, -1200];

    assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
  });

  test("Applies options for the last matching query if multiple queries match and options are in conflict", () => {
    setMatchingMediaQuery([MEDIA_QUERY_EXTRA_LARGE, MEDIA_QUERY_EXTRA_SMALL]);
    carousel.reInit();

    const engine = carousel.internalEngine();
    const expectedScrollSnaps = [0, -200, -400, -900, -1200];

    assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
  });

  test("Merges options when multiple queries match and options are not in conflict", () => {
    setMatchingMediaQuery([MEDIA_QUERY_EXTRA_LARGE, MEDIA_QUERY_EXTRA_SMALL]);
    carousel.reInit();

    const engine = carousel.internalEngine();
    const expectedScrollSnaps = [0, -200, -400, -900, -1200];

    assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
    assert.equal(engine.location.get(), expectedScrollSnaps[engine.options.startIndex]);
  });
});
