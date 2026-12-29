import { type Page } from "@playwright/test";
import { expect, test } from "./support.ts";

type Layout = Record<string, number>;
type Calls = (name: string) => Promise<unknown[][]>;

test.use({ viewport: { width: 1000, height: 600 } });

const rounded = (layout: Layout) => Object.fromEntries(Object.entries(layout).map(([id, size]) => [id, Math.round(size)]));

const expectLayout = async (calls: Calls, count: number, layout: Layout) => {
  await expect.poll(async () => (await calls("layout")).length).toBe(count);
  expect(rounded((await calls("layout")).at(-1)![0] as Layout)).toEqual(layout);
};

const aria = (page: Page) =>
  page.getByRole("separator").evaluate((element) => Object.fromEntries(["aria-controls", "aria-valuemax", "aria-valuemin", "aria-valuenow"].map((name) => [name, element.getAttribute(name)])));

const between = async (page: Page, [first, second]: [string, string]) => {
  const a = (await page.locator(`#${first}`).boundingBox())!;
  const b = (await page.locator(`#${second}`).boundingBox())!;
  return a.y === b.y ? { x: (a.x + a.width + b.x) / 2, y: a.y + a.height / 2 } : { x: a.x + a.width / 2, y: (a.y + a.height + b.y) / 2 };
};

const within = (x: number) => Math.min(Math.max(x, 1), 999);

const drag = async (page: Page, panels: [string, string], x: number, y = 0) => {
  const from = await between(page, panels);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(within(from.x + x), from.y + y, { steps: 1 });
  await page.mouse.up();
};

const cursor = (page: Page) => page.evaluate(() => getComputedStyle(document.body).cursor);

test.describe("default panel sizes", () => {
  for (const [name, file, left, right] of [
    ["percentages", "Percent", "30%", "70%"],
    ["pixels", "Pixels", "200px", "760px"],
    ["rems", "Rems", "160px", "800px"],
    ["vw", "Viewport", "250px", "710px"],
  ] as const) {
    test(name, async ({ page, visit }) => {
      await visit(`resizable/${file}`);
      await expect(page.getByText("id: left")).toContainText(left);
      await expect(page.getByRole("separator")).toBeVisible();
      await expect(page.getByText("id: right")).toContainText(right);
    });
  }
});

test.describe("a stylesheet that comes after the script", () => {
  for (const [name, file, left, right] of [
    ["percentages", "Percent", 30, 70],
    ["pixels", "Pixels", 21, 79],
    ["rems", "Rems", 17, 83],
    ["vw", "Viewport", 26, 74],
  ] as const) {
    test(name, async ({ page, visit, calls }) => {
      let link = "";
      await page.route(`**/resizable/${file}/`, async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/<link rel="stylesheet" href="([^"]+)">/, (_, href: string) => ((link = href), ""));
        await route.fulfill({ response, body });
      });
      await visit(`resizable/${file}`);
      const group = page.locator("[data-group]");
      await expect(group).toHaveCSS("display", "block");
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      expect(await calls("layout")).toEqual([]);
      await page.evaluate((href) => document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href })), link);
      await expect(group).toHaveCSS("display", "flex");
      await expectLayout(calls, 1, { left, right });
      await expect(page.getByText("id: left")).toContainText(`${left}%`);
      await expect(page.getByText("id: right")).toContainText(`${right}%`);
    });
  }
});

test.describe("keyboard interactions: window splitter api", () => {
  for (const { orientation, file, controls, grow, shrink, others } of [
    { orientation: "horizontal", file: "Arrows", controls: "left", grow: "ArrowRight", shrink: "ArrowLeft", others: ["ArrowUp", "ArrowDown"] },
    { orientation: "vertical", file: "ArrowsVertical", controls: "top", grow: "ArrowDown", shrink: "ArrowUp", others: ["ArrowLeft", "ArrowRight"] },
  ]) {
    test(`${orientation}: arrow keys`, async ({ page, visit, calls }) => {
      const other = controls === "left" ? "right" : "bottom";
      const at = async (count: number, size: number) => {
        await expectLayout(calls, count, { [controls]: size, [other]: 100 - size });
        expect(await aria(page)).toEqual({ "aria-controls": controls, "aria-valuemax": "95", "aria-valuemin": "5", "aria-valuenow": `${size}` });
      };
      await visit(`resizable/${file}`);
      await at(1, 30);
      await page.getByRole("separator").focus();
      await page.keyboard.press(shrink);
      await at(2, 25);
      await page.keyboard.press(grow);
      await at(3, 30);
      await page.keyboard.press(grow);
      await at(4, 35);
      for (const key of others) await page.keyboard.press(key);
      await at(4, 35);
    });
  }

  test("enter key and collapsible panel", async ({ page, visit, calls }) => {
    const at = async (count: number, size: number) => {
      await expectLayout(calls, count, { left: size, right: 100 - size });
      expect(await aria(page)).toEqual({ "aria-controls": "left", "aria-valuemax": "80", "aria-valuemin": "5", "aria-valuenow": `${size}` });
    };
    await visit("resizable/Collapsible");
    await at(1, 50);
    await page.getByRole("separator").focus();
    for (const [index, [key, size]] of ([["Enter", 5], ["Enter", 50], ["ArrowLeft", 45], ["Enter", 5], ["Enter", 45]] as const).entries()) {
      await page.keyboard.press(key);
      await at(index + 2, size);
    }
  });

  test("enter key and non-collapsible panel", async ({ page, visit, calls }) => {
    await visit("resizable/Fixed");
    await expectLayout(calls, 1, { left: 50, right: 50 });
    await page.getByRole("separator").focus();
    await page.keyboard.press("Enter");
    await expectLayout(calls, 1, { left: 50, right: 50 });
  });

  test("home and end keys", async ({ page, visit, calls }) => {
    await visit("resizable/CollapsibleRight");
    await expectLayout(calls, 1, { left: 50, right: 50 });
    await page.getByRole("separator").focus();
    await page.keyboard.press("Home");
    await expectLayout(calls, 2, { left: 20, right: 80 });
    await page.keyboard.press("End");
    await expectLayout(calls, 3, { left: 95, right: 5 });
  });

  test("f6 key cycles through separators", async ({ page, visit }) => {
    await visit("resizable/Cycle");
    await page.getByTestId("separator-left").focus();
    await expect(page.getByTestId("separator-left")).toBeFocused();
    for (const [key, name] of [["F6", "center"], ["F6", "right"], ["F6", "left"], ["Shift+F6", "right"]] as const) {
      await page.keyboard.press(key);
      await expect(page.getByTestId(`separator-${name}`)).toBeFocused();
    }
  });

  test("should respect when parent Group has been disabled", async ({ page, visit, calls }) => {
    await visit("resizable/Disabled");
    await expectLayout(calls, 1, { left: 30, right: 70 });
    await page.getByRole("separator").focus();
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", "Home"]) await page.keyboard.press(key);
    await expectLayout(calls, 1, { left: 30, right: 70 });
  });
});

test.describe("pointer interactions", () => {
  for (const [name, file] of [["drag separator to resize group", "Percent"], ["drag panel boundary to resize group", "Boundary"]] as const) {
    test(name, async ({ page, visit, calls }) => {
      await visit(`resizable/${file}`);
      await expectLayout(calls, 1, { left: 30, right: 70 });
      await drag(page, ["left", "right"], 100);
      await expectLayout(calls, 2, { left: 40, right: 60 });
      await drag(page, ["left", "right"], 1000);
      await expectLayout(calls, 3, { left: 95, right: 5 });
      await drag(page, ["left", "right"], -1000);
      await expectLayout(calls, 4, { left: 5, right: 95 });
    });
  }

  test("should not resize when disabled", async ({ page, visit, calls }) => {
    await visit("resizable/Disabled");
    await expectLayout(calls, 1, { left: 30, right: 70 });
    await drag(page, ["left", "right"], 100);
    await expectLayout(calls, 1, { left: 30, right: 70 });
  });

  test("dragging a handle should resize multiple panels", async ({ page, visit, calls }) => {
    await visit("resizable/Three");
    await expectLayout(calls, 1, { left: 33, center: 33, right: 33 });
    await drag(page, ["left", "center"], 1000);
    await expectLayout(calls, 2, { left: 89, center: 5, right: 5 });
    await drag(page, ["center", "right"], -1000);
    await expectLayout(calls, 3, { left: 5, center: 5, right: 89 });
    await drag(page, ["center", "right"], 1000);
    await expectLayout(calls, 4, { left: 5, center: 89, right: 5 });
  });

  test("initial position should be the anchor while a drag is in progress", async ({ page, visit, calls }) => {
    await visit("resizable/Three");
    await expectLayout(calls, 1, { left: 33, center: 33, right: 33 });
    const { x, y } = await between(page, ["left", "center"]);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 500, y, { steps: 1 });
    await expectLayout(calls, 2, { left: 84, center: 5, right: 11 });
    await page.mouse.move(within(x - 500), y);
    await expectLayout(calls, 3, { left: 5, center: 61, right: 33 });
    await page.mouse.move(x, y);
    await page.mouse.up();
    await expectLayout(calls, 4, { left: 33, center: 33, right: 33 });
  });

  test("a drag where two groups meet resizes both", async ({ page, visit, calls }) => {
    await visit("resizable/Nested");
    const { x } = await between(page, ["left", "right"]);
    const { y } = await between(page, ["top", "bottom"]);
    await page.mouse.move(x + 2, y);
    expect(await cursor(page)).toBe("move");
    await page.mouse.down();
    await page.mouse.move(x + 102, y + 30);
    await page.mouse.up();
    const [outer, inner] = [(await calls("outer")).at(-1)![0], (await calls("inner")).at(-1)![0]] as [Layout, Layout];
    expect(outer.left).toBeGreaterThan(55);
    expect(inner.top).toBeGreaterThan(55);
  });

  test("the cursor and the state of the separator follow the pointer", async ({ page, visit }) => {
    await visit("resizable/Percent");
    const separator = page.getByRole("separator");
    const { x, y } = await between(page, ["left", "right"]);
    await page.mouse.move(500, 500);
    await expect(separator).toHaveAttribute("data-separator", "inactive");
    await page.mouse.move(x, y);
    await expect(separator).toHaveAttribute("data-separator", "hover");
    expect(await cursor(page)).toBe("ew-resize");
    await page.mouse.down();
    await expect(separator).toHaveAttribute("data-separator", "active");
    await page.mouse.move(5, y);
    await page.mouse.move(2, y);
    expect(await cursor(page)).toBe("e-resize");
    await page.mouse.up();
    await page.mouse.move(500, 500);
    await expect(separator).toHaveAttribute("data-separator", "inactive");
    expect(await cursor(page)).toBe("auto");
  });

  test("a group can keep the cursor as it is", async ({ page, visit }) => {
    await visit("resizable/NoCursor");
    const { x, y } = await between(page, ["left", "right"]);
    await page.mouse.move(x, y);
    await expect(page.getByRole("separator")).toHaveAttribute("data-separator", "hover");
    expect(await cursor(page)).toBe("auto");
    await page.mouse.down();
    await expect(page.getByRole("separator")).toHaveAttribute("data-separator", "active");
    expect(await cursor(page)).toBe("auto");
  });

  test("in a right-to-left group the pointer and the keys move the separator their way", async ({ page, visit, calls }) => {
    await visit("resizable/Rtl");
    await expectLayout(calls, 1, { first: 25, second: 75 });
    await drag(page, ["second", "first"], -92);
    await expectLayout(calls, 2, { first: 35, second: 65 });
    await page.getByRole("separator").focus();
    await page.keyboard.press("ArrowRight");
    await expectLayout(calls, 3, { first: 30, second: 70 });
  });
});

test.describe("resize events", () => {
  for (const name of ["resizing the window should revalidate group layout constraints", "resizing the window should notify Panel resize handlers"]) {
    test(name, async ({ page, visit, calls }) => {
      await visit("resizable/Constrained");
      await expectLayout(calls, 1, { left: 30, right: 70 });
      await expect(page.getByText("id: left")).toContainText("288px");
      await page.setViewportSize({ width: 500, height: 500 });
      await expectLayout(calls, 2, { left: 54, right: 46 });
      await expect(page.getByText("id: left")).toContainText("54%");
      await expect(page.getByText("id: left")).toContainText("250px");
      await page.setViewportSize({ width: 1000, height: 500 });
      await expect(page.getByText("id: left")).toContainText("522px");
      await expectLayout(calls, 2, { left: 54, right: 46 });
      expect((await calls("resize")).filter(([id]) => id === "left").length).toBeGreaterThanOrEqual(3);
    });
  }
});

test.describe("Group", () => {
  test("onLayoutChange is called once with the first layout and once for each change", async ({ page, visit, calls }) => {
    await visit("resizable/Fixed");
    await expectLayout(calls, 1, { left: 50, right: 50 });
    await drag(page, ["left", "right"], 192);
    await expectLayout(calls, 2, { left: 70, right: 30 });
    await drag(page, ["left", "right"], 0.0001);
    await expectLayout(calls, 2, { left: 70, right: 30 });
  });

  test("onLayoutChange is called with the default layout, and not when something else changes", async ({ page, visit, calls }) => {
    await visit("resizable/Percent");
    await expectLayout(calls, 1, { left: 30, right: 70 });
    await page.locator("[data-group]").evaluate((element) => element.classList.add("something"));
    await page.waitForTimeout(100);
    await expectLayout(calls, 1, { left: 30, right: 70 });
  });

  test("onLayoutChange is called when panels change, and a set of panels gets its layout back", async ({ page, visit, calls }) => {
    await visit("resizable/Changing");
    await expectLayout(calls, 1, { a: 50, b: 50 });
    await drag(page, ["a", "b"], 92);
    await expectLayout(calls, 2, { a: 60, b: 40 });
    await page.getByRole("button", { name: "More" }).click();
    await expect.poll(async () => (await calls("layout")).at(-1)![0]).toEqual({ a: 25, b: 25, c: 25, d: 25 });
    await page.getByRole("button", { name: "More" }).click();
    await expect.poll(async () => rounded((await calls("layout")).at(-1)![0] as Layout)).toEqual({ a: 60, b: 40 });
  });

  test("disabled follows state", async ({ page, visit, calls }) => {
    await visit("resizable/Changing");
    await page.getByRole("button", { name: "Disable" }).click();
    await drag(page, ["a", "b"], 92);
    await expectLayout(calls, 1, { a: 50, b: 50 });
    await page.getByRole("button", { name: "Disable" }).click();
    await drag(page, ["a", "b"], 92);
    await expectLayout(calls, 2, { a: 60, b: 40 });
  });

  for (const [name, file, message] of [
    ["too many separators", "TooManySeparators", "Invalid Group configuration; too many Separator components"],
    ["duplicate panel ids", "DuplicatePanels", 'Panel ids must be unique; id "foo" was used more than once'],
    ["duplicate separator ids", "DuplicateSeparators", 'Separator ids must be unique; id "foo" was used more than once'],
  ] as const) {
    test(name, async ({ page }) => {
      const failure = page.waitForEvent("pageerror");
      await page.goto(`/resizable/${file}/`);
      expect((await failure).message).toBe(message);
    });
  }

  test("a panel and a separator may share an id", async ({ page, visit }) => {
    await visit("resizable/SharedId");
    await expect(page.getByRole("separator")).toHaveAttribute("aria-valuenow", "50");
  });

  test("the imperative methods of a group and a panel", async ({ page, visit }) => {
    await visit("resizable/Imperative");
    for (const [name, layout] of [["Collapse", { a: 0, b: 100 }], ["Expand", { a: 50, b: 50 }], ["Resize", { a: 35, b: 65 }], ["Set", { a: 60, b: 40 }]] as const) {
      await page.getByRole("button", { name }).click();
      await page.getByRole("button", { name: "Get" }).click();
      await expect(page.locator("output")).toHaveText(JSON.stringify(layout));
    }
  });

  test("a default layout stands in the HTML and after the script", async ({ page, visit, request }) => {
    expect(await (await request.get("/resizable/DefaultLayout/")).text()).toContain("flex:20 1 0px");
    await visit("resizable/DefaultLayout");
    await expect(page.getByRole("separator")).toHaveAttribute("aria-valuenow", "20");
  });

  test("a saved layout comes back after a reload", async ({ page, visit }) => {
    await visit("resizable/Saved");
    await page.getByRole("separator").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("separator")).toHaveAttribute("aria-valuenow", "55");
    await visit("resizable/Saved");
    await expect(page.getByRole("separator")).toHaveAttribute("aria-valuenow", "55");
  });
});

test.describe("HTML attributes", () => {
  test("a group exposes its id, the rest of its attributes and its own layout", async ({ page, visit }) => {
    await visit("resizable/Attributes");
    const group = page.locator("[data-group]");
    for (const [name, value] of [["id", "group"], ["data-testid", "group"], ["data-foo", "abc"], ["data-bar", "123"]] as const) await expect(group).toHaveAttribute(name, value);
    await expect(group).toHaveCSS("display", "flex");
    await expect(group).toHaveCSS("flex-direction", "row");
    await expect(group).toHaveCSS("flex-wrap", "nowrap");
  });

  test("a panel exposes its id, the rest of its attributes and no style that breaks its size", async ({ page, visit }) => {
    await visit("resizable/Attributes");
    const panel = page.locator("[data-panel]").first();
    for (const [name, value] of [["id", "left-panel"], ["data-testid", "left-panel"], ["data-foo", "abc"], ["data-bar", "123"]] as const) await expect(panel).toHaveAttribute(name, value);
    for (const [name, value] of [["min-height", "auto"], ["max-height", "none"], ["min-width", "auto"], ["max-width", "none"], ["border-width", "0px"], ["padding", "0px"], ["margin", "0px"]] as const) await expect(panel).toHaveCSS(name, value);
    expect(await panel.evaluate((element: HTMLElement) => [element.style.width, element.style.height])).toEqual(["", ""]);
    await expect(page.locator("[data-panel]").nth(1)).toHaveAttribute("id", /.+/);
    await expect(page.locator("[data-panel]").nth(1)).toHaveAttribute("data-testid", /.+/);
  });

  test("a separator exposes its id, the rest of its attributes and its primary panel", async ({ page, visit }) => {
    await visit("resizable/Attributes");
    const separator = page.getByRole("separator").first();
    for (const [name, value] of [["id", "separator"], ["data-testid", "separator"], ["data-foo", "abc"], ["data-bar", "123"], ["aria-controls", "left-panel"]] as const) await expect(separator).toHaveAttribute(name, value);
    const second = await page.locator("[data-panel]").nth(1).getAttribute("id");
    await expect(page.getByTestId("right-separator")).toHaveAttribute("aria-controls", second!);
  });
});
