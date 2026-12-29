import { expect, type Page, test } from "@playwright/test";

test.use({ viewport: { width: 1400, height: 1000 }, timezoneId: "Europe/Paris" });

const preview = (page: Page, name: string) => page.locator(`[data-preview="${name}"]`).first();
const day = (page: Page, name: RegExp) => page.getByRole("gridcell").getByRole("button", { name });

test.describe("the date pickers", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-03-10T12:00:00"));
    await page.goto("/docs/components/date-picker/");
  });

  test("write the day that is picked, and clear it", async ({ page }) => {
    const trigger = preview(page, "date-picker-demo").getByRole("button").first();
    await expect(trigger).toHaveText("Pick a date");
    await trigger.click();
    await day(page, /March 18th, 2026/).click();
    await expect(trigger).toHaveText("March 18th, 2026");
    await expect(trigger).toHaveAttribute("data-empty", "false");
    await day(page, /March 18th, 2026/).click();
    await expect(trigger).toHaveText("Pick a date");
  });

  test("write both ends of a range", async ({ page }) => {
    const trigger = preview(page, "date-picker-range").getByRole("button").first();
    await expect(trigger).toHaveText("Jan 20, 2026 - Feb 09, 2026");
    await trigger.click();
    await day(page, /January 25th, 2026/).click();
    await expect(trigger).toHaveText("Jan 20, 2026 - Jan 25, 2026");
  });
});
