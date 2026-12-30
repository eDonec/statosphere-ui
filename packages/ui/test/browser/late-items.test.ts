import { expect, test } from "./support.ts";

test.describe("a new row whose items elsewhere stand in a list", () => {
  let errors: string[];
  test.beforeEach(({ page }) => {
    errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("the items of a list that fills later work", async ({ page, visit }) => {
    await visit("late-items/Listed");
    await page.getByRole("button", { name: "Fill" }).click();
    await page.getByPlaceholder("Listed command").fill("tw");
    await expect(page.locator("[data-slot=command-item]:visible")).toHaveText(["Second"]);
    await page.getByRole("combobox", { name: "Listed select" }).click();
    await page.getByRole("option", { name: "Third" }).click();
    await expect(page.getByRole("combobox", { name: "Listed select" })).toHaveText("Third");
  });

  test("Command keeps the values of its items and starts at the one given", async ({ page, visit }) => {
    await visit("late-items/CommandRow");
    await page.getByRole("button", { name: "Add" }).click();
    const items = page.locator("section [data-slot=command-item]");
    await expect(items.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.getByPlaceholder("Search").focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("section > output")).toHaveText("three");
    await page.getByPlaceholder("Search").fill("one");
    await expect(page.locator("section [data-slot=command-item]:visible")).toHaveText(["First"]);
    expect(await items.evaluateAll((all) => all.map((item) => (item as HTMLElement).dataset.value))).toEqual(["one", "two", "three"]);
  });

  test("Select takes the options with their values", async ({ page, visit }) => {
    await visit("late-items/SelectRow");
    await page.getByRole("button", { name: "Add" }).click();
    const box = page.getByRole("combobox", { name: "Pick" });
    await expect(box).toHaveText("Second");
    await expect.poll(() => page.locator("select[name=pick]").evaluate((store: HTMLSelectElement) => [...store.options].map((option) => option.value).toSorted())).toEqual(["one", "three", "two"]);
    await box.click();
    await expect(page.getByRole("option", { name: "Second" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("option", { name: "Third" }).click();
    await expect(box).toHaveText("Third");
    await expect(page.locator("select[name=pick]")).toHaveValue("three");
  });

  test("a menu finds its items by letter and holds the choice of a group", async ({ page, visit }) => {
    await visit("late-items/MenuRow");
    await page.getByRole("button", { name: "Add" }).click();
    await page.getByRole("button", { name: "Menu" }).press("Enter");
    await expect(page.getByRole("menuitemradio", { name: "Second" })).toBeChecked();
    await page.keyboard.press("b");
    await expect(page.getByRole("menuitem", { name: "Beta" })).toBeFocused();
  });

  test("a Navigation Menu starts with the item given", async ({ page, visit }) => {
    await visit("late-items/NavigationRow");
    await page.getByRole("button", { name: "Add" }).press("Enter");
    await expect(page.getByRole("button", { name: "Second" })).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("link", { name: "Panel two" })).toBeVisible();
    await page.getByRole("button", { name: "First" }).click();
    await expect(page.getByRole("link", { name: "Panel one" })).toBeVisible();
  });

  test("groups start with the value given and take another", async ({ page, visit }) => {
    await visit("late-items/GroupsRow");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByRole("radio", { name: "Second" })).toBeChecked();
    await expect(page.getByRole("button", { name: "Second" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("Panel two")).toBeVisible();
    await expect(page.getByText("Panel one")).toBeHidden();
    await expect(page.getByText("Text two")).toBeVisible();
    await page.getByRole("radio", { name: "Second" }).press("ArrowUp");
    await expect(page.getByRole("radio", { name: "First" })).toBeChecked();
    await page.getByRole("tab", { name: "Second" }).press("ArrowLeft");
    await expect(page.getByRole("tab", { name: "First" })).toBeFocused();
    await page.getByRole("tab", { name: "First" }).click();
    await expect(page.getByText("Panel one")).toBeVisible();
    await page.getByRole("button", { name: "First" }).click();
    await expect(page.getByRole("button", { name: "First" })).toHaveAttribute("aria-pressed", "true");
  });
});
