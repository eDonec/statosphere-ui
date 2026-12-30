import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const row = (page: Page, at: number): Locator => page.getByRole("listitem").nth(at);
const said = (page: Page, at: number): Locator => row(page, at).locator("output").last();
const button = (from: Page | Locator, name: string): Locator => from.getByRole("button", { name, exact: true });

async function grow(page: Page, count = 2): Promise<void> {
  for (let at = 0; at < count; at++) await button(page, "Add").click();
  await expect(page.getByRole("listitem")).toHaveCount(count);
}

test.describe("parts in rows that the page adds", () => {
  let errors: string[];
  test.beforeEach(({ page }) => {
    errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("a Select opens, takes a choice and shows its label", async ({ page, visit }) => {
    await visit("growing-rows/SelectRows");
    await grow(page);
    const trigger = row(page, 1).getByRole("combobox");
    await expect(trigger).toHaveText("City");
    await trigger.click();
    await page.getByRole("option", { name: "Rome" }).click();
    await expect(trigger).toHaveText("Rome");
    await expect(said(page, 1)).toHaveText("r");
    await expect(said(page, 0)).toHaveText("");
    await button(page, "Remove first").click();
    await expect(row(page, 0).getByRole("combobox")).toHaveText("Rome");
    await row(page, 0).getByRole("combobox").click();
    await page.getByRole("option", { name: "Paris" }).click();
    await expect(said(page, 0)).toHaveText("p");
  });

  test("a Combobox filters and takes a choice", async ({ page, visit }) => {
    await visit("growing-rows/ComboboxRows");
    await grow(page);
    const input = row(page, 1).getByRole("combobox");
    await input.click();
    await input.pressSequentially("ro");
    await expect(page.getByRole("option")).toHaveText(["Rome"]);
    await page.getByRole("option", { name: "Rome" }).click();
    await expect(input).toHaveValue("Rome");
    await expect(said(page, 1)).toHaveText("Rome");
    await expect(said(page, 0)).toHaveText("");
  });

  test("a Dropdown Menu checks, picks and removes its own row", async ({ page, visit }) => {
    await visit("growing-rows/MenuRows");
    await grow(page);
    await button(row(page, 1), "Actions").click();
    await page.getByRole("menuitemcheckbox", { name: "On" }).click();
    await expect(said(page, 1)).toHaveText("1 true left");
    await page.getByRole("menuitemradio", { name: "Right" }).click();
    await expect(said(page, 1)).toHaveText("1 true right");
    await expect(said(page, 0)).toHaveText("0 false left");
    await page.keyboard.press("Escape");
    await button(row(page, 0), "Actions").click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await expect(said(page, 0)).toHaveText("1 true right");
  });

  test("a Popover opens and edits its row", async ({ page, visit }) => {
    await visit("growing-rows/PopoverRows");
    await grow(page);
    await button(row(page, 1), "Edit").click();
    const field = page.getByRole("textbox", { name: "Name" });
    await expect(field).toHaveValue("start");
    await field.fill("edited");
    await expect(said(page, 1)).toHaveText("edited");
    await expect(said(page, 0)).toHaveText("start");
    await page.keyboard.press("Escape");
    await expect(field).toBeHidden();
  });

  test("a date picker sets the date of its row", async ({ page, visit }) => {
    await visit("growing-rows/DateRows");
    await grow(page);
    await button(row(page, 1), "Pick a date").click();
    await page.locator("[data-slot=popover-content]:popover-open").getByRole("button", { name: /March 12/ }).click();
    await expect(said(page, 1)).toHaveText("2026-03-12");
    await expect(said(page, 0)).toHaveText("none");
  });

  test("a Dialog opens with the text of its row and saves", async ({ page, visit }) => {
    await visit("growing-rows/DialogRows");
    await grow(page);
    await button(row(page, 1), "Edit").click();
    const dialog = page.getByRole("dialog", { name: "Row 1" });
    await expect(dialog).toContainText("new");
    await button(dialog, "Save").click();
    await expect(dialog).toBeHidden();
    await expect(said(page, 1)).toHaveText("saved");
    await expect(said(page, 0)).toHaveText("new");
  });

  for (const [name, role, open] of [
    ["Dialog", "dialog", "dialog"],
    ["Sheet", "dialog", "sheet"],
    ["Drawer", "dialog", "drawer"],
    ["Alert", "alertdialog", "alert"],
  ] as const)
    test(`a ${name} whose row holds \`open\` opens and closes`, async ({ page, visit }) => {
      await visit("growing-rows/OpenRows");
      await grow(page);
      await button(row(page, 1), name).click();
      const popup = page.getByRole(role, { name: `${name} 1` });
      await expect(popup).toBeVisible();
      await expect(page.locator("output").nth(1)).toHaveText(open);
      if (name === "Alert") await button(popup, "Go on").click();
      else await page.keyboard.press("Escape");
      await expect(popup).toBeHidden();
      await expect(said(page, 1)).toHaveText("closed");
      await expect(said(page, 0)).toHaveText("closed");
    });

  test("the page opens the Dialog of one row", async ({ page, visit }) => {
    await visit("growing-rows/OpenRows");
    await grow(page);
    await button(row(page, 1), "From outside").click();
    await expect(page.getByRole("dialog", { name: "Dialog 1" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(said(page, 1)).toHaveText("closed");
  });

  test("Checkbox, Switch, Input and Tooltip follow their row", async ({ page, visit }) => {
    await visit("growing-rows/ControlRows");
    await grow(page);
    const second = row(page, 1);
    await second.getByRole("checkbox").click();
    await second.getByRole("switch").click();
    await second.getByRole("textbox").fill("typed");
    await expect(said(page, 1)).toHaveText("true false typed");
    await expect(said(page, 0)).toHaveText("false true a");
    await button(second, "Hover").hover();
    await expect(page.locator("[data-slot=tooltip-content]:popover-open")).toHaveText("typed");
  });
});
