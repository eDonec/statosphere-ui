import type { Page } from "@playwright/test";
import { expect, finish, restyle, settled, test } from "./support.ts";

const popup = (page: Page) => page.getByRole("alertdialog");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test.describe("Alert Dialog", () => {
  test("opens from its trigger as an alertdialog named by its title and description", async ({ page, visit }) => {
    await visit("alert-dialog/Basic");
    await expect(popup(page)).toHaveCount(0);
    await button(page, "Open").click();
    await expect(popup(page)).toBeVisible();
    await expect(popup(page)).toHaveAccessibleName("Title");
    await expect(popup(page)).toHaveAccessibleDescription("Description");
    const [labelledby, describedby] = await popup(page).evaluate((element) => [element.getAttribute("aria-labelledby"), element.getAttribute("aria-describedby")]);
    await expect(page.getByText("Title", { exact: true })).toHaveId(labelledby!);
    await expect(page.getByText("Description", { exact: true })).toHaveId(describedby!);
  });

  test("the trigger says that it opens a dialog and which one", async ({ page, visit }) => {
    await visit("alert-dialog/Basic");
    const trigger = button(page, "Open");
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await trigger.click();
    await expect(trigger).toHaveAttribute("commandfor", (await popup(page).getAttribute("id"))!);
  });

  test("focuses the first button and keeps focus inside", async ({ page, visit, browserName }) => {
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    await visit("alert-dialog/Basic");
    await button(page, "Open").click();
    await expect(button(page, "Cancel")).toBeFocused();
    await page.keyboard.press(tab);
    await expect(button(page, "Continue")).toBeFocused();
    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press(tab);
      expect(await page.evaluate(() => ["Before", "After", "Open"].includes(document.activeElement?.textContent ?? ""))).toBe(false);
    }
  });

  test("closes with Escape and returns focus to the trigger", async ({ page, visit }) => {
    await visit("alert-dialog/Basic");
    await button(page, "Open").click();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
    await expect(button(page, "Open")).toBeFocused();
  });

  test("does not close when the backdrop is clicked", async ({ page, visit }) => {
    await visit("alert-dialog/Basic");
    await button(page, "Open").click();
    await settled(page);
    await page.mouse.click(5, 5);
    await settled(page);
    await expect(popup(page)).toBeVisible();
    await expect(page.locator("[data-slot=alert-dialog-overlay]")).toHaveRole("presentation");
  });

  test("closes from AlertDialogCancel and stays open after AlertDialogAction", async ({ page, visit }) => {
    await visit("alert-dialog/Basic");
    await button(page, "Open").click();
    await button(page, "Continue").click();
    await settled(page);
    await expect(popup(page)).toBeVisible();
    await button(page, "Cancel").click();
    await expect(popup(page)).toHaveCount(0);
  });

  test("makes the rest of the page inert", async ({ page, visit }) => {
    await visit("alert-dialog/Basic");
    await button(page, "Open").click();
    await expect(page.locator("dialog:modal")).toHaveCount(1);
    await page.getByText("Before").focus();
    await expect(page.getByText("Before")).not.toBeFocused();
  });

  test("opens with any of its triggers and returns focus to the one used", async ({ page, visit }) => {
    await visit("alert-dialog/Triggers");
    for (const name of ["Trigger 1", "Trigger 2", "Trigger 3"]) {
      await expect(popup(page)).toHaveCount(0);
      await button(page, name).click();
      await expect(popup(page)).toBeVisible();
      await button(page, "Close").click();
      await expect(popup(page)).toHaveCount(0);
      await expect(button(page, name)).toBeFocused();
    }
  });

  test("Escape closes nested alert dialogs one by one, under one backdrop", async ({ page, visit }) => {
    await visit("alert-dialog/Nested");
    await button(page, "Open outer").click();
    await button(page, "Open inner").click();
    await expect(page.getByRole("alertdialog", { name: "Inner" })).toBeVisible();
    await settled(page);
    expect(await page.locator("[data-slot=alert-dialog-overlay]").evaluateAll((all) => all.filter((one) => getComputedStyle(one).opacity !== "0").length)).toBe(1);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("alertdialog", { name: "Inner" })).toHaveCount(0);
    await expect(page.getByRole("alertdialog", { name: "Outer" })).toBeVisible();
    await expect(button(page, "Open inner")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
  });
});

test.describe("Alert Dialog animation", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("stays in the page until its exit animation ends, except in WebKit", async ({ page, visit, browserName }) => {
    await visit("alert-dialog/Basic");
    await button(page, "Open").click();
    await settled(page);
    await restyle(page, "[data-slot^=alert-dialog]{--tw-duration:5s!important;animation-duration:5s!important} dialog{--tw-duration:5s;transition-duration:5s!important}");
    await page.keyboard.press("Escape");
    const dialog = page.locator("dialog");
    expect(await dialog.evaluate((element: HTMLDialogElement) => [element.open, element.checkVisibility({ visibilityProperty: true })])).toEqual([false, browserName !== "webkit"]);
    await finish(page);
    await expect(dialog).toBeHidden();
  });
});

test("forwards props, class and style to every part", async ({ page, visit }) => {
  await visit("alert-dialog/Forwarded");
  for (const id of ["trigger", "content", "header", "media", "title", "description", "footer", "cancel", "action"]) {
    await expect(page.getByTestId(id)).toHaveAttribute("lang", "fr");
    await expect(page.getByTestId(id)).toHaveCSS("color", "rgb(0, 128, 0)");
    await expect(page.getByTestId(id)).toHaveClass(/\bauthor\b/);
  }
  await expect(page.getByTestId("content")).toHaveAttribute("id", "own");
  await page.getByTestId("trigger").click();
  await expect(page.getByTestId("content")).toBeVisible();
});
