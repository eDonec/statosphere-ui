import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { calculateAvailableGroupSize, calculateHitRegions, findMatchingHitRegions, getCursorStyle, sortByElementOffset } from "../../src/lib/resizable.ts";
import { FakeElement, FakeRect } from "./dom.ts";
import { describeRegions, mockGroup, mountGroup } from "./group.ts";

const rect = (x: number, y: number, width: number, height: number) => new FakeRect(x, y, width, height);

describe("calculateAvailableGroupSize", () => {
  test("panel widths", () => {
    const group = mockGroup(rect(0, 0, 100, 50));
    group.addPanel(rect(0, 0, 25, 50));
    group.addPanel(rect(0, 0, 75, 50));
    assert.equal(calculateAvailableGroupSize(group), 100);
  });

  test("panel widths, excluding separators", () => {
    const group = mockGroup(rect(0, 0, 100, 50));
    group.addHTMLElement(rect(0, 0, 10, 50));
    group.addPanel(rect(0, 0, 20, 50));
    group.addPanel(rect(0, 0, 30, 50));
    group.addHTMLElement(rect(0, 0, 10, 50));
    assert.equal(calculateAvailableGroupSize(group), 50);
  });

  test("panel widths, excluding other DOM elements", () => {
    const group = mockGroup(rect(0, 0, 100, 50));
    group.addPanel(rect(0, 0, 49, 50));
    group.addSeparator(rect(0, 0, 2, 50));
    group.addPanel(rect(0, 0, 49, 50));
    assert.equal(calculateAvailableGroupSize(group), 98);
  });

  test("panel widths, excluding flex padding, gap, or margins", () => {
    const group = mockGroup(rect(0, 0, 100, 50));
    group.addPanel(rect(0, 0, 45, 50));
    group.addPanel(rect(0, 0, 45, 50));
    assert.equal(calculateAvailableGroupSize(group), 90);
  });
});

describe("calculateHitRegions", () => {
  test("empty panels", () => {
    assert.deepEqual(describeRegions(calculateHitRegions(mockGroup(rect(0, 0, 10, 50)))), []);
  });

  test("one panel", () => {
    const group = mockGroup(rect(0, 0, 10, 50));
    group.addPanel(rect(0, 0, 10, 50));
    assert.deepEqual(describeRegions(calculateHitRegions(group)), []);
  });

  test("two panels", () => {
    const group = mockGroup(rect(0, 0, 20, 50));
    group.addPanel(rect(0, 0, 10, 50), "left");
    group.addPanel(rect(10, 0, 10, 50), "right");
    assert.deepEqual(describeRegions(calculateHitRegions(group)), [{ panels: ["group-1-left", "group-1-right"], rect: "10,0 0 x 50" }]);
  });

  test("three panels", () => {
    const group = mockGroup(rect(0, 0, 30, 50));
    group.addPanel(rect(0, 0, 10, 50), "left");
    group.addPanel(rect(10, 0, 10, 50), "center");
    group.addPanel(rect(20, 0, 10, 50), "right");
    assert.deepEqual(describeRegions(calculateHitRegions(group)), [
      { panels: ["group-1-left", "group-1-center"], rect: "10,0 0 x 50" },
      { panels: ["group-1-center", "group-1-right"], rect: "20,0 0 x 50" },
    ]);
  });

  test("panels and explicit separators", () => {
    const group = mockGroup(rect(0, 0, 50, 50));
    group.addPanel(rect(0, 0, 10, 50), "left");
    group.addSeparator(rect(10, 0, 10, 50), "left");
    group.addPanel(rect(20, 0, 10, 50), "center");
    group.addSeparator(rect(30, 0, 10, 50), "right");
    group.addPanel(rect(40, 0, 10, 50), "right");
    assert.deepEqual(describeRegions(calculateHitRegions(group)), [
      { panels: ["group-1-left", "group-1-center"], rect: "10,0 10 x 50", separator: "group-1-left" },
      { panels: ["group-1-center", "group-1-right"], rect: "30,0 10 x 50", separator: "group-1-right" },
    ]);
  });

  test("panels and some explicit separators", () => {
    const group = mockGroup(rect(0, 0, 60, 50));
    group.addPanel(rect(0, 0, 20, 50), "a");
    group.addPanel(rect(20, 0, 20, 50), "b");
    group.addSeparator(rect(40, 0, 5, 50), "separator");
    group.addPanel(rect(40, 0, 40, 50), "c");
    assert.deepEqual(describeRegions(calculateHitRegions(group)), [
      { panels: ["group-1-a", "group-1-b"], rect: "20,0 0 x 50" },
      { panels: ["group-1-b", "group-1-c"], rect: "40,0 0 x 50", separator: "group-1-separator" },
    ]);
  });

  test("mixed panels and non-panel children", () => {
    const group = mockGroup(rect(0, 0, 70, 50));
    group.addHTMLElement(rect(0, 0, 10, 50));
    group.addPanel(rect(10, 0, 10, 50), "a");
    group.addPanel(rect(20, 0, 10, 50), "b");
    group.addHTMLElement(rect(30, 0, 10, 50));
    group.addPanel(rect(40, 0, 10, 50), "c");
    group.addPanel(rect(50, 0, 10, 50), "d");
    group.addHTMLElement(rect(60, 0, 10, 50));
    assert.deepEqual(describeRegions(calculateHitRegions(group)), [
      { panels: ["group-1-a", "group-1-b"], rect: "20,0 0 x 50" },
      { panels: ["group-1-c", "group-1-d"], rect: "50,0 0 x 50" },
    ]);
  });

  test("CSS styles (e.g. padding and flex gap)", () => {
    const group = mockGroup(rect(0, 0, 50, 50));
    group.addPanel(rect(5, 5, 10, 40), "left");
    group.addPanel(rect(20, 5, 10, 40), "center");
    group.addPanel(rect(35, 5, 10, 40), "right");
    assert.deepEqual(describeRegions(calculateHitRegions(group)), [
      { panels: ["group-1-left", "group-1-center"], rect: "15,5 5 x 40" },
      { panels: ["group-1-center", "group-1-right"], rect: "30,5 5 x 40" },
    ]);
  });

  test("out of order children (e.g. dynamic rendering)", () => {
    const group = mockGroup(rect(0, 0, 30, 50));
    group.addPanel(rect(0, 0, 10, 50), "left");
    group.addPanel(rect(20, 0, 10, 50), "right");
    group.addPanel(rect(10, 0, 10, 50), "center");
    mountGroup(group);
    const regions = findMatchingHitRegions({ clientX: 10, clientY: 0 }).concat(findMatchingHitRegions({ clientX: 20, clientY: 0 }));
    assert.deepEqual(describeRegions(regions), [
      { panels: ["group-1-left", "group-1-center"], rect: "10,0 0 x 50" },
      { panels: ["group-1-center", "group-1-right"], rect: "20,0 0 x 50" },
    ]);
  });

  test("should sort elements and separators by offset", () => {
    const group = mockGroup(rect(0, 0, 50, 50));
    group.addPanel(rect(40, 0, 10, 50), "d");
    group.addPanel(rect(15, 0, 10, 50), "b");
    group.addPanel(rect(0, 0, 10, 50), "a");
    group.addPanel(rect(25, 0, 10, 50), "c");
    group.addSeparator(rect(35, 0, 5, 50), "right");
    group.addSeparator(rect(10, 0, 5, 50), "left");
    mountGroup(group);
    const regions = [10, 25, 35].flatMap((clientX) => findMatchingHitRegions({ clientX, clientY: 0 }));
    assert.deepEqual(describeRegions(regions), [
      { panels: ["group-1-a", "group-1-b"], rect: "10,0 5 x 50", separator: "group-1-left" },
      { panels: ["group-1-b", "group-1-c"], rect: "25,0 0 x 50" },
      { panels: ["group-1-c", "group-1-d"], rect: "35,0 5 x 50", separator: "group-1-right" },
    ]);
  });
});

describe("findMatchingHitRegions", () => {
  const twoPanels = () => {
    const group = mockGroup(rect(0, 0, 20, 50));
    group.addPanel(rect(0, 0, 10, 50), "left");
    group.addPanel(rect(10, 0, 10, 50), "right");
    return group;
  };

  test("empty groups", () => {
    mountGroup(mockGroup(rect(0, 0, 10, 50)));
    assert.deepEqual(findMatchingHitRegions({ clientX: 0, clientY: 0 }), []);
  });

  test("group", () => {
    mountGroup(twoPanels());
    assert.deepEqual(describeRegions(findMatchingHitRegions({ clientX: 10, clientY: 0 })), [{ panels: ["group-1-left", "group-1-right"], rect: "10,0 0 x 50" }]);
  });

  test("nested groups", () => {
    mountGroup(twoPanels());
    const inner = mockGroup(rect(0, 0, 10, 50), "vertical");
    inner.addPanel(rect(0, 0, 10, 25), "top");
    inner.addPanel(rect(0, 25, 10, 25), "bottom");
    mountGroup(inner);
    assert.deepEqual(describeRegions(findMatchingHitRegions({ clientX: 10, clientY: 25 })), [
      { panels: ["group-1-left", "group-1-right"], rect: "10,0 0 x 50" },
      { panels: ["group-2-top", "group-2-bottom"], rect: "0,25 10 x 0" },
    ]);
  });

  test("should skip disabled groups", () => {
    const group = twoPanels();
    group.element.setAttribute("data-disabled", "");
    mountGroup(group);
    assert.deepEqual(findMatchingHitRegions({ clientX: 10, clientY: 0 }), []);
  });
});

describe("sortByElementOffset", () => {
  const box = ({ x = 0, y = 0, width = 0, height = 0 }) => new FakeElement(rect(x, y, width, height)) as unknown as HTMLElement;
  const sorted = (orientation: "horizontal" | "vertical", boxes: Parameters<typeof box>[0][]) =>
    sortByElementOffset(orientation, boxes.map(box)).map(({ offsetLeft, offsetTop, offsetWidth, offsetHeight }) => `${offsetLeft}, ${offsetTop} (${offsetWidth} x ${offsetHeight})`);

  describe("orientation: horizontal", () => {
    test("should handle empty elements array", () => assert.deepEqual(sorted("horizontal", []), []));

    test("should sort horizontal elements", () => {
      assert.deepEqual(sorted("horizontal", [{ x: 0, y: 0 }, { x: 50, y: 10 }, { x: 25, y: 20 }]), ["0, 0 (0 x 0)", "25, 20 (0 x 0)", "50, 10 (0 x 0)"]);
    });

    test("should prioritize smaller elements if offsets are the same", () => {
      assert.deepEqual(sorted("horizontal", [{ x: 0, width: 50 }, { x: 25, width: 25 }, { x: 25, width: 0 }]), ["0, 0 (50 x 0)", "25, 0 (0 x 0)", "25, 0 (25 x 0)"]);
    });
  });

  describe("orientation: vertical", () => {
    test("should sort vertical elements", () => {
      assert.deepEqual(sorted("vertical", [{ x: 0, y: 0 }, { x: 10, y: 50 }, { x: 20, y: 25 }]), ["0, 0 (0 x 0)", "20, 25 (0 x 0)", "10, 50 (0 x 0)"]);
    });

    test("should prioritize smaller elements if offsets are the same", () => {
      assert.deepEqual(sorted("vertical", [{ height: 50, y: 0 }, { height: 25, y: 25 }, { height: 0, y: 25 }]), ["0, 0 (0 x 50)", "0, 25 (0 x 0)", "0, 25 (0 x 25)"]);
    });
  });
});

describe("getCursorStyle", () => {
  test("state: inactive", () => assert.equal(getCursorStyle("inactive", ["horizontal", "vertical"], 0), null));

  for (const state of ["hover", "active"] as const) {
    describe(`state: ${state}`, () => {
      test("horizontal", () => assert.equal(getCursorStyle(state, ["horizontal"], 0), "ew-resize"));
      test("vertical", () => assert.equal(getCursorStyle(state, ["vertical"], 0), "ns-resize"));
      test("horizontal and vertical", () => assert.equal(getCursorStyle(state, ["horizontal", "vertical"], 0), "move"));
    });
  }

  test("cursor flags should be ignored on hover", () => assert.equal(getCursorStyle("hover", ["horizontal"], 2), "ew-resize"));

  for (const [flags, expected] of [[1, "e-resize"], [5, "se-resize"], [9, "ne-resize"], [2, "w-resize"], [6, "sw-resize"], [10, "nw-resize"], [4, "s-resize"], [8, "n-resize"]] as const) {
    test(`cursor flags: ${flags} -> ${expected}`, () => assert.equal(getCursorStyle("active", ["horizontal", "vertical"], flags), expected));
  }
});
