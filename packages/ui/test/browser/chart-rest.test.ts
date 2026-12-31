import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const labelled = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((box) => {
    const bars = [...box.querySelectorAll(".recharts-rectangle")].map((bar) => bar.getBoundingClientRect());
    return [...box.querySelectorAll<SVGTextElement>(".recharts-label")].map((text, at) => {
      const { x, y } = new DOMPoint(+text.getAttribute("x")!, +text.getAttribute("y")!).matrixTransform(text.getScreenCTM()!);
      const bar = bars[at]!;
      return { right: x - bar.left, down: y - bar.top, width: bar.width, height: bar.height, anchor: text.getAttribute("text-anchor"), dy: text.getAttribute("dy"), text: text.textContent };
    });
  });

const shownTicks = (page: Page, id: string) =>
  page
    .getByTestId(id)
    .locator(".recharts-cartesian-axis-tick")
    .evaluateAll((all) => all.filter((tick) => +getComputedStyle(tick).opacity > 0.5).map((tick) => tick.textContent));

test.describe("LabelList", () => {
  test("Render labels in BarChart with an offset", async ({ page, visit }) => {
    await visit("chart-rest/Labelled");
    const labels = await labelled(page, "offset");
    expect(labels.map(({ text }) => text)).toEqual(["100", "120", "170", "140", "150", "110"]);
    for (const { right, down, width, anchor, dy } of labels) {
      expect(right).toBeCloseTo(width / 2, 1);
      expect(down).toBeCloseTo(-40, 1);
      expect([anchor, dy]).toEqual(["middle", "0em"]);
    }
  });

  const [start, middle, end] = ["0.71em", "0.355em", "0em"];
  const places: Record<string, (width: number, height: number) => [number, number, string, string][]> = {
    top: (w, h) => [[w / 2, -8, "middle", end], [w / 2, h + 8, "middle", start]],
    bottom: (w, h) => [[w / 2, h + 8, "middle", start], [w / 2, -8, "middle", end]],
    left: (_, h) => [[-8, h / 2, "end", middle], [-8, h / 2, "end", middle]],
    right: (w, h) => [[w + 8, h / 2, "start", middle], [w + 8, h / 2, "start", middle]],
    center: (w, h) => [[w / 2, h / 2, "middle", middle], [w / 2, h / 2, "middle", middle]],
    insideTop: (w, h) => [[w / 2, 8, "middle", start], [w / 2, h - 8, "middle", end]],
    insideBottom: (w, h) => [[w / 2, h - 8, "middle", end], [w / 2, 8, "middle", start]],
    insideLeft: (_, h) => [[8, h / 2, "start", middle], [8, h / 2, "start", middle]],
    insideRight: (w, h) => [[w - 8, h / 2, "end", middle], [w - 8, h / 2, "end", middle]],
  };
  for (const [position, wanted] of Object.entries(places))
    test(`should return correct attributes for position ${position}`, async ({ page, visit }) => {
      await visit("chart-rest/Labelled");
      const labels = await labelled(page, position);
      expect(labels).toHaveLength(2);
      labels.forEach(({ right, down, width, height, anchor, dy }, at) => {
        const [x, y, side, base] = wanted(width, height)[at]!;
        expect(right).toBeCloseTo(x, 1);
        expect(down).toBeCloseTo(y, 1);
        expect([anchor, dy]).toEqual([side, base]);
      });
    });
});

test.describe("getTicks", () => {
  test("ticks are always shown if there is space", async ({ page, visit }) => {
    await visit("chart-rest/Intervals");
    expect(await shownTicks(page, "room")).toEqual(["10", "1000", "20", "40", "90", "A"]);
  });

  test("should attempt to show the ticks end with interval = preserveEnd", async ({ page, visit }) => {
    await visit("chart-rest/Intervals");
    expect(await shownTicks(page, "end")).toEqual(["200_000", "400_000", "600_000"]);
  });

  test("should attempt to show the ticks start and end with interval = preserveStartEnd", async ({ page, visit }) => {
    await visit("chart-rest/Intervals");
    const shown = await shownTicks(page, "both");
    expect(shown[0]).toBe("100_000");
    expect(shown.at(-1)).toBe("600_000");
    const boxes = await page
      .getByTestId("both")
      .locator(".recharts-cartesian-axis-tick")
      .evaluateAll((all) => all.filter((tick) => +getComputedStyle(tick).opacity > 0.5).map((tick) => tick.firstElementChild!.getBoundingClientRect()).map(({ left, right }) => [left, right] as const));
    boxes.slice(1).forEach(([left], at) => expect(left).toBeGreaterThan(boxes[at]![1]));
  });
});

test.describe("Rectangle", () => {
  test("Should render 1 rectangle with one radius and with four, and turn them below zero", async ({ page, visit }) => {
    await visit("chart-rest/Corners");
    for (const bar of await page.getByTestId("one").locator(".recharts-rectangle").all()) await expect(bar).toHaveCSS("rx", "5px");
    const [above, below] = await page.getByTestId("four").locator(".recharts-rectangle").all();
    await expect(above!).toHaveCSS("clip-path", "inset(0px round 5px 10px 8px 15px)");
    await expect(below!).toHaveCSS("clip-path", "inset(0px round 15px 8px 10px 5px)");
  });
});

test.describe("Static scanning for accessibility markup issues", () => {
  for (const [at, name, label] of [[0, "Area chart", "Visitors"], [1, "Bar chart", "Visitors, Guests"], [2, "Line chart", "Visitors"]] as const)
    test(name, async ({ page, visit }) => {
      await visit("chart-rest/Kinds");
      const chart = page.locator("[data-slot=chart]").nth(at);
      await expect(chart.getByRole("application", { name: label, exact: true })).toHaveAttribute("tabindex", "0");
      await expect(chart.locator("[tabindex]")).toHaveCount(1);
      const problems = await chart.evaluate((one) => {
        const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
        return {
          twice: ids.filter((id, i) => ids.indexOf(id) !== i),
          readOut: [...one.querySelectorAll("svg, canvas, img")].filter((picture) => !picture.closest("[aria-hidden=true]") && !picture.getAttribute("aria-label")).length,
          unknown: [...one.querySelectorAll("[aria-labelledby], [aria-describedby]")].filter((part) => !document.getElementById(part.getAttribute("aria-labelledby") ?? part.getAttribute("aria-describedby")!)).length,
        };
      });
      expect(problems).toEqual({ twice: [], readOut: 0, unknown: 0 });
    });

  test("should hide children when dismissed using Escape key", async ({ page, visit }) => {
    await visit("chart-rest/Kinds");
    const chart = page.locator("[data-slot=chart]").first();
    await page.keyboard.press("Tab");
    await expect(chart.getByRole("status")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(chart.getByRole("status", { includeHidden: true })).toBeHidden();
    await expect(chart.getByRole("application")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(chart.getByRole("status")).toBeVisible();
  });

  test("the marks stay apart from the page in forced colours", async ({ page, visit, browserName }) => {
    test.skip(browserName === "webkit", "WebKit has no forced colours");
    await page.emulateMedia({ forcedColors: "active" });
    await visit("chart-rest/Kinds");
    const fills = await page.evaluate(() => {
      const of = (selector: string, name: string) => [...document.querySelectorAll(selector)].map((one) => getComputedStyle(one).getPropertyValue(name));
      return { page: getComputedStyle(document.body).backgroundColor, bars: of(".recharts-rectangle", "fill"), lines: of(".recharts-line-curve", "stroke") };
    });
    expect(new Set(fills.bars).size).toBe(2);
    for (const colour of [...fills.bars, ...fills.lines]) expect(colour).not.toBe(fills.page);
  });
});

test.describe("ResponsiveContainer", () => {
  test("should resize when its box changes", async ({ page, visit }) => {
    await visit("chart-rest/Follows");
    const bars = () => page.locator(".recharts-rectangle").evaluateAll((all) => all.map((bar) => bar.getBoundingClientRect()).map(({ width, height }) => [width, height] as const));
    const before = await bars();
    expect(before[4]![1]).toBeCloseTo(200, 0);
    await page.getByTestId("box").evaluate((box) => Object.assign((box as HTMLElement).style, { width: "800px", height: "300px" }));
    const after = await bars();
    expect(after[4]![1]).toBeCloseTo(300, 0);
    expect(after[0]![0]).toBe(Math.floor((800 / 6) * 0.8));
    expect(before[0]![0]).toBe(Math.floor((400 / 6) * 0.8));
  });
});

test("a chart without rows opens no tooltip", async ({ page, visit }) => {
  await visit("chart-rest/Empty");
  const pane = page.getByRole("status", { includeHidden: true });
  const { x, y, width, height } = (await page.getByRole("application").boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await expect(pane).toBeHidden();
  await page.getByRole("application").focus();
  await page.keyboard.press("ArrowRight");
  await expect(pane).toBeHidden();
  await expect(page.locator(".recharts-tooltip-cursor")).toBeHidden();
});
