import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_CONTAIN_SCROLL_LTR_1, FIXTURE_CONTAIN_SCROLL_LTR_2, FIXTURE_CONTAIN_SCROLL_LTR_3, FIXTURE_CONTAIN_SCROLL_LTR_4, FIXTURE_CONTAIN_SCROLL_LTR_5, FIXTURE_CONTAIN_SCROLL_LTR_6, FIXTURE_CONTAIN_SCROLL_LTR_7, FIXTURE_CONTAIN_SCROLL_LTR_8 } from "./fixtures/containScroll-ltr.ts";

const FIRST_SNAP_INDEX = 0;

describe("ContainScroll - Horizontal LTR", () => {
  describe('"trimSnaps" is correct for slides WITHOUT MARGINS and ALIGN is:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_1),
      { containScroll: "trimSnaps" }
    );

    test("Start", () => {
      carousel.reInit({ align: "start" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -100, -300, -450, -660];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4, 5, 6, 7, 8, 9]
      ]);
    });

    test("Center", () => {
      carousel.reInit({ align: "center" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -75, -265, -380, -530, -660];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1, 2],
        [3],
        [4],
        [5],
        [6],
        [7, 8, 9]
      ]);
    });

    test("End", () => {
      carousel.reInit({ align: "end" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -130, -280, -530, -660];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1, 2, 3, 4, 5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("Custom", () => {
      carousel.reInit({ align: (viewSize) => viewSize * 0.1 });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -200, -350, -600, -660];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1],
        [2],
        [3],
        [4],
        [5, 6, 7, 8, 9]
      ]);
    });
  });

  describe('"trimSnaps" is correct for slides WITH MARGINS and ALIGN is:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_2),
      { containScroll: "trimSnaps" }
    );

    test("Start", () => {
      carousel.reInit({ align: "start" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -130, -350, -520, -790, -860];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5, 6, 7, 8, 9]
      ]);
    });

    test("Center", () => {
      carousel.reInit({ align: "center" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -145, -355, -490, -660, -855, -860];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1, 2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8, 9]
      ]);
    });

    test("End", () => {
      carousel.reInit({ align: "end" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -40, -260, -430, -700, -860];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1, 2, 3, 4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("Custom", () => {
      carousel.reInit({ align: (viewSize) => viewSize * 0.1 });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -30, -250, -420, -690, -840, -860];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6, 7, 8, 9]
      ]);
    });
  });

  describe('"trimSnaps" is correct for edge cases when:', () => {
    test("Content size is 2 pixels wider than viewport", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_3)
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0, 1]]);
    });

    test("Content size is 3 pixels wider than viewport", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_4)
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -3];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0], [1]]);
    });

    test("Content size is less than viewport", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_5)
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0, 1]]);
    });

    test("Snaps at the START diff less than 1 pixel", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_6)
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -80.5, -167.5, -254.5, -341.5, -428];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0, 1, 2],
        [3],
        [4],
        [5],
        [6],
        [7, 8, 9]
      ]);
    });

    test("Snaps at the END diff less than 1 pixel", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_7)
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -215.5, -430.5, -646];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0, 1], [2], [3], [4, 5]]);
    });

    test("Unexpected 1 pixel snaps are NOT present at the end of the carousel", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_8),
        { align: "start" }
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -400, -800];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0], [1], [2, 3]]);
    });
  });

  describe('"keepSnaps" is correct for slides WITHOUT MARGINS and ALIGN is:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_1),
      { containScroll: "keepSnaps" }
    );

    test("Start", () => {
      carousel.reInit({ align: "start" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [
        0, -100, -300, -450, -660, -660, -660, -660, -660, -660
      ];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("Center", () => {
      carousel.reInit({ align: "center" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [
        0, 0, 0, -75, -265, -380, -530, -660, -660, -660
      ];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("End", () => {
      carousel.reInit({ align: "end" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, 0, 0, 0, 0, 0, -130, -280, -530, -660];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("Custom", () => {
      carousel.reInit({ align: (viewSize) => viewSize * 0.1 });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [
        0, 0, -200, -350, -600, -660, -660, -660, -660, -660
      ];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });
  });

  describe('"keepSnaps" is correct for slides WITH MARGINS and ALIGN is:', () => {
    const carousel = createCarousel(
      mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_2),
      { containScroll: "keepSnaps" }
    );

    test("Start", () => {
      carousel.reInit({ align: "start" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [
        0, -130, -350, -520, -790, -860, -860, -860, -860, -860
      ];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("Center", () => {
      carousel.reInit({ align: "center" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [
        0, 0, 0, -145, -355, -490, -660, -855, -860, -860
      ];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("End", () => {
      carousel.reInit({ align: "end" });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, 0, 0, 0, 0, -40, -260, -430, -700, -860];

      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });

    test("Custom", () => {
      carousel.reInit({ align: (viewSize) => viewSize * 0.1 });

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [
        0, -30, -250, -420, -690, -840, -860, -860, -860, -860
      ];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [
        [0],
        [1],
        [2],
        [3],
        [4],
        [5],
        [6],
        [7],
        [8],
        [9]
      ]);
    });
  });

  describe('"keepSnaps" is correct for edge cases when content size is:', () => {
    test("2 pixels wider than viewport", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_3),
        { containScroll: "keepSnaps" }
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0, 1]]);
    });

    test("3 pixels wider than viewport", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_4),
        { containScroll: "keepSnaps" }
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0, -3];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0], [1]]);
    });

    test("Less than viewport", () => {
      const carousel = createCarousel(
        mockTestElements(FIXTURE_CONTAIN_SCROLL_LTR_5),
        { containScroll: "keepSnaps" }
      );

      const engine = carousel.internalEngine();
      const expectedScrollSnaps = [0];
      assert.deepEqual(engine.scrollSnaps, expectedScrollSnaps);
      assert.equal(engine.location.get(), expectedScrollSnaps[FIRST_SNAP_INDEX]);

      assert.deepEqual(engine.slideRegistry, [[0, 1]]);
    });
  });
});
