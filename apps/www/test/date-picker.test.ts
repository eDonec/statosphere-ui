import { expect, type Page, test } from "@playwright/test";

test.use({ viewport: { width: 1400, height: 1000 }, timezoneId: "Europe/Paris", locale: "en-US" });

const preview = (page: Page, name: string) => page.locator(`[data-preview="${name}"]`).first();
const day = (page: Page, name: RegExp) => page.getByRole("gridcell").getByRole("button", { name });
const pick = async (page: Page, name: RegExp) => {
  await page.locator("[data-slot=popover-content]:popover-open").evaluate((popup) => Promise.allSettled(popup.getAnimations({ subtree: true }).map(({ finished }) => finished)));
  await day(page, name).click();
};

test.describe("the date pickers", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-03-10T12:00:00"));
    await page.goto("/docs/components/date-picker/");
  });

  test("write the day that is picked, and clear it", async ({ page }) => {
    const trigger = preview(page, "date-picker-demo").getByRole("button").first();
    await expect(trigger).toHaveText("Pick a date");
    await trigger.click();
    await pick(page, /March 18th, 2026/);
    await expect(trigger).toHaveText("March 18th, 2026");
    await expect(trigger).toHaveAttribute("data-empty", "false");
    await pick(page, /March 18th, 2026/);
    await expect(trigger).toHaveText("Pick a date");
  });

  test("write both ends of a range", async ({ page }) => {
    const trigger = preview(page, "date-picker-range").getByRole("button").first();
    await expect(trigger).toHaveText("Jan 20, 2026 - Feb 09, 2026");
    await trigger.click();
    await pick(page, /January 25th, 2026/);
    await expect(trigger).toHaveText("Jan 20, 2026 - Jan 25, 2026");
  });

  test("of birth: closes on the choice, and opens again at its month", async ({ page }) => {
    const trigger = preview(page, "date-picker-dob").getByRole("button").first();
    await expect(trigger).toHaveText("Select date");
    await trigger.click();
    await page.getByRole("combobox", { name: "Choose the Year" }).selectOption("1990");
    await pick(page, /March 18th, 1990/);
    await expect(page.getByRole("grid")).toBeHidden();
    await expect(trigger).toHaveText("3/18/1990");
    await trigger.click();
    await expect(page.getByRole("grid", { name: "March 1990" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("grid")).toBeHidden();
  });

  test("with an input: the text and the calendar follow each other", async ({ page }) => {
    const input = preview(page, "date-picker-input").getByRole("textbox");
    await expect(input).toHaveValue("June 01, 2025");
    await input.press("ArrowDown");
    await expect(page.getByRole("grid", { name: "June 2025" })).toBeVisible();
    await pick(page, /June 12th, 2025/);
    await expect(page.getByRole("grid")).toBeHidden();
    await expect(input).toHaveValue("June 12, 2025");
    await input.fill("August 04, 2025");
    await input.press("ArrowDown");
    await expect(page.getByRole("grid", { name: "August 2025" })).toBeVisible();
    await expect(page.getByRole("gridcell", { selected: true })).toHaveText("4");
  });

  test("in natural language: reads the words from the day of the visitor", async ({ page }) => {
    const picker = preview(page, "date-picker-natural-language");
    await expect(picker.getByText("March 12, 2026")).toBeVisible();
    await picker.getByRole("textbox").fill("tomorrow");
    await expect(picker.getByText("March 11, 2026")).toBeVisible();
    await picker.getByRole("textbox").fill("nonsense");
    await expect(picker.getByText("March 11, 2026")).toBeVisible();
    await picker.getByRole("textbox").press("ArrowDown");
    await pick(page, /March 20th, 2026/);
    await expect(picker.getByRole("textbox")).toHaveValue("March 20, 2026");
    await expect(page.getByRole("grid")).toBeHidden();
  });

  test("with a time: closes on the choice", async ({ page }) => {
    const trigger = preview(page, "date-picker-time").getByRole("button").first();
    await trigger.click();
    await pick(page, /March 18th, 2026/);
    await expect(trigger).toHaveText("March 18th, 2026");
    await expect(page.getByRole("grid")).toBeHidden();
  });
});
