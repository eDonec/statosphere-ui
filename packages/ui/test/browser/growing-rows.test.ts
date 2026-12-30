import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const rows = (page: Page): Locator => page.locator("li:has(> output)");
const row = (page: Page, at: number): Locator => rows(page).nth(at);
const said = (page: Page, at: number): Locator => row(page, at).locator("output").last();
const button = (from: Page | Locator, name: string): Locator => from.getByRole("button", { name, exact: true });

async function grow(page: Page, count = 2): Promise<void> {
  for (let at = 0; at < count; at++) await button(page, "Add").click();
  await expect(rows(page)).toHaveCount(count);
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
    await expect(rows(page)).toHaveCount(1);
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
    await page
      .locator("[data-slot=popover-content]:popover-open")
      .getByRole("button", { name: /March 12/ })
      .click();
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

  test("an Accordion opens its own panel", async ({ page, visit }) => {
    await visit("growing-rows-more/AccordionRows");
    await grow(page);
    await row(page, 1).getByText("Two", { exact: true }).click();
    await expect(row(page, 1).getByText("Second text")).toBeVisible();
    await expect(row(page, 0).getByText("Second text")).toBeHidden();
    await expect(said(page, 1)).toHaveText("two");
    await row(page, 1).getByText("One", { exact: true }).click();
    await expect(row(page, 1).getByText("Second text")).toBeHidden();
    await expect(said(page, 1)).toHaveText("one");
    await expect(said(page, 0)).toHaveText("");
  });

  test("a Collapsible opens and closes", async ({ page, visit }) => {
    await visit("growing-rows-more/CollapsibleRows");
    await grow(page);
    await row(page, 1).getByText("More", { exact: true }).click();
    await expect(row(page, 1).getByText("Hidden text")).toBeVisible();
    await expect(row(page, 0).getByText("Hidden text")).toBeHidden();
    await expect(said(page, 1)).toHaveText("pressed");
    await row(page, 1).getByText("More", { exact: true }).click();
    await expect(row(page, 1).getByText("Hidden text")).toBeHidden();
  });

  test("a Command filters and selects", async ({ page, visit }) => {
    await visit("growing-rows-more/CommandRows");
    await grow(page);
    await row(page, 1).getByRole("combobox").fill("ro");
    await expect(row(page, 1).getByRole("option")).toHaveText(["Rome"]);
    await expect(row(page, 0).getByRole("option")).toHaveText(["Paris", "Rome"]);
    await page.keyboard.press("Enter");
    await expect(said(page, 1)).toHaveText("Rome");
  });

  test("a Context Menu opens under the pointer and runs its item", async ({ page, visit }) => {
    await visit("growing-rows-more/ContextMenuRows");
    await grow(page);
    await row(page, 1).getByText("Area").click({ button: "right" });
    await page.getByRole("menuitem", { name: "Back" }).click();
    await expect(said(page, 1)).toHaveText("back");
    await expect(said(page, 0)).toHaveText("");
  });

  test("a Menubar moves between its menus and runs an item", async ({ page, visit }) => {
    await visit("growing-rows-more/MenubarRows");
    await grow(page);
    await row(page, 1).getByRole("menuitem", { name: "File" }).click();
    await expect(page.getByRole("menuitem", { name: "New" })).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("menuitem", { name: "Undo" }).click();
    await expect(said(page, 1)).toHaveText("undo");
    await expect(said(page, 0)).toHaveText("");
  });

  test("a Hover Card shows the text of its row", async ({ page, visit }) => {
    await visit("growing-rows-more/HoverCardRows");
    await grow(page);
    await row(page, 1).getByRole("link", { name: "Card" }).hover();
    await expect(page.locator("[data-slot=hover-card-content]:popover-open")).toHaveText("Row 1");
  });

  test("a Navigation Menu opens and follows a link", async ({ page, visit }) => {
    await visit("growing-rows-more/NavigationRows");
    await grow(page);
    await button(row(page, 1), "Docs").click();
    await page.getByRole("link", { name: "Start" }).click();
    await expect(said(page, 1)).toHaveText("start");
    await expect(page).toHaveURL(/#start$/);
  });

  test("a Resizable moves its handle with the keyboard and the pointer", async ({ page, visit }) => {
    await visit("growing-rows-more/ResizableRows");
    await grow(page);
    const handle = row(page, 1).getByRole("separator");
    const at = async (): Promise<number> => (await handle.boundingBox())?.x ?? 0;
    const start = await at();
    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(at).toBeGreaterThan(start);
    const box = await handle.boundingBox();
    if (!box) throw new Error("the handle has no box");
    await page.mouse.move(box.x + box.width / 2, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(start - 80, box.y + 10, { steps: 4 });
    await page.mouse.up();
    await expect.poll(at).toBeLessThan(start - 40);
  });

  test("Tabs show the panel that is chosen", async ({ page, visit }) => {
    await visit("growing-rows-more/TabsRows");
    await grow(page);
    await expect(row(page, 1).getByText("Account text")).toBeVisible();
    await row(page, 1).getByRole("tab", { name: "Billing" }).click();
    await expect(row(page, 1).getByText("Billing text")).toBeVisible();
    await expect(row(page, 1).getByText("Account text")).toBeHidden();
    await expect(row(page, 0).getByText("Account text")).toBeVisible();
    await expect(said(page, 1)).toHaveText("b");
    await page.keyboard.press("ArrowLeft");
    await expect(row(page, 1).getByRole("tab", { name: "Account" })).toBeFocused();
  });

  test("a Radio Group, a Toggle Group and a Toggle choose in their row", async ({ page, visit }) => {
    await visit("growing-rows-more/ChoiceRows");
    await grow(page);
    const second = row(page, 1);
    await expect(second.getByRole("radio", { name: "Small" })).toBeChecked();
    await second.getByRole("radio", { name: "Large" }).click();
    await expect(said(page, 1)).toHaveText("l");
    await expect(row(page, 0).getByRole("radio", { name: "Small" })).toBeChecked();
    await button(second, "Bold").click();
    await expect(said(page, 1)).toHaveText("bold");
    await button(second, "Star").click();
    await expect(said(page, 1)).toHaveText("toggle true");
    await expect(button(second, "Star")).toHaveAttribute("aria-pressed", "true");
    await expect(said(page, 0)).toHaveText("");
  });

  test("a Slider moves with the keyboard and tells its row", async ({ page, visit }) => {
    await visit("growing-rows-more/SliderRows");
    await grow(page);
    const thumb = row(page, 1).getByRole("slider");
    await thumb.focus();
    await page.keyboard.press("ArrowRight");
    await expect(thumb).toHaveValue("51");
    await expect(said(page, 1)).toHaveText("51");
    await expect(row(page, 0).getByRole("slider")).toHaveValue("50");
  });

  test("Input OTP, Input Group, Textarea and Native Select tell their row", async ({ page, visit }) => {
    await visit("growing-rows-more/FieldRows");
    await grow(page);
    const second = row(page, 1);
    await second.getByRole("textbox", { name: "Code" }).focus();
    await page.keyboard.type("123");
    await expect(said(page, 1)).toHaveText("123");
    await expect(second.getByRole("textbox", { name: "Note" })).toHaveValue("123");
    await expect(second.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "30");
    await second.getByRole("textbox", { name: "Site" }).fill("a.dev");
    await expect(said(page, 1)).toHaveText("a.dev");
    await second.getByRole("combobox", { name: "Unit" }).selectOption("kg");
    await expect(second.getByRole("textbox", { name: "Note" })).toHaveValue("kg");
    await expect(said(page, 0)).toHaveText("");
  });
});
