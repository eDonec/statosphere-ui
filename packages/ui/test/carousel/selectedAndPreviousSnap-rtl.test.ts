import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_SELECTED_PREVIOUS_SNAP_RTL } from "./fixtures/selectedAndPreviousSnap-rtl.ts";

describe("SelectedScrollSnap & PreviousScrollSnap - Horizontal RTL", () => {
  describe("Is correct when LOOP:FALSE when:", () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_SELECTED_PREVIOUS_SNAP_RTL),
      { direction: "rtl" }
    );
    const lastIndex = FIXTURE_SELECTED_PREVIOUS_SNAP_RTL.slideOffsets.length - 1;
    const firstIndex = 0;

    beforeEach(() => {
      carousel.reInit({ startIndex: firstIndex });
    });

    test("startIndex is NOT set", () => {
      assert.equal(carousel.selectedScrollSnap(), firstIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("startIndex is set", () => {
      carousel.reInit({ startIndex: 2 });

      assert.equal(carousel.selectedScrollSnap(), 2);
      assert.equal(carousel.previousScrollSnap(), 2);
    });

    test("User tries to scrollNext() past the last slide", () => {
      carousel.reInit({ startIndex: lastIndex });
      carousel.scrollNext();

      assert.equal(carousel.selectedScrollSnap(), lastIndex);
      assert.equal(carousel.previousScrollSnap(), lastIndex);
    });

    test("User tries to scrollPrev before the first slide", () => {
      carousel.scrollPrev();

      assert.equal(carousel.selectedScrollSnap(), firstIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("User tries to scrollTo() an index more than last index", () => {
      carousel.scrollTo(lastIndex + 1);

      assert.equal(carousel.selectedScrollSnap(), lastIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("User tries to scrollTo() an index less than first index", () => {
      carousel.scrollTo(firstIndex - 1);

      assert.equal(carousel.selectedScrollSnap(), firstIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("Stepping forward one snap at a time from the beginning", (_, done) => {
      let i = firstIndex;

      while (i !== lastIndex) {
        carousel.scrollNext();
        assert.equal(carousel.previousScrollSnap(), i);
        i += 1;
        assert.equal(carousel.selectedScrollSnap(), i);
      }
      done();
    });

    test("Stepping backward one snap at a time from the end", (_, done) => {
      carousel.reInit({ startIndex: lastIndex });
      let i = lastIndex;

      while (i !== firstIndex) {
        carousel.scrollPrev();
        assert.equal(carousel.previousScrollSnap(), i);
        i -= 1;
        assert.equal(carousel.selectedScrollSnap(), i);
      }
      done();
    });
  });

  describe("Is correct when LOOP:TRUE when:", () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_SELECTED_PREVIOUS_SNAP_RTL),
      {
        direction: "rtl",
        loop: true
      }
    );
    const lastIndex = FIXTURE_SELECTED_PREVIOUS_SNAP_RTL.slideOffsets.length - 1;
    const firstIndex = 0;

    beforeEach(() => {
      carousel.reInit({ startIndex: firstIndex });
    });

    test("startIndex is NOT set", () => {
      assert.equal(carousel.selectedScrollSnap(), firstIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("startIndex is set", () => {
      carousel.reInit({ startIndex: 2 });

      assert.equal(carousel.selectedScrollSnap(), 2);
      assert.equal(carousel.previousScrollSnap(), 2);
    });

    test("User tries to scrollNext() past the last slide", () => {
      carousel.reInit({ startIndex: lastIndex });
      carousel.scrollNext();

      assert.equal(carousel.selectedScrollSnap(), firstIndex);
      assert.equal(carousel.previousScrollSnap(), lastIndex);
    });

    test("User tries to scrollPrev before the first slide", () => {
      carousel.scrollPrev();

      assert.equal(carousel.selectedScrollSnap(), lastIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("User tries to scrollTo() an index more than last index", () => {
      carousel.scrollTo(lastIndex + 1);

      assert.equal(carousel.selectedScrollSnap(), firstIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("User tries to scrollTo() an index less than first index", () => {
      carousel.scrollTo(firstIndex - 1);

      assert.equal(carousel.selectedScrollSnap(), lastIndex);
      assert.equal(carousel.previousScrollSnap(), firstIndex);
    });

    test("Stepping forward one snap at a time from the beginning", (_, done) => {
      let i = firstIndex;

      while (i !== lastIndex) {
        carousel.scrollNext();
        assert.equal(carousel.previousScrollSnap(), i);
        i += 1;
        assert.equal(carousel.selectedScrollSnap(), i);
      }
      done();
    });

    test("Stepping backward one snap at a time from the end", (_, done) => {
      carousel.reInit({ startIndex: lastIndex });
      let i = lastIndex;

      while (i !== firstIndex) {
        carousel.scrollPrev();
        assert.equal(carousel.previousScrollSnap(), i);
        i -= 1;
        assert.equal(carousel.selectedScrollSnap(), i);
      }
      done();
    });
  });
});
