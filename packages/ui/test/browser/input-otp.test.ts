import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const modifier = process.platform === "darwin" ? "Meta" : "Control";
const codeOf = (page: Page) => page.getByRole("textbox");

const mirrors = async (page: Page, start: number, end: number) => {
  await expect(codeOf(page)).toHaveAttribute("data-input-otp-mss", String(start));
  await expect(codeOf(page)).toHaveAttribute("data-input-otp-mse", String(end));
};
const select = async (page: Page, start: number, end: number) => {
  await codeOf(page).evaluate(
    (input: HTMLInputElement, [from, to]) => {
      input.setSelectionRange(from!, to!);
      document.dispatchEvent(new Event("selectionchange"));
    },
    [start, end],
  );
  await mirrors(page, start, end);
};
const press = async (page: Page, key: string, start: number, end: number) => {
  await codeOf(page).press(key);
  await codeOf(page).evaluate(() => document.dispatchEvent(new Event("selectionchange")));
  await mirrors(page, start, end);
};
const plantBadge = (page: Page) =>
  page.evaluate(() => {
    const badge = document.createElement("div");
    badge.setAttribute("data-lastpass-icon-root", "");
    document.body.append(badge);
  });

test.describe("InputOTP", () => {
  test("Backspace > should backspace previous word (even if there is not a selected character)", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("1234");
    await expect(codeOf(page)).toHaveValue("1234");
    await codeOf(page).press(`${modifier}+Backspace`);
    await expect(codeOf(page)).toHaveValue("");
  });

  test("Backspace > should backspace selected char", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123456");
    await expect(codeOf(page)).toHaveValue("123456");
    await select(page, 3, 4);
    await codeOf(page).press(`${modifier}+Backspace`);
    await expect(codeOf(page)).toHaveValue("12356");
  });

  test("Delete > should forward-delete character when pressing delete", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123456");
    await expect(codeOf(page)).toHaveValue("123456");
    await codeOf(page).press("Delete");
    await expect(codeOf(page)).toHaveValue("12345");
    await select(page, 0, 1);
    await codeOf(page).press("Delete");
    await expect(codeOf(page)).toHaveValue("2345");
    await select(page, 2, 3);
    await codeOf(page).press("Delete");
    await expect(codeOf(page)).toHaveValue("235");
  });

  test("Props tests > should receive props accordingly", async ({ page, visit }) => {
    await visit("input-otp/Props");
    await expect(page.getByTestId("input-otp-1")).toBeDisabled();
    await expect(page.getByTestId("input-otp-2")).toHaveAttribute("inputmode", "numeric");
    await expect(page.getByTestId("input-otp-3")).toHaveAttribute("inputmode", "text");
    await expect(page.locator('[data-input-otp-container]:has([data-testid="input-otp-4"])')).toHaveClass(/(^|\s)testclassname(\s|$)/);
    await expect(page.getByTestId("input-otp-5")).toHaveAttribute("maxLength", "3");
    await expect(page.getByTestId("input-otp-6")).toHaveAttribute("id", "testid");
    await expect(page.getByTestId("input-otp-6")).toHaveAttribute("name", "testname");
    await expect(page.getByTestId("input-otp-7")).toHaveAttribute("pattern", " ");
  });

  test("Base tests - Render > shows focus in the active slot and takes it away on blur", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).focus();
    await expect(page.getByTestId("slot-0")).toHaveAttribute("data-active", "true");
    await expect(page.locator("[data-active=true]")).toHaveCount(1);
    await expect(page.locator("[data-caret]")).toHaveCount(1);
    await codeOf(page).blur();
    await expect(page.locator("[data-active=true]")).toHaveCount(0);
    await expect(page.locator("[data-caret]")).toHaveCount(0);
  });

  test("Base tests - Selections > should replace selected char if another is pressed", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123");
    await codeOf(page).press("ArrowLeft");
    await codeOf(page).pressSequentially("1");
    await expect(codeOf(page)).toHaveValue("121");
  });

  test("a key typed before the browser reports the caret still replaces the char", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123");
    await page.evaluate(() => window.addEventListener("selectionchange", (event) => event.stopImmediatePropagation(), true));
    await codeOf(page).press("ArrowLeft");
    await codeOf(page).press("1");
    await expect(codeOf(page)).toHaveValue("121");
  });

  test("Base tests - Selections > should replace last char if another one is pressed", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("1234567");
    await expect(codeOf(page)).toHaveValue("123457");
  });

  test("Base tests - Selections > should move slot selection with arrow keys when input is full", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123456");
    await expect(codeOf(page)).toHaveValue("123456");
    await mirrors(page, 5, 6);
    await press(page, "ArrowLeft", 4, 5);
    await press(page, "ArrowLeft", 3, 4);
    await press(page, "ArrowRight", 4, 5);
    await press(page, "ArrowRight", 5, 6);
    await press(page, "ArrowRight", 5, 6);
    for (let at = 4; at >= 0; at -= 1) await press(page, "ArrowLeft", at, at + 1);
    await press(page, "ArrowLeft", 0, 1);
  });

  test("Base tests - Selections > should select previous slot when pressing arrow left in insert mode", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123");
    await expect(codeOf(page)).toHaveValue("123");
    await mirrors(page, 3, 3);
    await press(page, "ArrowLeft", 2, 3);
    await press(page, "ArrowLeft", 1, 2);
  });

  test("Base tests - Shift Selections > should replace multi-selected chars if another is pressed", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123456");
    await mirrors(page, 5, 6);
    await codeOf(page).press("Shift+ArrowLeft");
    await codeOf(page).press("Shift+ArrowLeft");
    await page.waitForTimeout(100);
    await codeOf(page).pressSequentially("1");
    await expect(codeOf(page)).toHaveValue("1231");
  });

  test("Base tests - Slots > should expose the slot value", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("1");
    await expect(codeOf(page)).toHaveValue("1");
    await expect(page.getByTestId("slot-0")).toHaveText("1");
    await expect(page.getByTestId("slot-1")).toHaveText("");
    await codeOf(page).pressSequentially("23456");
    await expect(codeOf(page)).toHaveValue("123456");
    for (let at = 1; at < 6; at += 1) await expect(page.getByTestId(`slot-${at}`)).toHaveText(String(at + 1));
  });

  test("Base tests - Typing > should start as empty value", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await expect(codeOf(page)).toHaveValue("");
  });

  test("Base tests - Typing > should change the input value", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("1");
    await expect(codeOf(page)).toHaveValue("1");
    await codeOf(page).pressSequentially("23456");
    await expect(codeOf(page)).toHaveValue("123456");
  });

  test("Base tests - Typing > should prevent typing greater than max length", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await codeOf(page).pressSequentially("123456");
    await expect(codeOf(page)).toHaveValue("123456");
    await codeOf(page).pressSequentially("7");
    await expect(codeOf(page)).toHaveValue("123457");
  });

  test("Password manager badge space > pushes the badge when the gutter fits", async ({ page, visit }) => {
    await visit("input-otp/Room");
    await plantBadge(page);
    const input = page.getByTestId("roomy").getByRole("textbox");
    await input.focus();
    await expect(input).toBeFocused();
    await expect(input).toHaveJSProperty("style.width", "calc(100% + 40px)");
    await expect(input).toHaveJSProperty("style.clipPath", "inset(0px 40px 0px 0px)");
  });

  test("Password manager badge space > does not push inside a constrained scroll container", async ({ page, visit }) => {
    await visit("input-otp/Room");
    await plantBadge(page);
    const card = page.getByTestId("tight");
    const input = card.getByRole("textbox");
    await input.focus();
    await expect(input).toBeFocused();
    await page.waitForTimeout(2500);
    expect(await input.evaluate((element) => element.clientWidth === element.parentElement!.clientWidth)).toBe(true);
    expect(await card.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(false);
  });

  test("the badge is not pushed when there is none", async ({ page, visit }) => {
    await visit("input-otp/Room");
    const input = page.getByTestId("roomy").getByRole("textbox");
    await input.focus();
    await page.waitForTimeout(2500);
    await expect(input).toHaveJSProperty("style.width", "");
  });

  test("With autofocus tests > should autofocus", async ({ page, visit }) => {
    await visit("input-otp/Autofocus");
    await expect(codeOf(page)).toBeFocused();
    await expect(page.getByTestId("slot-0")).toHaveAttribute("data-active", "true");
  });

  test("With on complete tests > should change the input value", async ({ page, visit }) => {
    await visit("input-otp/Complete");
    await codeOf(page).pressSequentially("123456");
    await expect(codeOf(page)).toHaveValue("123456");
    await expect(codeOf(page)).toBeDisabled();
  });

  test("a controlled value follows its owner", async ({ page, visit }) => {
    await visit("input-otp/Controlled");
    await codeOf(page).pressSequentially("12");
    await expect(page.getByRole("status")).toHaveText("12");
    await page.getByRole("button", { name: "Clear" }).click();
    await expect(codeOf(page)).toHaveValue("");
    await expect(page.getByTestId("slot-0")).toHaveText("");
  });

  test("a pattern refuses other characters, and the placeholder shows while it is empty", async ({ page, visit }) => {
    await visit("input-otp/Digits");
    await expect(page.getByTestId("slot-5")).toHaveText("0");
    await codeOf(page).pressSequentially("a");
    await expect(codeOf(page)).toHaveValue("");
    await codeOf(page).pressSequentially("1b2");
    await expect(codeOf(page)).toHaveValue("12");
    await expect(page.getByTestId("slot-5")).toHaveText("");
  });

  test("a paste fills the slots", async ({ page, visit }) => {
    await visit("input-otp/Base");
    await page.evaluate(() => {
      const source = document.createElement("textarea");
      source.value = "98765432";
      document.body.append(source);
      source.select();
    });
    await page.keyboard.press("ControlOrMeta+C");
    await page.locator("textarea").evaluate((source) => source.remove());
    await codeOf(page).focus();
    await page.keyboard.press("ControlOrMeta+V");
    await expect(codeOf(page)).toHaveValue("987654");
    await expect(page.getByTestId("slot-5")).toHaveText("4");
    await mirrors(page, 5, 6);
  });
});
