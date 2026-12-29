import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const list = (page: Page): Locator => page.getByRole("listbox");
const option = (page: Page, name: string): Locator => page.getByRole("option", { name, exact: true });
const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });

test.describe("rows that the page changes", () => {
  test("a controlled Select whose value leaves the list asks for null and has nothing selected", async ({ page, visit, calls }) => {
    await visit("changing-rows/SelectRemoved");
    const trigger = page.getByRole("combobox");
    await expect(trigger).toHaveText("c");
    await button(page, "Remove c").click();
    await expect.poll(() => calls("value")).toEqual([[null]]);
    await trigger.click();
    await expect(list(page)).toBeVisible();
    await expect(page.locator("[role=option][aria-selected=true]")).toHaveCount(0);
  });

  test("a controlled Select falls back to null when both the choice and the first value leave", async ({ page, visit }) => {
    await visit("changing-rows/SelectRemoved");
    const trigger = page.getByRole("combobox");
    await trigger.click();
    await option(page, "b").click();
    await expect(trigger).toHaveText("b");
    await button(page, "Remove c").click();
    await button(page, "Remove b").click();
    await expect(trigger).toHaveText("");
  });

  for (const [press, how] of [
    ["Replace", "after the value is reset and the rows are replaced"],
    ["Replace and open", "when it is reset, replaced and opened together"],
    ["Replace, keep and open", "when a value that is gone stays and it is opened"],
  ] as const)
    test(`a Select over its trigger starts at the top ${how}`, async ({ page, visit }) => {
      await visit("changing-rows/SelectReplaced");
      const trigger = page.getByRole("combobox");
      await trigger.click();
      await option(page, "a-35").click();
      await expect(list(page)).toHaveCount(0);
      await button(page, press).click();
      if (press === "Replace") await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await settled(page);
      await expect.poll(() => list(page).evaluate((element) => element.scrollTop)).toBe(0);
      const [row, popup] = [await option(page, "b-0").boundingBox(), await page.locator("[data-slot=select-content]").boundingBox()];
      expect(row!.y).toBeGreaterThanOrEqual(popup!.y);
    });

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

  test("the first row of the new order is highlighted", async ({ page, visit, calls }) => {
    await visit("changing-rows/ComboboxReversed");
    await page.getByRole("combobox").click();
    await expect(list(page)).toBeVisible();
    await page.keyboard.type("a");
    await expect.poll(async () => (await calls("highlight")).at(-1)).toEqual(["Zucchini"]);
  });
});
