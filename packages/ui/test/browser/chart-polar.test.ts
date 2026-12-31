import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const near = (real: number, wanted: number) => expect(Math.abs(real - wanted), `${real} beside ${wanted}`).toBeLessThanOrEqual(1);
const plot = (page: Page) => page.getByRole("application").first();
const tip = (page: Page) => page.getByRole("status", { includeHidden: true }).first();

const middle = async (page: Page) => {
  const box = (await page.locator("[data-slot=chart]").first().boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const to = async (page: Page, radius: number, angle: number) => {
  const { x, y } = await middle(page);
  await page.mouse.move(x + radius * Math.cos((angle * Math.PI) / 180), y - radius * Math.sin((angle * Math.PI) / 180));
};

const rings = (page: Page, look: string) =>
  page.locator(look).evaluateAll((all) =>
    all.map((one) => {
      const { r, strokeWidth, rotate, strokeDasharray, stroke } = getComputedStyle(one);
      const [half, wide] = [Number.parseFloat(r), Number.parseFloat(strokeWidth)];
      return { inner: half - wide / 2, outer: half + wide / 2, end: -Number.parseFloat(rotate) || 0, long: Number.parseFloat(strokeDasharray), stroke };
    }),
  );

const places = (page: Page, look: string) =>
  page.locator(look).evaluateAll((all) => {
    const chart = document.querySelector("[data-slot=chart]")!.getBoundingClientRect();
    return all.map((one) => one.getBoundingClientRect()).map((box) => ({ x: box.x + box.width / 2 - chart.x, y: box.y + box.height / 2 - chart.y, text: "" }));
  });

test.describe("Polar charts", () => {
  test("a donut keeps its hole in pixels and its rim at a share of the room", async ({ page, visit }) => {
    await visit("chart-polar/Donut");
    const slices = await rings(page, ".recharts-sector");
    expect(slices).toHaveLength(4);
    for (const { inner, outer } of slices) {
      expect(inner).toBeCloseTo(60, 1);
      expect(outer).toBeCloseTo(96, 1);
    }
    expect(slices.map(({ long }) => long)).toEqual([144, 108, 72, 36]);
    expect(slices.map(({ end }) => end)).toEqual([144, 252, 324, 360]);
    expect(slices.map(({ stroke }) => stroke)).toEqual(["rgb(255, 0, 0)", "rgb(0, 128, 0)", "rgb(0, 0, 255)", "rgb(128, 128, 128)"]);
  });

  test("the radius follows the smaller side while labels keep their size and distance", async ({ page, visit }) => {
    await visit("chart-polar/DonutWide");
    for (const [width, height] of [[410, 200], [200, 400], [600, 500]] as const) {
      await page.locator("[data-slot=chart]").evaluate((one, [w, h]) => Object.assign((one as HTMLElement).style, { width: `${w}px`, height: `${h}px` }), [width, height] as const);
      const half = Math.min(width, height) / 2 - 5;
      const [first] = await rings(page, ".recharts-sector");
      expect(first!.outer).toBeCloseTo(half * 0.8, 1);
      expect(first!.inner).toBeCloseTo(60, 1);
      const label = await page.locator(".recharts-pie-label-text").first().evaluate((one) => {
        const [svg, chart] = [(one as SVGTextElement).getScreenCTM()!, document.querySelector("[data-slot=chart]")!.getBoundingClientRect()];
        return { x: svg.e - chart.x, y: svg.f - chart.y, scale: svg.a, size: getComputedStyle(one).fontSize };
      });
      expect(label.scale).toBe(1);
      expect(label.size).toBe("12px");
      near(label.x - width / 2, (half * 0.8 + 20) * Math.cos((72 * Math.PI) / 180));
      near(height / 2 - label.y, (half * 0.8 + 20) * Math.sin((72 * Math.PI) / 180));
    }
  });

  test("a stroke runs round each slice", async ({ page, visit }) => {
    await visit("chart-polar/LinedPie");
    await expect(page.locator(".polar-edge")).toHaveCount(8);
    const widths = await page.locator(".recharts-pie :is(.polar-edge, .polar-spoke)").evaluateAll((all) => all.map((one) => getComputedStyle(one).strokeWidth));
    expect(new Set(widths)).toEqual(new Set(["4px"]));
  });

  test("cells colour the slices and the legend, which has an entry for each row", async ({ page, visit }) => {
    await visit("chart-polar/Coloured");
    expect((await rings(page, ".recharts-sector")).map(({ stroke }) => stroke)).toEqual(["rgb(4, 5, 6)", "rgb(1, 2, 3)", "rgb(4, 5, 6)", "rgb(1, 2, 3)", "rgb(4, 5, 6)", "rgb(1, 2, 3)"]);
    const entries = page.locator(".recharts-legend-wrapper .rounded-\\[2px\\]");
    await expect(entries).toHaveCount(6);
    expect(await entries.evaluateAll((all) => all.map((one) => [one.parentElement!.textContent, getComputedStyle(one).backgroundColor]))).toEqual([
      ["April", "rgb(1, 2, 3)"],
      ["February", "rgb(1, 2, 3)"],
      ["January", "rgb(4, 5, 6)"],
      ["June", "rgb(1, 2, 3)"],
      ["March", "rgb(4, 5, 6)"],
      ["May", "rgb(4, 5, 6)"],
    ]);
  });

  test("a label function gets the middle of the pie", async ({ page, visit }) => {
    await visit("chart-polar/Centre");
    const box = (await page.getByTestId("centre").boundingBox())!;
    const at = await middle(page);
    near(box.x + box.width / 2, at.x);
    expect(Math.abs(box.y + box.height / 2 - at.y)).toBeLessThan(3);
    await expect(page.locator(".recharts-label-list text")).toHaveText(["chrome", "safari", "firefox", "other"]);
  });

  test("the pointer shows the slice below it and nothing in the hole", async ({ page, visit }) => {
    await visit("chart-polar/Donut");
    await to(page, 80, 60);
    await expect(tip(page)).toBeVisible();
    await expect(tip(page)).toHaveText(/Chrome\s*40/);
    await to(page, 80, 200);
    await expect(tip(page)).toHaveText(/Safari\s*30/);
    await to(page, 30, 200);
    await expect(tip(page)).toBeHidden();
    await to(page, 80, 350);
    await expect(tip(page)).toHaveText(/Other\s*10/);
    await to(page, 110, 350);
    await expect(tip(page)).toBeHidden();
  });

  test("the arrow keys walk the slices of every pie", async ({ page, visit }) => {
    await visit("chart-polar/TwoPies");
    await page.getByRole("button", { name: "Before" }).focus();
    await page.keyboard.press("Tab");
    await expect(plot(page)).toBeFocused();
    await expect(tip(page)).toHaveText(/Chrome\s*40/, { useInnerText: true });
    await expect(tip(page)).toHaveAttribute("aria-live", "polite");
    for (const text of [/Safari\s*30/, /Firefox\s*20/, /Other\s*10/, /January\s*186/, /February\s*305/]) {
      await page.keyboard.press("ArrowRight");
      await expect(tip(page)).toHaveText(text, { useInnerText: true });
    }
    await page.keyboard.press("ArrowLeft");
    await expect(tip(page)).toHaveText(/January\s*186/, { useInnerText: true });
    await page.keyboard.press("Escape");
    await expect(tip(page)).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(tip(page)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(tip(page)).toBeHidden();
    await to(page, 80, 45);
    await expect(tip(page)).toHaveText(/January\s*186/, { useInnerText: true });
    await to(page, 40, 45);
    await expect(tip(page)).toHaveText(/Chrome\s*40/, { useInnerText: true });
  });

  test("a radar puts its points on the scale of its ticks", async ({ page, visit }) => {
    await visit("chart-polar/Web");
    await expect(page.locator(".recharts-polar-radius-axis-tick-value")).toHaveText(["0", "80", "160", "240", "320"]);
    const dots = await places(page, ".recharts-radar-dot");
    expect(dots).toHaveLength(6);
    near(dots[0]!.x, 125);
    near(dots[0]!.y, 125 - (186 / 320) * 96);
    near(dots[1]!.x, 125 + (305 / 320) * 96 * Math.cos(Math.PI / 6));
    const names = await places(page, ".recharts-polar-angle-axis-tick-value");
    near(names[0]!.x, 125);
    expect(names[0]!.y).toBeLessThan(25);
    expect(names[3]!.y).toBeGreaterThan(225);
  });

  test("a radar shows the nearest row with its cursor and a dot on each web", async ({ page, visit }) => {
    await visit("chart-polar/Web");
    await to(page, 50, 25);
    await expect(tip(page)).toHaveText(/February\s*Desktop\s*305\s*Mobile\s*200/);
    await expect(page.locator(".recharts-active-dot")).toHaveCount(2);
    await expect(page.locator(".recharts-active-dot").first()).toBeVisible();
    await expect(page.locator(".recharts-tooltip-cursor")).toHaveCSS("visibility", "visible");
    await to(page, 110, 25);
    await expect(tip(page)).toBeHidden();
    await expect(page.locator(".recharts-active-dot").first()).toBeHidden();
    await page.getByRole("button", { name: "Before" }).focus();
    await page.keyboard.press("Tab");
    await expect(tip(page)).toHaveText(/January/);
    for (const month of ["February", "March", "April", "May", "June", "June"]) {
      await page.keyboard.press("ArrowRight");
      await expect(tip(page)).toHaveText(new RegExp(month));
    }
  });

  test("a legend moves the room of a radar and not its middle", async ({ page, visit }) => {
    for (const name of ["WebWithLegend", "WebWithLegendAbove"]) {
      await visit(`chart-polar/${name}`);
      const grid = (await page.locator(".recharts-polar-grid-concentric-polygon path").last().boundingBox())!;
      const at = await middle(page);
      near(grid.x + grid.width / 2, at.x);
      near(grid.y + grid.height / 2, at.y);
      const legend = (await page.locator(".recharts-legend-wrapper").boundingBox())!;
      near(grid.height, ((name === "WebWithLegend" ? 300 : 240) - legend.height) * 0.8);
    }
  });

  test("radial bars share the rings and turn with their value", async ({ page, visit }) => {
    await visit("chart-polar/Rings");
    const bars = await rings(page, ".recharts-radial-bar-sector");
    expect(bars.map(({ inner }) => Math.round(inner * 10) / 10)).toEqual([32, 52, 72, 92]);
    expect(bars.map(({ outer, inner }) => Math.round(outer - inner))).toEqual([16, 16, 16, 16]);
    expect(bars.map(({ long }) => long)).toEqual([360, 270, 180, 90]);
    await expect(page.locator(".recharts-radial-bar-background-sector")).toHaveCount(4);
    await expect(page.locator(".recharts-radial-bar-label")).toHaveText(["chrome", "safari", "firefox", "other"]);
    await to(page, 40, 300);
    await expect(tip(page)).toHaveText(/Chrome\s*40/);
    await to(page, 100, 300);
    await expect(tip(page)).toHaveText(/Other\s*10/);
    await to(page, 20, 300);
    await expect(tip(page)).toBeHidden();
    await page.getByRole("button", { name: "Before" }).focus();
    await page.keyboard.press("Tab");
    await expect(tip(page)).toHaveText(/Chrome/);
    await page.keyboard.press("ArrowRight");
    await expect(tip(page)).toHaveText(/Safari/);
  });

  test("a stack of radial bars shows the true shares", async ({ page, visit }) => {
    await visit("chart-polar/StackedRings");
    const [mobile, desktop] = await page.locator(".recharts-radial-bar-sector").evaluateAll((all) => {
      const chart = document.querySelector("[data-slot=chart]")!.getBoundingClientRect();
      return all.map((one) => one.getBoundingClientRect()).map(({ left, right, top }) => ({ left: left - chart.left - 125, right: right - chart.left - 125, top: 125 - (top - chart.top) }));
    });
    const turn = (570 / 1830) * Math.PI;
    near(mobile!.right, 107);
    expect(mobile!.left).toBeGreaterThan(83 * Math.cos(turn) - 1);
    expect(mobile!.left).toBeLessThan(107 * Math.cos(turn));
    near(desktop!.left, -107);
    near(desktop!.top, 107);
  });

  test("the domain of the angle axis makes a gauge", async ({ page, visit }) => {
    await visit("chart-polar/Gauge");
    expect((await rings(page, ".recharts-radial-bar-sector"))[0]!.long).toBe(90);
  });

  test("the tooltip stays inside the chart", async ({ page, visit }) => {
    await visit("chart-polar/Donut");
    const box = (await plot(page).boundingBox())!;
    for (const angle of [10, 80, 190, 280, 350]) {
      await to(page, 80, angle);
      await page.waitForTimeout(500);
      const pane = (await tip(page).boundingBox())!;
      expect(pane.x).toBeGreaterThanOrEqual(box.x - 0.5);
      expect(pane.y).toBeGreaterThanOrEqual(box.y - 0.5);
      expect(pane.x + pane.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
      expect(pane.y + pane.height).toBeLessThanOrEqual(box.y + box.height + 0.5);
    }
  });

  test("Arabic names stand on the side of their point", async ({ page, visit }) => {
    await visit("chart-polar/RightToLeft");
    const boxes = await page.locator(".recharts-polar-angle-axis-tick-value").evaluateAll((all) => {
      const chart = document.querySelector("[data-slot=chart]")!.getBoundingClientRect();
      return all.map((one) => one.getBoundingClientRect()).map(({ left, right }) => ({ left: left - chart.left, right: right - chart.left }));
    });
    near((boxes[0]!.left + boxes[0]!.right) / 2, 125);
    expect(boxes[1]!.left).toBeGreaterThan(210);
    expect(boxes[2]!.right).toBeLessThan(40);
    await to(page, 60, -30);
    await expect(tip(page)).toHaveText(/فبراير/);
  });

  test("without script the finished chart stands", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(`${baseURL}/chart-polar/Donut/`);
    expect((await rings(page, ".recharts-sector")).map(({ long }) => long)).toEqual([144, 108, 72, 36]);
    await page.goto(`${baseURL}/chart-polar/Web/`);
    await expect(page.locator(".recharts-polar-angle-axis-tick-value").first()).toBeVisible();
    await expect(tip(page)).toBeHidden();
    await context.close();
  });

  test("the slices open once, and not with reduced motion", async ({ page, visit }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await visit("chart-polar/Donut");
    const names = () => page.evaluate(() => document.getAnimations().map((one) => (one as CSSAnimation).animationName));
    expect(await names()).toContain("polar-open");
    await page.waitForFunction(() => document.getAnimations().length === 0);
    expect((await rings(page, ".recharts-sector")).map(({ long }) => long)).toEqual([144, 108, 72, 36]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    expect(await names()).toEqual([]);
  });

  test("new data move the slices, the web, the rings and their tooltips", async ({ page, visit }) => {
    await visit("chart-polar/Changing");
    const pie = page.locator("[data-slot=chart]").nth(0);
    const radar = page.locator("[data-slot=chart]").nth(1);
    const radial = page.locator("[data-slot=chart]").nth(2);
    await page.getByRole("button", { name: "Few" }).click();
    await expect(pie.locator(".recharts-sector")).toHaveCount(2);
    await expect(pie.locator(".recharts-pie-label-text")).toHaveText(["40", "30"]);
    await expect(radar.locator(".recharts-radar-dot")).toHaveCount(3);
    await expect(radar.locator(".recharts-polar-angle-axis-tick-value")).toHaveText(["January", "February", "March"]);
    await expect(radial.locator(".recharts-radial-bar-sector")).toHaveCount(2);
    await radar.getByRole("application").focus();
    for (const [chart, last] of [[pie, /Safari\s*30/], [radar, /March\s*Desktop\s*237/], [radial, /Safari\s*30/]] as const) {
      await chart.getByRole("application").focus();
      for (let i = 0; i < 4; i += 1) await page.keyboard.press("ArrowRight");
      await expect(chart.getByRole("status")).toHaveText(last);
    }
    await page.getByRole("button", { name: "Few" }).click();
    await expect(pie.locator(".recharts-sector")).toHaveCount(4);
    await expect(radar.locator(".recharts-radar-dot")).toHaveCount(6);
  });
});
