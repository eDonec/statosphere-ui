import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import { groupApi, type Layout, loadLayout, panelApi, saveLayout } from "../../src/lib/resizable.ts";
import { FakeRect } from "./dom.ts";
import { mockGroup, mountGroup, type Sizes } from "./group.ts";

const bounds = () => new FakeRect(0, 0, 1000, 50);

describe("getImperativeGroupMethods", () => {
  const init = (sizes: (Sizes & { defaultSize: number })[]) => {
    const group = mockGroup(bounds(), "horizontal", "A");
    for (const size of sizes) group.addPanel(new FakeRect(0, 0, size.defaultSize, 50), undefined, size);
    const onLayout = mock.fn((_: Layout) => {});
    mountGroup(group, onLayout);
    onLayout.mock.resetCalls();
    return { api: groupApi(group.element), onLayout };
  };

  describe("getLayout", () => {
    test("throws if group not mounted", () => {
      assert.throws(() => groupApi(mockGroup(bounds(), "horizontal", "A").element).getLayout(), { message: "Group A not found" });
    });

    test("returns the current group layout", () => {
      assert.deepEqual(init([{ defaultSize: 200 }, { defaultSize: 500 }, { defaultSize: 300 }]).api.getLayout(), { "A-1": 20, "A-2": 50, "A-3": 30 });
    });
  });

  describe("setLayout", () => {
    test("throws if group not mounted", () => {
      assert.throws(() => groupApi(mockGroup(bounds(), "horizontal", "A").element).setLayout({}), { message: "Group A not found" });
    });

    test("ignores a no-op layout update", () => {
      const { api, onLayout } = init([{ defaultSize: 200 }, { defaultSize: 800 }]);
      api.setLayout({ "A-1": 20, "A-2": 80 });
      assert.equal(onLayout.mock.callCount(), 0);
    });

    test("ignores an invalid layout update", () => {
      const { api, onLayout } = init([{ defaultSize: 200, minSize: 200 }, { defaultSize: 800 }]);
      api.setLayout({ "A-1": 10, "A-2": 90 });
      assert.equal(onLayout.mock.callCount(), 0);
    });

    test("validates and updates the group layout", () => {
      const { api, onLayout } = init([{ defaultSize: 200, minSize: 100 }, { defaultSize: 800 }]);
      assert.deepEqual(api.setLayout({ "A-1": 0, "A-2": 100 }), { "A-1": 10, "A-2": 90 });
      assert.equal(onLayout.mock.callCount(), 1);
      assert.deepEqual(api.getLayout(), { "A-1": 10, "A-2": 90 });
    });

    test("throws for a layout of other panels", () => {
      assert.throws(() => init([{ defaultSize: 200 }, { defaultSize: 800 }]).api.setLayout({ "A-1": 100 }), { message: "Invalid 2 panel layout: A-1 100%" });
    });
  });
});

describe("getImperativePanelMethods", () => {
  for (const name of ["collapse", "expand", "getSize", "isCollapsed", "resize"] as const) {
    test(`method '${name}': throws if group or panel not mounted`, () => {
      const group = mockGroup(new FakeRect(), "horizontal", "A");
      group.addHTMLElement(new FakeRect());
      const stray = group.element.children[0] as HTMLElement;
      stray.setAttribute("id", "B");
      const api = panelApi(stray);
      const run = () => (name === "resize" ? api.resize(1) : api[name]());
      assert.throws(run, { message: "Group A not found" });
      mountGroup(group);
      assert.throws(run, { message: /not found for Panel B/ });
    });
  }

  describe("mounted", () => {
    const percent = (size: number | undefined) => (size === undefined ? undefined : `${size}%`);
    const init = (sizes: { collapsedSize?: number; collapsible?: boolean; defaultSize?: number; maxSize?: number; minSize?: number }[]) => {
      const group = mockGroup(bounds(), "horizontal", "A");
      for (const { collapsedSize = 0, collapsible, defaultSize, maxSize, minSize } of sizes) {
        group.addPanel(new FakeRect(0, 0, defaultSize === undefined ? 1000 / sizes.length : defaultSize * 10, 50), undefined, {
          collapsedSize: percent(collapsedSize),
          collapsible,
          defaultSize: percent(defaultSize),
          maxSize: percent(maxSize),
          minSize: percent(minSize),
        });
      }
      const onLayout = mock.fn((_: number[]) => {});
      mountGroup(group, (layout) => onLayout(Object.values(layout)));
      onLayout.mock.resetCalls();
      return { panels: group.panels.map(panelApi) as [ReturnType<typeof panelApi>, ReturnType<typeof panelApi>], calls: () => onLayout.mock.calls.map((call) => call.arguments[0]) };
    };

    describe("collapse", () => {
      test("does nothing if panel is not collapsible", () => {
        const { panels, calls } = init([{}, {}]);
        panels[0].collapse();
        assert.deepEqual(calls(), []);
      });

      test("does nothing if panel is already collapsed", () => {
        const { panels, calls } = init([{ defaultSize: 0, collapsible: true }, {}]);
        panels[0].collapse();
        assert.deepEqual(calls(), []);
      });

      test("resizes panel to collapsed size", () => {
        const { panels, calls } = init([{ defaultSize: 50, collapsible: true }, {}]);
        panels[0].collapse();
        assert.deepEqual(calls(), [[0, 100]]);
      });
    });

    describe("expand", () => {
      test("does nothing if panel is not collapsible", () => {
        const { panels, calls } = init([{ defaultSize: 0 }, {}]);
        panels[0].expand();
        assert.deepEqual(calls(), []);
      });

      test("does nothing if panel is not collapsed", () => {
        const { panels, calls } = init([{ collapsible: true, defaultSize: 50 }, {}]);
        panels[0].expand();
        assert.deepEqual(calls(), []);
      });

      test("expands panel to the minimum size", () => {
        const { panels, calls } = init([{ collapsible: true, defaultSize: 0, minSize: 25 }, {}]);
        panels[0].expand();
        assert.deepEqual(calls(), [[25, 75]]);
      });

      test("expands panel to the size it had before it collapsed", () => {
        const { panels, calls } = init([{ collapsible: true, defaultSize: 40, minSize: 25 }, {}]);
        panels[0].collapse();
        panels[0].expand();
        assert.deepEqual(calls(), [[0, 100], [40, 60]]);
      });
    });

    describe("getSize", () => {
      test("returns the current panel size", () => {
        const { panels } = init([{ defaultSize: 25 }, { defaultSize: 75 }]);
        assert.deepEqual(panels[0].getSize(), { asPercentage: 25, inPixels: 250 });
        assert.deepEqual(panels[1].getSize(), { asPercentage: 75, inPixels: 750 });
      });
    });

    describe("isCollapsed", () => {
      test("returns true if collapsible and collapsed", () => assert.equal(init([{ collapsible: true, collapsedSize: 10, defaultSize: 10 }, {}]).panels[0].isCollapsed(), true));
      test("returns false if collapsible and expanded", () => assert.equal(init([{ collapsible: true, collapsedSize: 10, defaultSize: 25 }, {}]).panels[0].isCollapsed(), false));
      test("returns false if not collapsible", () => assert.equal(init([{ defaultSize: 0 }, {}]).panels[0].isCollapsed(), false));
    });

    describe("resize", () => {
      test("ignores a no-op size update", () => {
        const { panels, calls } = init([{ defaultSize: 10 }, { defaultSize: 90 }]);
        panels[0].resize(100);
        panels[0].resize("10%");
        assert.deepEqual(calls(), []);
      });

      test("ignores an invalid size update", () => {
        const { panels, calls } = init([{ defaultSize: 10, minSize: 10 }, {}]);
        panels[0].resize(0);
        assert.deepEqual(calls(), []);
      });

      test("validates and updates the panel size", () => {
        const { panels, calls } = init([{ defaultSize: 25, minSize: 10 }, {}]);
        panels[0].resize(0);
        assert.deepEqual(calls(), [[10, 90]]);
      });
    });
  });
});

describe("saved layouts", () => {
  const storage = (values: Record<string, string> = {}) => ({ values, getItem: (key: string) => values[key] ?? null, setItem: (key: string, value: string) => void (values[key] = value) });

  test("a saved layout is loaded again, under the key of react-resizable-panels", () => {
    const store = storage();
    saveLayout("main", { a: 25, b: 75 }, store);
    assert.deepEqual(store.values, { "react-resizable-panels:main": '{"a":25,"b":75}' });
    assert.deepEqual(loadLayout("main", store), { a: 25, b: 75 });
    assert.equal(loadLayout("other", store), undefined);
  });

  test("a broken entry is reported and gives no layout", () => {
    const error = mock.method(console, "error", () => {});
    assert.equal(loadLayout("main", storage({ "react-resizable-panels:main": "{" })), undefined);
    assert.equal(error.mock.callCount(), 1);
  });
});
