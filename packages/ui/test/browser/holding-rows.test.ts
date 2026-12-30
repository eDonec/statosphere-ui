import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const row = (page: Page, at: number): Locator => page.locator("li:has(> output)").nth(at);
const said = (page: Page, at: number): Locator => row(page, at).locator("> output");
const button = (from: Page | Locator, name: string): Locator => from.getByRole("button", { name, exact: true });

async function grow(page: Page, count = 2): Promise<void> {
  for (let at = 0; at < count; at++) await button(page, "Add").click();
  await expect(page.locator("li:has(> output)")).toHaveCount(count);
}

test.describe("parts whose value a row holds", () => {
  let errors: string[];
  test.beforeEach(({ page }) => {
    errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("a Radio Group shows the value of its row and follows it", async ({ page, visit }) => {
    await visit("holding-rows/RadioHeld");
    await grow(page);
    const radio = (at: number, name: string): Locator => row(page, at).getByRole("radio", { name });
    await expect(radio(0, "A")).toBeChecked();
    await expect(radio(1, "B")).toBeChecked();
    await radio(1, "A").click();
    await expect(said(page, 1)).toHaveText("a");
    await expect(radio(1, "A")).toBeChecked();
    await expect(radio(0, "A")).toBeChecked();
    await button(page, "Set all").click();
    await expect(radio(0, "C")).toBeChecked();
    await expect(radio(1, "C")).toBeChecked();
  });

  test("Tabs show the panel of their row and follow it", async ({ page, visit }) => {
    await visit("holding-rows/TabsHeld");
    await grow(page);
    await expect(row(page, 0).getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "true");
    await expect(row(page, 1).getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
    await expect(row(page, 1).getByText("Text b")).toBeVisible();
    await expect(row(page, 1).getByText("Text a")).toBeHidden();
    await row(page, 1).getByRole("tab", { name: "A" }).click();
    await expect(said(page, 1)).toHaveText("a");
    await expect(row(page, 1).getByText("Text a")).toBeVisible();
    await expect(row(page, 1).getByText("Text b")).toBeHidden();
    await button(page, "Set all").click();
    await expect(row(page, 0).getByText("Text c")).toBeVisible();
    await expect(row(page, 1).getByText("Text c")).toBeVisible();
  });

  test("a Collapsible starts as its row says and follows it", async ({ page, visit }) => {
    await visit("holding-rows/CollapsibleHeld");
    await grow(page);
    await expect(row(page, 0).getByText("Hidden text")).toBeHidden();
    await expect(row(page, 1).getByText("Hidden text")).toBeVisible();
    await expect(button(row(page, 1), "More")).toHaveAttribute("aria-expanded", "true");
    await button(row(page, 1), "More").click();
    await expect(said(page, 1)).toHaveText("false");
    await expect(row(page, 1).getByText("Hidden text")).toBeHidden();
    await button(page, "Set all").click();
    await expect(row(page, 0).getByText("Hidden text")).toBeVisible();
    await expect(row(page, 1).getByText("Hidden text")).toBeVisible();
  });

  test("a Toggle Group presses what its row says and follows it", async ({ page, visit }) => {
    await visit("holding-rows/ToggleGroupHeld");
    await grow(page);
    await expect(button(row(page, 0), "A")).toHaveAttribute("aria-pressed", "true");
    await expect(button(row(page, 1), "B")).toHaveAttribute("aria-pressed", "true");
    await expect(button(row(page, 1), "A")).toHaveAttribute("aria-pressed", "false");
    await button(row(page, 1), "A").click();
    await expect(said(page, 1)).toHaveText("a");
    await expect(button(row(page, 1), "B")).toHaveAttribute("aria-pressed", "false");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(button(row(page, at), "C")).toHaveAttribute("aria-pressed", "true");
  });

  test("an Input OTP shows the code of its row and follows it", async ({ page, visit }) => {
    await visit("holding-rows/OtpHeld");
    await grow(page);
    const slots = (at: number): Locator => row(page, at).locator("[data-slot=input-otp-slot]");
    await expect(slots(0)).toHaveText(["", "", ""]);
    await expect(slots(1)).toHaveText(["1", "2", ""]);
    await row(page, 1).getByRole("textbox").focus();
    await page.keyboard.type("3");
    await expect(said(page, 1)).toHaveText("123");
    await expect(slots(1)).toHaveText(["1", "2", "3"]);
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(slots(at)).toHaveText(["9", "8", "7"]);
  });

  test("a Combobox makes its items with a function between the tags", async ({ page, visit }) => {
    await visit("holding-rows/ComboboxBetween");
    await grow(page);
    await row(page, 1).getByRole("combobox").click();
    await page.getByRole("option", { name: "Rome" }).click();
    await expect(said(page, 1)).toHaveText("Rome");
    await expect(row(page, 1).getByRole("combobox")).toHaveValue("Rome");
    await expect(said(page, 0)).toHaveText("");
  });

  test("a Select shows the value of its row and follows it", async ({ page, visit }) => {
    await visit("holding-rows/SelectHeld");
    await grow(page);
    const box = (at: number): Locator => row(page, at).getByRole("combobox");
    await expect(box(0)).toHaveText("Pick a city");
    await expect(box(0)).toHaveAttribute("data-placeholder", "");
    await expect(box(1)).toHaveText("Rome");
    await expect(box(1)).not.toHaveAttribute("data-placeholder");
    await box(1).click();
    await expect(page.getByRole("option", { name: "Rome" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("option", { name: "Paris" })).toHaveAttribute("aria-selected", "false");
    await page.getByRole("option", { name: "Paris" }).click();
    await expect(said(page, 1)).toHaveText("p");
    await expect(box(1)).toHaveText("Paris");
    await expect(said(page, 0)).toHaveText("none");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(box(at)).toHaveText("Oslo");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(box(at)).toHaveText("Pick a city");
    await button(page, "Add").click();
    await expect(box(2)).toHaveText("Rome");
  });

  test("a Select of several values shows those of its row in their order", async ({ page, visit }) => {
    await visit("holding-rows/SelectManyHeld");
    await grow(page);
    const box = (at: number): Locator => row(page, at).getByRole("combobox");
    await expect(box(0)).toHaveText("Pick cities");
    await expect(box(1)).toHaveText("Rome, Paris");
    await box(1).click();
    await page.getByRole("option", { name: "Oslo" }).click();
    await expect(said(page, 1)).toHaveText("rpo");
    await expect(box(1)).toHaveText("Rome, Paris, Oslo");
    await page.keyboard.press("Escape");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(box(at)).toHaveText("Oslo");
  });
});
