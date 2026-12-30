import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const row = (page: Page, at: number): Locator => page.locator("li:has(> output)").nth(at);
const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const popup = (page: Page, at: number): Locator => row(page, at).locator("[popover]").first();

test.describe("popups that a row opens", () => {
  let errors: string[];
  test.beforeEach(({ page }) => {
    errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
  });
  test.afterEach(() => expect(errors).toEqual([]));

  for (const family of ["Popover", "HoverCard", "Tooltip", "DropdownMenu"]) {
    test(`${family}: a row opens and closes its own`, async ({ page, visit }) => {
      await visit(`holding-popups/${family}Held`);
      for (let at = 0; at < 2; at++) await button(page, "Add").press("Enter");
      for (const at of [0, 1]) await expect(popup(page, at)).toBeHidden();
      await button(page, "Open the last").press("Enter");
      await expect(popup(page, 1)).toBeVisible();
      await expect(popup(page, 1)).toContainText("Popup text");
      await expect(popup(page, 0)).toBeHidden();
      await expect(row(page, 1).locator("> output")).toHaveText("true");
      await page.keyboard.press("Escape");
      await expect(popup(page, 1)).toBeHidden();
      await expect(row(page, 1).locator("> output")).toHaveText("false");
    });

    test(`${family}: a new row begins open where it says so`, async ({ page, visit }) => {
      await visit(`holding-popups/${family}First`);
      await button(page, "Add").press("Enter");
      await expect(row(page, 0)).toBeVisible();
      await expect(popup(page, 0)).toBeHidden();
      await button(page, "Add").press("Enter");
      await expect(popup(page, 1)).toBeVisible();
      await expect(popup(page, 0)).toBeHidden();
      const [box, trigger] = await Promise.all([popup(page, 1).boundingBox(), row(page, 1).locator("[data-slot$=trigger]").boundingBox()]);
      expect(Math.abs(box!.y - trigger!.y)).toBeLessThan(120);
      await page.keyboard.press("Escape");
      await expect(popup(page, 1)).toBeHidden();
    });
  }
});
