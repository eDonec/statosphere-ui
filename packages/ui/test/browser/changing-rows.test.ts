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

  test("the first row of the new order is highlighted", async ({ page, visit, calls }) => {
    await visit("changing-rows/ComboboxReversed");
    await page.getByRole("combobox").click();
    await expect(list(page)).toBeVisible();
    await page.keyboard.type("a");
    await expect.poll(async () => (await calls("highlight")).at(-1)).toEqual(["Zucchini"]);
  });

  const load = (page: Page) => page.evaluate(() => dispatchEvent(new Event("change-rows")));

  test("a Combobox whose rows come after it opened compares only items that are there", async ({ page, visit, calls }) => {
    await visit("changing-rows/ComboboxLoaded");
    await page.getByRole("combobox").click();
    await load(page);
    await option(page, "Canada").hover();
    await expect(option(page, "Canada")).toHaveAttribute("data-highlighted", "");
    await page.keyboard.press("ArrowDown");
    await expect(option(page, "United States")).toHaveAttribute("data-highlighted", "");
    const compared = await calls("compare");
    expect(compared.length).toBeGreaterThan(0);
    for (const [item, value] of compared) {
      expect(item).toEqual({ code: expect.any(String), label: expect.any(String) });
      expect(value).toEqual({ code: "ca", label: "Canada" });
    }
  });

  test("a Combobox with its field inside keeps rows that came late after a choice", async ({ page, visit }) => {
    await visit("changing-rows/ComboboxLoadedInside");
    const trigger = page.getByText("Open", { exact: true });
    await trigger.click();
    await load(page);
    await option(page, "Canada").hover();
    await expect(option(page, "Canada")).toHaveAttribute("data-highlighted", "");
    await option(page, "Canada").click();
    await expect(list(page)).toBeHidden();
    await trigger.click();
    await expect(option(page, "Canada")).toBeVisible();
    await expect(option(page, "United States")).toBeVisible();
  });

  test("an open Combobox whose rows all go says that there are none", async ({ page, visit }) => {
    await visit("changing-rows/ComboboxEmptied");
    await expect(page.getByRole("option")).toHaveCount(2);
    await load(page);
    await expect(page.getByRole("option")).toHaveCount(0);
    await expect(page.getByText("None", { exact: true })).toBeVisible();
  });

  test("a Combobox with rows and no items shows them all again after a choice", async ({ page, visit }) => {
    await visit("changing-rows/ComboboxRowsOnly");
    const field = page.getByRole("combobox");
    await field.click();
    await option(page, "Apple").click();
    await expect(list(page)).toBeHidden();
    await field.click();
    await expect(list(page)).toBeVisible();
    await expect(option(page, "Banana")).toBeVisible();
  });

  test("the text of a Combobox follows the new name of its value", async ({ page, visit }) => {
    await visit("changing-rows/ComboboxRenamed");
    const field = page.getByRole("combobox");
    await expect(field).toHaveValue("Apple");
    await button(page, "Rename").click();
    await expect(field).toHaveValue("Apricot");
    await button(page, "Rename again").click();
    await expect(field).toHaveValue("Ambrosia");
  });

  test("the text of a trigger follows a new name of the row, a row that came later, and no value", async ({ page, visit }) => {
    await visit("changing-rows/ComboboxRenamedInside");
    const trigger = page.getByRole("combobox", { name: "Fruit" });
    await expect(trigger).toHaveText("Apple");
    await button(page, "Rename").click();
    await expect(trigger).toHaveText("Apricot");
    await button(page, "Choose c").click();
    await expect(trigger).toHaveText("Cherry");
    await button(page, "Clear").click();
    await expect(trigger).toHaveText("");
  });

  test("a value that is its own text stays in the field while its rows come and go", async ({ page, visit }) => {
    await visit("changing-rows/ComboboxTextLate");
    const field = page.getByRole("combobox");
    await expect(field).toHaveValue("banana");
    for (const [press, count] of [["Load", 3], ["Load one", 1]] as const) {
      await button(page, press).click();
      await expect(page.locator("[role=option]")).toHaveCount(count);
      await expect(field).toHaveValue("banana");
    }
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
});
