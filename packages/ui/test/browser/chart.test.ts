import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const plot = (page: Page) => page.getByRole("application", { name: "Desktop, Mobile" });
const tip = (page: Page) => page.getByRole("status", { includeHidden: true });
const labels = (page: Page) => page.locator(".recharts-cartesian-axis-tick").evaluateAll((all) => all.filter((one) => +getComputedStyle(one).opacity > 0.5).map((one) => one.textContent));

test.describe("Chart", () => {
  test("bars have whole widths and stand 4 px apart", async ({ page, visit }) => {
    await visit("chart/Grouped");
    const bars = await page.locator(".recharts-rectangle").evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ x, width }) => ({ x, width })));
    expect(bars).toHaveLength(8);
    for (const { width } of bars) expect(width).toBeCloseTo(38, 1);
    expect(bars[4]!.x - bars[0]!.x).toBeCloseTo(42, 1);
    expect(bars[1]!.x - bars[0]!.x).toBeCloseTo(100, 1);
  });

  test("a stacked bar stands on the one below", async ({ page, visit }) => {
    await visit("chart/Stacked");
    const bars = await page.locator(".recharts-rectangle").evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
    for (let at = 0; at < 4; at += 1) expect(bars[4 + at]!.bottom).toBeCloseTo(bars[at]!.top, 1);
  });

  test("the pointer shows the nearest row, and leaving hides it", async ({ page, visit }) => {
    await visit("chart/Grouped");
    const box = (await plot(page).boundingBox())!;
    await page.mouse.move(box.x + 150, box.y + 40);
    await expect(tip(page)).toBeVisible();
    await expect(tip(page)).toHaveText(/February\s*Desktop\s*305\s*Mobile\s*200/);
    await expect(tip(page)).toHaveAttribute("aria-live", "off");
    await page.mouse.move(box.x + 390, box.y + 40);
    await expect(tip(page)).toHaveText(/April/);
    const place = (await tip(page).boundingBox())!;
    expect(place.x + place.width).toBeLessThanOrEqual(box.x + box.width);
    await page.mouse.move(0, 0);
    await expect(tip(page)).toBeHidden();
  });

  test("the keyboard moves through the rows and announces them", async ({ page, visit }) => {
    await visit("chart/Grouped");
    await page.getByRole("button", { name: "Before" }).focus();
    await page.keyboard.press("Tab");
    await expect(plot(page)).toBeFocused();
    await expect(tip(page)).toBeVisible();
    await expect(tip(page)).toHaveText(/January/);
    await expect(tip(page)).toHaveAttribute("aria-live", "polite");
    await page.keyboard.press("ArrowLeft");
    await expect(tip(page)).toHaveText(/January/);
    for (const month of ["February", "March", "April", "April"]) {
      await page.keyboard.press("ArrowRight");
      await expect(tip(page)).toHaveText(new RegExp(month));
    }
    await page.keyboard.press("Escape");
    await expect(tip(page)).toBeHidden();
    await page.keyboard.press("ArrowLeft");
    await expect(tip(page)).toHaveText(/March/);
    await expect(tip(page)).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(tip(page)).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(tip(page)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "After" })).toBeFocused();
    await expect(tip(page)).toBeHidden();
    await page.keyboard.press("Shift+Tab");
    await expect(tip(page)).toHaveText(/March/);
  });

  test("a chart has the name it is given, and without a tooltip is a picture", async ({ page, visit }) => {
    await visit("chart/Named");
    await expect(page.getByRole("application", { name: "Visitors" })).toHaveCount(1);
    await visit("chart/WithoutTooltip");
    await expect(page.getByRole("img", { name: "Desktop" })).toHaveCount(1);
  });

  test("a tooltip that opens again does not come from its old place", async ({ page, visit }) => {
    await visit("chart/Grouped");
    const box = (await plot(page).boundingBox())!;
    const place = () => tip(page).evaluate((one) => one.getBoundingClientRect().x);
    await page.mouse.move(box.x + 20, box.y + 40);
    await expect(tip(page)).toBeVisible();
    await page.waitForTimeout(500);
    await page.mouse.move(0, 0);
    await expect(tip(page)).toBeHidden();
    await page.mouse.move(box.x + 250, box.y + 40);
    const first = await place();
    await page.waitForTimeout(500);
    expect(Math.abs((await place()) - first)).toBeLessThan(1);
  });

  test("labels keep their gap without script", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL}/chart/Changing/`);
    const boxes = await page.locator(".recharts-cartesian-axis-tick").evaluateAll((all) => all.filter((one) => +getComputedStyle(one).opacity > 0.5).map((one) => one.getBoundingClientRect()).map(({ left, right }) => ({ left, right })));
    expect(boxes.length).toBeGreaterThan(3);
    boxes.slice(1).forEach(({ left }, at) => expect(left - boxes[at]!.right).toBeGreaterThanOrEqual(20));
    await context.close();
  });

  test("new data move the curves, the labels and the tooltip", async ({ page, visit }) => {
    await visit("chart/Changing");
    const line = page.locator(".recharts-area-curve").first();
    const before = await line.getAttribute("d");
    expect((await labels(page)).at(-1)).toBe("Day 60");
    await page.getByRole("button", { name: "Five" }).click();
    await expect(line).not.toHaveAttribute("d", before!);
    expect(await labels(page)).toEqual(["Day 57", "Day 58", "Day 59", "Day 60"]);
    await page.keyboard.press("Tab");
    await page.getByRole("application").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tip(page)).toHaveText(/On Day 57/);
    await expect(page.locator(".recharts-active-dot").first()).toBeVisible();
    await expect(page.locator(".recharts-tooltip-cursor")).toBeVisible();
  });
});
