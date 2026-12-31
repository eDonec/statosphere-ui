import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const option = (page: Page, name: string) => page.getByRole("option", { name, exact: true });
const list = (page: Page) => page.getByRole("listbox");

test("initialFocus and finalFocus name the elements that take the focus", async ({ page, visit }) => {
  await visit("combobox-focus/Focused");
  await page.getByRole("combobox", { name: "Fruit" }).click();
  await expect(page.getByRole("button", { name: "Inside" })).toBeFocused();
  await option(page, "Banana").click();
  await expect(list(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Elsewhere" })).toBeFocused();
});

test("initialFocus={false} and finalFocus={false} leave the focus", async ({ page, visit }) => {
  await visit("combobox-focus/Unfocused");
  const trigger = page.getByRole("combobox", { name: "Fruit" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(list(page)).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.getByRole("combobox", { name: "Search" }).focus();
  await page.keyboard.press("Escape");
  await expect(list(page)).toBeHidden();
  await expect(trigger).not.toBeFocused();
});

test("finalFocus moves on from an input that is outside the popup", async ({ page, visit }) => {
  await visit("combobox-focus/FinalOfInput");
  await page.getByRole("combobox", { name: "Fruit" }).click();
  await expect(list(page)).toBeVisible();
  await option(page, "Apple").click();
  await expect(list(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Elsewhere" })).toBeFocused();
});

test("initialFocus takes the focus from an input that is outside the popup", async ({ page, visit }) => {
  await visit("combobox-focus/InitialOfInput");
  await page.getByRole("combobox", { name: "Fruit" }).hover();
  await page.mouse.down();
  await expect(page.getByRole("button", { name: "Inside" })).toBeFocused();
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Inside" })).toBeFocused();
  await expect(list(page)).toBeVisible();
});
