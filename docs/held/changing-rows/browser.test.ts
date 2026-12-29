import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const list = (page: Page): Locator => page.getByRole("listbox");
const option = (page: Page, name: string): Locator => page.getByRole("option", { name, exact: true });
const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });

test.describe("rows that the page changes", () => {
  test("a Combobox that the page filters shows all rows again after a choice", async ({ page, visit }) => {
    await visit("changing-rows/ComboboxFiltered");
    const field = page.getByRole("combobox");
    await field.click();
    await page.keyboard.type("one");
    await expect(option(page, "orange")).toHaveCount(0);
    await option(page, "apple").click();
    await expect(list(page)).toHaveCount(0);
    await field.click();
    await expect(option(page, "orange")).toBeVisible();
  });
});
