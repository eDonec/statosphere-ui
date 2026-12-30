import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const input = (page: Page) => page.getByRole("combobox", { name: "Food" });
const option = (page: Page, name: string) => page.getByRole("option", { name, exact: true });
const list = (page: Page) => page.getByRole("listbox");

test("a list that the page filters is whole again after a choice", async ({ page, visit }) => {
  await visit("combobox-filtered/ByPage");
  await input(page).click();
  await expect(page.getByRole("option")).toHaveText(["apple", "orange", "banana"]);
  await page.keyboard.type("one");
  await expect(page.getByRole("option")).toHaveText(["apple"]);
  await option(page, "apple").click();
  await expect(list(page)).toBeHidden();
  await expect(input(page)).toHaveValue("apple");
  await input(page).fill("");
  await input(page).click();
  await expect(page.getByRole("option")).toHaveText(["apple", "orange", "banana"]);
  await page.keyboard.type("zzz");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(page.getByText("No items found.")).toBeVisible();
});

test("the first of a list that the page puts in another order is highlighted", async ({ page, visit, calls }) => {
  await visit("combobox-filtered/Reordered");
  await input(page).click();
  await expect(list(page)).toBeVisible();
  await page.keyboard.type("a");
  await expect(page.locator("[role=option][data-highlighted]")).toHaveText("Zucchini");
  await expect.poll(async () => (await calls("highlighted")).at(-1)?.[0]).toBe("Zucchini");
});
