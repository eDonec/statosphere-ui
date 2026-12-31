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
    await expect(row(page, 2).locator("[popover]")).toBeHidden();
    await button(page, "Add").press("Enter");
    await expect(row(page, 3).locator("[popover]")).toBeVisible();
    await expect(row(page, 2).locator("[popover]")).toBeHidden();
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

  test("a Combobox shows the value of its row, follows it and starts open where the row says so", async ({ page, visit }) => {
    await visit("holding-rows/ComboboxHeld");
    await grow(page);
    const field = (at: number): Locator => row(page, at).getByRole("combobox");
    await expect(field(0)).toHaveValue("");
    await expect(field(1)).toHaveValue("Rome");
    await expect(row(page, 0).locator("[data-slot=combobox-clear]")).toBeHidden();
    await expect(row(page, 1).locator("[data-slot=combobox-clear]")).toBeVisible();
    await field(1).click();
    await expect(page.getByRole("option", { name: "Rome" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("option", { name: "Paris" })).toHaveAttribute("aria-selected", "false");
    await page.getByRole("option", { name: "Paris" }).click();
    await expect(said(page, 1)).toHaveText("p");
    await expect(field(1)).toHaveValue("Paris");
    await expect(said(page, 0)).toHaveText("none");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(field(at)).toHaveValue("Oslo");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(field(at)).toHaveValue("");
    await button(page, "Add").press("Enter");
    await expect(row(page, 2).locator("[popover]")).toBeVisible();
    await expect(field(2)).toHaveValue("Rome");
    await expect(row(page, 1).locator("[popover]")).toBeHidden();
  });

  test("a Combobox with a button shows the text of its row and follows it", async ({ page, visit }) => {
    await visit("holding-rows/ComboboxTextHeld");
    await grow(page);
    const box = (at: number): Locator => row(page, at).locator("[data-slot=combobox-trigger]");
    await expect(box(0)).toHaveText("Pick a city");
    await expect(box(0)).toHaveAttribute("data-placeholder", "");
    await expect(box(1)).toHaveText("Rome");
    await expect(box(1)).not.toHaveAttribute("data-placeholder");
    await box(1).click();
    await page.getByRole("option", { name: "Paris" }).click();
    await expect(said(page, 1)).toHaveText("Paris");
    await expect(box(1)).toHaveText("Paris");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(box(at)).toHaveText("Oslo");
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(box(at)).toHaveText("Pick a city");
  });

  test("a Combobox in a row draws its chips", async ({ page, visit }) => {
    await visit("holding-rows/ComboboxChipsBetween");
    await grow(page);
    const chips = (at: number): Locator => row(page, at).locator("[data-chip]");
    for (const at of [0, 1]) await expect(chips(at)).toHaveText(["Rome"]);
    await row(page, 1).getByRole("combobox").click();
    await page.getByRole("option", { name: "Oslo" }).click();
    await expect(said(page, 1)).toHaveText("Rome Oslo");
    await expect(chips(1)).toHaveText(["Rome", "Oslo"]);
    await expect(chips(0)).toHaveText(["Rome"]);
    await page.keyboard.press("Escape");
    await page.keyboard.press("ArrowLeft");
    await expect(chips(1).last()).toBeFocused();
    await page.keyboard.press("Delete");
    await expect(chips(1)).toHaveText(["Rome"]);
  });

  test("an Accordion opens the item of its row and follows it", async ({ page, visit }) => {
    await visit("holding-rows/AccordionHeld");
    await grow(page);
    const text = (at: number, name: string): Locator => row(page, at).getByText(`Text ${name}`);
    for (const name of ["a", "b"]) await expect(text(0, name)).toBeHidden();
    await expect(text(1, "b")).toBeVisible();
    await expect(text(1, "a")).toBeHidden();
    await row(page, 1).locator("summary").first().click();
    await expect(said(page, 1)).toHaveText("a");
    await expect(text(1, "a")).toBeVisible();
    await expect(text(1, "b")).toBeHidden();
    await row(page, 1).locator("summary").first().click();
    await expect(said(page, 1)).toHaveText("");
    await expect(text(1, "a")).toBeHidden();
    await button(page, "Set all").click();
    for (const at of [0, 1]) await expect(text(at, "a")).toBeVisible();
  });

  test("an Accordion item tells of a change, and not that it begins open", async ({ page, visit }) => {
    await visit("holding-rows/AccordionTold");
    await grow(page);
    await expect(row(page, 1).getByText("Text a")).toBeVisible();
    await page.waitForTimeout(300);
    for (const at of [0, 1]) await expect(said(page, at)).toHaveText("");
    for (const at of [0, 1]) await row(page, at).locator("summary").click();
    await expect(said(page, 0)).toHaveText("open");
    await expect(said(page, 1)).toHaveText("closed");
    await row(page, 1).locator("summary").click();
    await expect(said(page, 1)).toHaveText("closed open");
  });

  test("a Slider has the thumbs of its row and follows them", async ({ page, visit }) => {
    await visit("holding-rows/SliderHeld");
    await grow(page);
    const thumbs = (at: number): Locator => row(page, at).getByRole("slider");
    await expect(thumbs(0)).toHaveCount(1);
    await expect(thumbs(1)).toHaveCount(2);
    await expect(thumbs(0)).toHaveValue("40");
    await expect(thumbs(1).last()).toHaveAttribute("aria-valuenow", "60");
    await thumbs(1).last().focus();
    await page.keyboard.press("ArrowRight");
    await expect(said(page, 1)).toHaveText("20 61");
    const box = (await row(page, 0).locator("[data-slot=slider]").boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.75, box.y + box.height / 2);
    await expect(said(page, 0)).toHaveText(/^7[4-6]$/);
    await button(page, "Set all").click();
    await expect(thumbs(0)).toHaveValue("10");
    await expect(thumbs(1).first()).toHaveValue("10");
    await expect(thumbs(1).last()).toHaveValue("80");
    const range = (at: number): Promise<string> => row(page, at).locator("[data-slot=slider-range]").evaluate((part) => (part as HTMLElement).style.cssText.replaceAll(" ", ""));
    expect(await range(1)).toContain("--from:10%");
    expect(await range(1)).toContain("--to:80%");
  });
});
