import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const plot = (page: Page | Locator) => page.getByRole("application");
const tip = (page: Page | Locator) => page.getByRole("status", { includeHidden: true });
const NAMES = ["Page A", "Page B", "Page C", "Page D", "Page E", "Page F"];
const VALUES = [400, 300, 300, 200, 278, 189];
const reads = (at: number, name = "Users") => new RegExp(`^\\s*${NAMES[at]}\\s*${name}\\s*${VALUES[at]}\\s*$`);

const over = async (page: Page, across: number, down: number, where: Page | Locator = page): Promise<void> => {
  const box = (await plot(where).boundingBox())!;
  await page.mouse.move(box.x + box.width * across, box.y + box.height * down);
};

const charts = [
  { story: "InArea", name: "AreaChart", half: 0 },
  { story: "InBar", name: "BarChart", half: 0.5 },
  { story: "InLine", name: "horizontal LineChart", half: 0 },
];

for (const { story, name, half } of charts)
  test.describe(`Tooltip visibility as a child of ${name}`, () => {
    test.beforeEach(({ visit }) => visit(`chart-tooltip/${story}`));

    const place = (at: number) => (at + half) / (5 + 2 * half);

    test("Without an event, the tooltip wrapper is rendered but not visible", async ({ page }) => {
      await expect(tip(page)).toHaveCount(1);
      await expect(tip(page)).toBeHidden();
    });

    test("Mouse over the chart renders content", async ({ page }) => {
      await over(page, place(1), 0.4);
      await expect(tip(page)).toBeVisible();
      await expect(tip(page)).toHaveText(reads(1));
    });

    test("Should move when the mouse moves", async ({ page }) => {
      await over(page, place(1), 0.2);
      await expect(tip(page)).toHaveText(reads(1));
      await settled(page);
      const before = (await tip(page).boundingBox())!;
      const box = (await plot(page).boundingBox())!;
      expect(before.x - box.x).toBeCloseTo(box.width * place(1) + 10, 0);
      expect(before.y - box.y).toBeCloseTo(box.height * 0.2 + 10, 0);
      await over(page, place(2), 0.3);
      await expect(tip(page)).toHaveText(reads(2));
      await settled(page);
      const after = (await tip(page).boundingBox())!;
      expect(after.x - before.x).toBeCloseTo(box.width * (place(2) - place(1)), 0);
      expect(after.y - before.y).toBeCloseTo(box.height * 0.1, 0);
    });

    test("turns to the other side where it has no room", async ({ page }) => {
      await over(page, place(5) - 0.01, 0.95);
      await expect(tip(page)).toHaveText(reads(5));
      await settled(page);
      const box = (await plot(page).boundingBox())!;
      const shown = (await tip(page).boundingBox())!;
      expect(shown.x + shown.width).toBeCloseTo(box.x + box.width * place(5) - 10, 0);
      expect(shown.y + shown.height).toBeLessThanOrEqual(box.y + box.height + 0.5);
    });

    test("should render the Tooltip only while in the chart", async ({ page }) => {
      await over(page, place(3), 0.4);
      await expect(tip(page)).toBeVisible();
      await page.mouse.move(0, 0);
      await expect(tip(page)).toBeHidden();
    });

    test("should not react to mouse clicks", async ({ page }) => {
      await over(page, place(3), 0.4);
      await page.mouse.down();
      await page.mouse.up();
      await expect(tip(page)).toBeVisible();
      await expect(tip(page)).toHaveText(reads(3));
      await page.mouse.move(0, 0);
      await expect(tip(page)).toBeHidden();
    });

    test(half ? "should not display activeDot" : "should display activeDot", async ({ page }) => {
      const dot = page.locator(".recharts-active-dot");
      if (half) {
        await over(page, place(2), 0.4);
        await expect(tip(page)).toBeVisible();
        await expect(dot).toHaveCount(0);
        return;
      }
      await expect(dot).toBeHidden();
      await over(page, place(2), 0.4);
      await expect(dot).toBeVisible();
      const [box, seen] = [(await plot(page).boundingBox())!, (await dot.boundingBox())!];
      expect([seen.width, seen.height]).toEqual([8, 8]);
      expect(seen.x + 4 - box.x).toBeCloseTo(box.width * place(2), 0);
      expect(seen.y + 4 - box.y).toBeCloseTo(box.height * 0.25, 0);
      await expect(dot).toHaveCSS("background-color", "rgb(255, 0, 0)");
      await page.mouse.move(0, 0);
      await expect(dot).toBeHidden();
    });

    test("should display cursor inside of the chart", async ({ page }) => {
      const cursor = page.locator(".recharts-tooltip-cursor");
      await expect(cursor).toBeHidden();
      await over(page, place(2), 0.4);
      await expect(cursor).toBeVisible();
      const [box, seen] = [(await plot(page).boundingBox())!, (await cursor.boundingBox())!];
      expect(seen.x + seen.width / 2 - box.x).toBeCloseTo(box.width * place(2), 0);
      expect(seen.width).toBeCloseTo(half ? box.width / 6 : 1, 0);
      await page.mouse.move(0, 0);
      await expect(cursor).toBeHidden();
    });

    test("should show the tooltip on touch, and keep it when the finger leaves", async ({ browser, baseURL }) => {
      const context = await browser.newContext({ hasTouch: true });
      const page = await context.newPage();
      await page.goto(`${baseURL}/chart-tooltip/${story}/`);
      const box = (await plot(page).boundingBox())!;
      await page.touchscreen.tap(box.x + box.width * place(1), box.y + 60);
      await expect(tip(page)).toBeVisible();
      await expect(tip(page)).toHaveText(reads(1));
      await page.touchscreen.tap(box.x + box.width * place(4), box.y + 60);
      await expect(tip(page)).toHaveText(reads(4));
      await context.close();
    });
  });

test.describe("Tooltip of a chart with bars across", () => {
  test("follows the rows downwards", async ({ page, visit }) => {
    await visit("chart-tooltip/Across");
    await over(page, 0.3, 1.5 / 6);
    await expect(tip(page)).toHaveText(reads(1));
    const [box, cursor] = [(await plot(page).boundingBox())!, (await page.locator(".recharts-tooltip-cursor").boundingBox())!];
    expect(cursor.y - box.y).toBeCloseTo(box.height / 6, 0);
    expect(cursor.height).toBeCloseTo(box.height / 6, 0);
    await over(page, 0.3, 5.5 / 6);
    await expect(tip(page)).toHaveText(reads(5));
  });
});

test.describe("defaultIndex", () => {
  test.beforeEach(({ visit }) => visit("chart-tooltip/Starting"));

  test("should render tooltip before user interaction", async ({ page }) => {
    await expect(tip(page.getByTestId("3"))).toBeVisible();
    await expect(tip(page.getByTestId("3"))).toHaveText(reads(3));
  });

  test("should show the last item when defaultIndex is same or larger than the data.length", async ({ page }) => {
    for (const id of ["6", "99"]) {
      const chart = page.getByTestId(id);
      await expect(tip(chart)).toBeVisible();
      await expect(tip(chart)).toHaveText(reads(5));
      const [box, cursor] = [(await plot(chart).boundingBox())!, (await chart.locator(".recharts-tooltip-cursor").boundingBox())!];
      expect(cursor.x + cursor.width).toBeCloseTo(box.x + box.width, 0);
    }
  });

  test("should ignore invalid defaultIndex value", async ({ page }) => {
    for (const id of ["-1", "NaN"]) {
      const chart = page.getByTestId(id);
      await expect(tip(chart)).toBeHidden();
      await plot(chart).focus();
      await page.keyboard.press("ArrowRight");
      await expect(tip(chart)).toHaveText(reads(1));
    }
  });

  test("should update the payload after mouse hover", async ({ page }) => {
    const chart = page.getByTestId("3");
    await over(page, 1.5 / 6, 0.4, chart);
    await expect(tip(chart)).toHaveText(reads(1));
    await page.mouse.move(0, 0);
    await expect(tip(chart)).toBeHidden();
  });

  test("shows without script", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL}/chart-tooltip/Starting/`);
    await expect(tip(page.getByTestId("3"))).toBeVisible();
    await expect(tip(page.getByTestId("3"))).toHaveText(reads(3));
    await expect(tip(page.getByTestId("-1"))).toBeHidden();
    await context.close();
  });
});

test.describe("Tooltip parts", () => {
  test("own content, no cursor, and dots of their own", async ({ page, visit }) => {
    await visit("chart-tooltip/Plain");
    await over(page, 0.2, 0.4);
    await expect(tip(page)).toHaveText("My own content");
    await expect(page.locator(".recharts-tooltip-cursor")).toHaveCount(0);
    const dot = page.locator(".recharts-active-dot");
    await expect(dot).toHaveCount(1);
    await expect(dot).toHaveCSS("width", "14px");
    await expect(dot).toHaveCSS("background-color", "rgb(7, 7, 7)");
  });

  test("indicators, labels and icons", async ({ page, visit }) => {
    await visit("chart-tooltip/Contents");
    const marks = (id: string) => tip(page.getByTestId(id)).locator(".shrink-0");
    await expect(marks("dot")).toHaveCount(2);
    expect(await marks("dot").evaluateAll((all) => all.map((one) => [one.clientWidth, one.clientHeight, getComputedStyle(one).backgroundColor]))).toEqual([
      [10, 10, "rgb(255, 0, 0)"],
      [10, 10, "rgb(0, 0, 255)"],
    ]);
    await expect(marks("line").first()).toHaveCSS("width", "4px");
    await expect(marks("dashed").first()).toHaveCSS("border-top-style", "dashed");
    await expect(marks("dashed").first()).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(marks("no indicator")).toHaveCount(0);
    await expect(tip(page.getByTestId("dot"))).toHaveText(/^\s*Page B\s*Users\s*300\s*Views\s*4,567\s*$/);
    const label = tip(page.getByTestId("no label")).getByText("Page B");
    await expect(label).toHaveCSS("position", "absolute");
    await expect(label).toHaveCSS("width", "1px");
    await expect(tip(page.getByTestId("one line"))).toHaveText(/^\s*Page B\s*Users\s*300\s*$/);
    await expect(marks("icons")).toHaveCount(0);
    await expect(tip(page.getByTestId("icons")).locator(".own-icon")).toHaveCount(2);
    await expect(page.getByTestId("icons").locator(".recharts-legend-wrapper .own-icon")).toHaveCount(2);
  });

  test("nameKey and labelKey read the row and the config", async ({ page, visit }) => {
    await visit("chart-tooltip/Contents");
    const keys = page.getByTestId("keys");
    await expect(tip(keys)).toHaveText(/^\s*In total\s*Second kind\s*300\s*$/);
    await expect(tip(keys).locator(".shrink-0")).toHaveCSS("background-color", "rgb(2, 2, 2)");
  });

  test("formatter and labelFormatter write the text, also for the next row", async ({ page, visit }) => {
    await visit("chart-tooltip/Contents");
    const box = page.getByTestId("formatted");
    await expect(tip(box)).toHaveText(/^\s*Page B of 2\s*0 uv 300 rgb\(1, 2, 3\) second\s*1 pv 4567 rgb\(4, 5, 6\) second\s*$/);
    await box.scrollIntoViewIfNeeded();
    await over(page, 0.5 / 6, 0.4, box);
    await expect(tip(box)).toHaveText(/^\s*Page A of 2\s*0 uv 400 rgb\(1, 2, 3\) first\s*1 pv 2400 rgb\(4, 5, 6\) first\s*$/);
  });
});

const focus = async (page: Page): Promise<void> => {
  await page.keyboard.press("Tab");
  await expect(plot(page)).toBeFocused();
};

test.describe("AccessibilityLayer", () => {
  test("Add tabindex and role", async ({ page, visit }) => {
    await visit("chart-tooltip/InArea");
    await expect(plot(page)).toHaveAttribute("tabindex", "0");
    await expect(plot(page)).toHaveAccessibleName("Users");
  });

  test("When chart receives focus, show the tooltip for the first point", async ({ page, visit }) => {
    await visit("chart-tooltip/InArea");
    await expect(tip(page)).toBeHidden();
    await focus(page);
    await expect(tip(page)).toBeVisible();
    await expect(tip(page)).toHaveText(reads(0));
  });

  test("works, even without *Axis elements", async ({ page, visit }) => {
    await visit("chart-tooltip/WithoutAxes");
    await focus(page);
    await expect(tip(page)).toHaveText(/Users\s*400/);
    await page.keyboard.press("ArrowRight");
    await expect(tip(page)).toHaveText(/Users\s*300/);
  });

  test("Chart updates when it receives left/right arrow keystrokes", async ({ page, visit }) => {
    await visit("chart-tooltip/InArea");
    const cursor = page.locator(".recharts-tooltip-cursor");
    await focus(page);
    await page.keyboard.press("ArrowLeft");
    await expect(tip(page)).toHaveText(reads(0));
    const first = (await cursor.boundingBox())!.x;
    for (const at of [1, 2, 3, 4, 5, 5]) {
      await page.keyboard.press("ArrowRight");
      await expect(tip(page)).toHaveText(reads(at));
    }
    expect((await cursor.boundingBox())!.x).toBeGreaterThan(first + 300);
    await page.keyboard.press("ArrowLeft");
    await expect(tip(page)).toHaveText(reads(4));
    await page.keyboard.press("a");
    await expect(tip(page)).toHaveText(reads(4));
  });

  test("Tooltip closes when chart loses focus", async ({ page, visit }) => {
    await visit("chart-tooltip/InArea");
    await focus(page);
    await page.keyboard.press("ArrowRight");
    await expect(tip(page)).toHaveText(reads(1));
    await plot(page).blur();
    await expect(tip(page)).toBeHidden();
  });

  test("Left/right arrow pays attention to if the XAxis is reversed", async ({ page, visit }) => {
    await visit("chart-tooltip/Reversed");
    await focus(page);
    await expect(tip(page)).toHaveText(reads(0));
    await page.keyboard.press("ArrowRight");
    await expect(tip(page)).toHaveText(reads(0));
    for (const at of [1, 2, 3, 4, 5, 5]) {
      await page.keyboard.press("ArrowLeft");
      await expect(tip(page)).toHaveText(reads(at));
    }
    await page.keyboard.press("ArrowRight");
    await expect(tip(page)).toHaveText(reads(4));
    await over(page, 0.98, 0.4);
    await expect(tip(page)).toHaveText(reads(0));
  });

  test("When chart updates and some data get removed, keyboard interaction state should update too", async ({ page, visit }) => {
    await visit("chart-tooltip/Shrinking");
    const click = (name: string) => page.getByRole("button", { name }).evaluate((one: HTMLElement) => one.click());
    const press = async (key: string, at: number) => {
      await page.keyboard.press(key);
      await expect(tip(page)).toHaveText(reads(at));
    };
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await focus(page);
    for (const at of [1, 2, 3, 4, 5]) await press("ArrowRight", at);
    await click("Show 3");
    await expect(tip(page)).toHaveText(reads(2));
    await press("ArrowLeft", 1);
    await click("Show 5");
    await expect(tip(page)).toHaveText(reads(1));
    for (const at of [2, 3, 4, 4]) await press("ArrowRight", at);
  });

  test("Tooltip closes when tabbing away from one chart to another", async ({ page, visit }) => {
    await visit("chart-tooltip/Two");
    const [first, second] = [tip(page).nth(0), tip(page).nth(1)];
    await page.keyboard.press("Tab");
    await expect(page.getByRole("application", { name: "uv" })).toBeFocused();
    await expect(first).toHaveText(/Page A/);
    await expect(first).toBeVisible();
    await expect(second).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await expect(first).toHaveText(/Page B/);
    await page.keyboard.press("Tab");
    await expect(first).toBeHidden();
    await expect(second).toBeVisible();
    await expect(second).toHaveText(/Page A/);
  });
});

test.describe("New data", () => {
  test("Adds a tick and datapoint when adding values to data array in state", async ({ page, visit }) => {
    await visit("chart-tooltip/Growing");
    const dots = page.locator(".recharts-line-dot");
    const top = page.locator(".recharts-yAxis .recharts-cartesian-axis-tick").last();
    await expect(dots).toHaveCount(6);
    await expect(top).toHaveText("400");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(dots).toHaveCount(7);
    await expect(page.locator(".recharts-xAxis")).toContainText("Page X");
    await expect(top).toHaveText("24000");
    await over(page, 0.99, 0.5);
    await expect(tip(page)).toHaveText(/^\s*Page X\s*Users\s*23,092\s*$/);
  });

  test("a picker changes the bars, the axis, the colour and the tooltip", async ({ page, visit }) => {
    await visit("chart-tooltip/Picked");
    const bars = page.locator(".recharts-rectangle");
    const top = page.locator(".recharts-yAxis .recharts-cartesian-axis-tick").last();
    const heights = () => bars.evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
    const share = (values: number[]) => values.map((value) => value / Math.max(...values));
    const expectShares = async (values: number[]) => {
      await settled(page);
      share(await heights()).forEach((one, at) => expect(one).toBeCloseTo(share(values)[at]!, 2));
    };
    await expect(top).toHaveText("400");
    await expectShares(VALUES);
    await expect(bars.first()).toHaveCSS("fill", "rgb(255, 0, 0)");
    await page.getByRole("button", { name: "Views" }).click();
    await expect(top).toHaveText("10000");
    await expectShares([2400, 4567, 1398, 9800, 3908, 4800]);
    await expect(bars.first()).toHaveCSS("fill", "rgb(0, 0, 255)");
    await over(page, 0.5 / 6, 0.4);
    await expect(tip(page)).toHaveText(/Page A\s*views\s*2,400/);
  });
});

test.describe("Legend", () => {
  test.beforeEach(({ visit }) => visit("chart-tooltip/Legends"));

  const legend = (page: Page, id: string) => page.getByTestId(id).locator(".recharts-legend-wrapper");

  test("should render one legend item for each Bar, sorted by name, with its colour", async ({ page }) => {
    const items = legend(page, "below").locator("div:has(> .shrink-0)");
    await expect(items).toHaveText(["Views", "Users"]);
    expect(await items.evaluateAll((all) => all.map((one) => getComputedStyle(one.firstElementChild!).backgroundColor))).toEqual(["rgb(0, 0, 255)", "rgb(255, 0, 0)"]);
  });

  test("should push away Bars to make space", async ({ page }) => {
    const bottom = async (id: string) => Math.max(...(await page.getByTestId(id).locator(".recharts-rectangle").evaluateAll((all) => all.map((one) => one.getBoundingClientRect().bottom - one.closest("[data-testid]")!.getBoundingClientRect().top))));
    const height = (await legend(page, "below").boundingBox())!.height;
    expect(height).toBeGreaterThan(20);
    expect(await bottom("none")).toBeCloseTo(295, 0);
    expect(await bottom("below")).toBeCloseTo(295 - height, 0);
    const [box, below] = [(await page.getByTestId("below").boundingBox())!, (await legend(page, "below").boundingBox())!];
    expect(below.y + below.height).toBeCloseTo(box.y + 295, 0);
    const [frame, above] = [(await page.getByTestId("above").boundingBox())!, (await legend(page, "above").boundingBox())!];
    expect(above.y).toBeCloseTo(frame.y + 5, 0);
    expect(await bottom("above")).toBeCloseTo(295, 0);
  });

  test("should render a legend item even if the dataKey does not match anything from the data", async ({ page }) => {
    await expect(legend(page, "above").locator(".shrink-0")).toHaveCount(2);
    await expect(legend(page, "above").locator(".own-class")).toHaveCount(1);
  });

  test("should render own content", async ({ page }) => expect(legend(page, "own")).toHaveText("My own legend"));
});

test.describe("Tooltip of a chart with labels and without names", () => {
  test.beforeEach(({ visit }) => visit("chart-tooltip/Labelled"));

  test("the open tooltip lies above the labels of the bars", async ({ page }) => {
    await settled(page);
    const label = page.locator(".recharts-label-list text", { hasText: "10000" });
    const own = (await label.boundingBox())!;
    await page.mouse.move(own.x - 25, own.y - 20);
    await expect(tip(page)).toBeVisible();
    await expect.poll(async () => { const box = (await tip(page).boundingBox())!; return box.x < own.x && box.y < own.y && box.x + box.width > own.x + own.width && box.y + box.height > own.y + own.height; }).toBe(true);
    const above = await label.evaluate((text) => {
      const chart = text.closest<HTMLElement>("[data-slot=chart]")!;
      for (const one of chart.querySelectorAll<HTMLElement>("*")) one.style.setProperty("pointer-events", "all", "important");
      const { left, top, width, height } = text.getBoundingClientRect();
      return [0.2, 0.5, 0.8].map((share) => document.elementFromPoint(left + width * share, top + height / 2)!.closest("[role=status]") !== null);
    });
    expect(above).toEqual([true, true, true]);
  });

  test("a hidden title that repeats the first series is not read out", async ({ page }) => {
    await over(page, 0.05, 0.5);
    await expect(tip(page)).toHaveText(/^\s*Users\s*400\s*Views\s*2,400\s*$/);
  });
});
