import { expect, type Page, test } from "@playwright/test";
import { CHARTS, SITES, type SiteName } from "./pages.ts";

const heightOf = (page: Page) => page.locator('[data-slot="chart"]').evaluate((chart) => chart.getBoundingClientRect().height);

for (const name of Object.keys(SITES) as SiteName[]) {
  test.describe(`${name} > a chart of the gallery that the CLI installed`, () => {
    let faults: string[];

    test.beforeEach(async ({ page }) => {
      faults = [];
      page.on("pageerror", ({ message }) => faults.push(message));
      page.on("console", (message) => message.type() === "error" && faults.push(message.text()));
      page.on("response", (response) => response.status() >= 400 && faults.push(`${response.status()} ${response.url()}`));
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto(`${process.env[`LOOK_${name}`]}/charts/chart-area-interactive/`);
      await page.waitForLoadState("networkidle");
    });

    test.afterEach(() => {
      expect(faults).toEqual([]);
    });

    test("is drawn at the size that the page gives it", async ({ page }) => {
      expect(await heightOf(page)).toBe(250);
      const chart = (await page.locator('[data-slot="chart"]').boundingBox())!;
      for (const area of await page.locator(".recharts-area").all()) {
        const box = (await area.boundingBox())!;
        expect(box.width).toBeGreaterThan(chart.width * 0.9);
        expect(box.height).toBeGreaterThan(chart.height * 0.6);
      }
      const colours = await page.locator(".recharts-area-curve").evaluateAll((lines) => lines.map((line) => getComputedStyle(line).stroke));
      expect(colours).toHaveLength(2);
      expect(new Set(colours).size).toBe(2);
      expect(colours).not.toContain("none");
      const seen = await page.locator(".recharts-cartesian-axis-tick").evaluateAll((ticks) => ticks.filter((tick) => Number(getComputedStyle(tick).opacity) > 0.5).length);
      expect(seen).toBeGreaterThan(5);
      expect(seen).toBeLessThan(40);
    });

    test("shows its tooltip under the pointer and with the arrow keys", async ({ page }) => {
      const tooltip = page.locator(".recharts-tooltip-wrapper");
      await expect(tooltip).toBeHidden();
      const layer = page.getByRole("application");
      const box = (await layer.boundingBox())!;
      await page.mouse.move(box.x + 1, box.y + box.height / 2);
      await expect(tooltip).toBeVisible();
      await expect(tooltip).toContainText("Apr 1");
      await expect(tooltip).toContainText("222");
      await page.mouse.move(0, 0);
      await expect(tooltip).toBeHidden();
      await page.locator('[data-slot="select-trigger"]').focus();
      await page.keyboard.press("Tab");
      await expect(layer).toBeFocused();
      await expect(tooltip).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect(tooltip).toContainText("Apr 2");
      await page.keyboard.press("Escape");
      await expect(tooltip).toBeHidden();
    });

    test("draws the days that its list asks for", async ({ page }) => {
      const line = page.locator(".recharts-area-curve").first();
      const before = await line.getAttribute("d");
      await page.locator('[data-slot="select-trigger"]').click();
      const list = page.locator('[data-slot="select-content"]:popover-open');
      await expect(list).toBeVisible();
      const trigger = (await page.locator('[data-slot="select-trigger"]').boundingBox())!;
      const box = (await list.boundingBox())!;
      expect(Math.abs(box.y - trigger.y)).toBeLessThan(120);
      await page.getByRole("option", { name: "Last 7 days" }).click();
      await expect(line).not.toHaveAttribute("d", before!);
      await expect(page.locator(".recharts-cartesian-axis-tick")).toHaveCount(8);
      await expect(page.locator(".recharts-cartesian-axis-tick").first()).toHaveText("Jun 23");
    });
  });

  for (const [chart, marks] of Object.entries(CHARTS))
    test(`${name} > ${chart} that the CLI installed is drawn whole, answers the pointer and has no error`, async ({ page }) => {
      const faults: string[] = [];
      page.on("pageerror", ({ message }) => faults.push(message));
      page.on("console", (message) => message.type() === "error" && faults.push(message.text()));
      const answer = await page.goto(`${process.env[`LOOK_${name}`]}/charts/${chart}/`);
      expect(answer?.status()).toBe(200);
      await page.waitForLoadState("networkidle");
      expect(faults).toEqual([]);
      for (const [mark, count] of Object.entries(marks)) {
        const drawn = page.locator(`[data-slot="chart"] ${mark}`);
        await expect(drawn).toHaveCount(count);
        for (const { width, height } of await drawn.evaluateAll((all) => all.map((one) => one.getBoundingClientRect().toJSON()))) expect(width + height, mark).toBeGreaterThan(1);
      }
      const box = (await page.locator('[data-slot="chart"]').boundingBox())!;
      await page.mouse.move(box.x + box.width * 0.42, box.y + box.height * 0.35);
      await expect(page.locator(".recharts-tooltip-wrapper")).toBeVisible();
      await expect(page.locator(".recharts-tooltip-wrapper")).toContainText(/\d/);
      expect(faults).toEqual([]);
    });
}
