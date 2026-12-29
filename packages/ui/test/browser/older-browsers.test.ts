import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const lacks = {
  commands: () => {
    Reflect.deleteProperty(HTMLButtonElement.prototype, "commandForElement");
    window.addEventListener(
      "command",
      (event) => {
        if (!event.isTrusted) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      true,
    );
  },
  toggles: () => {
    Object.defineProperty(HTMLDialogElement.prototype, "onbeforetoggle", { set() {} });
    for (const type of ["beforetoggle", "toggle"])
      window.addEventListener(type, (event) => event.isTrusted && event.target instanceof HTMLDialogElement && !event.target.popover && event.stopImmediatePropagation(), true);
  },
};

const trigger = (page: Page) => page.getByRole("button", { name: "Open", includeHidden: true });
const dialog = (page: Page) => page.locator("dialog");

const watch = (page: Page): Promise<void> =>
  page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    for (const type of ["beforetoggle", "toggle"])
      document.addEventListener(type, (event) => event.target instanceof HTMLDialogElement && seen.push(`${type} ${(event as ToggleEvent).newState}`), true);
  });
const seen = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { seen: string[] }).seen);

const lives = [
  ["as it is", []],
  ["without commands", ["commands"]],
  ["without commands and toggles", ["commands", "toggles"]],
] as const;

test.describe("A browser", () => {
  for (const [name, missing] of lives)
    test.describe(name, () => {
      test.beforeEach(async ({ page }) => {
        for (const part of missing) await page.addInitScript(lacks[part]);
        await watch(page);
      });

      for (const kind of ["Modal", "Loose"])
        test(`opens and closes a dialog, once each time (${kind})`, async ({ page, visit }) => {
          await visit(`older-browsers/${kind}`);
          for (const leave of ["Close", "Escape"]) {
            await trigger(page).click();
            await expect(dialog(page)).toBeVisible();
            await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
            if (leave === "Close") await page.getByRole("button", { name: "Close" }).click();
            else await page.keyboard.press("Escape");
            await expect(dialog(page)).toBeHidden();
            await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
            await expect(trigger(page)).toBeFocused();
          }
          const turn = ["beforetoggle open", "toggle open", "beforetoggle closed", "toggle closed"];
          await expect.poll(() => seen(page)).toEqual([...turn, ...turn]);
        });

      test("keeps a dialog open that refuses Escape", async ({ page, visit }) => {
        await visit("older-browsers/Modal");
        await dialog(page).evaluate((element) => element.addEventListener("cancel", (event) => event.preventDefault(), { once: true }));
        await trigger(page).click();
        await expect.poll(() => seen(page)).toEqual(["beforetoggle open", "toggle open"]);
        await page.keyboard.press("Escape");
        await settled(page);
        await expect(dialog(page)).toBeVisible();
        expect(await seen(page)).toEqual(["beforetoggle open", "toggle open"]);
        await page.keyboard.press("Escape");
        await expect(dialog(page)).toBeHidden();
      });

      test("does nothing for a button that is disabled or a click that is refused", async ({ page, visit }) => {
        await visit("older-browsers/Modal");
        await trigger(page).evaluate((button) => button.addEventListener("click", (event) => event.preventDefault(), { once: true }));
        await trigger(page).click();
        await expect(dialog(page)).toBeHidden();
        await trigger(page).evaluate((button: HTMLButtonElement) => (button.disabled = true));
        await trigger(page).click({ force: true });
        await expect(dialog(page)).toBeHidden();
      });

      test("lets a toast stand above the dialog and stay when it closes", async ({ page, visit }) => {
        await visit("older-browsers/Modal");
        await trigger(page).click();
        await expect(dialog(page)).toBeVisible();
        await page.evaluate(() => window.toasts.toast!.add({ id: "one", title: "One" }));
        await expect(page.locator("dialog [data-toast=one]")).toBeVisible();
        await page.getByRole("button", { name: "Close", exact: true }).filter({ hasText: "Close" }).click();
        await expect(dialog(page)).toBeHidden();
        await expect(page.locator("[data-toast=one]")).toBeVisible();
      });
    });

  test("without commands does nothing at the trigger when the site does not add the file", async ({ page, visit }) => {
    await page.addInitScript(lacks.commands);
    await visit("dialog/Contained");
    await page.getByRole("button", { name: "Open" }).click();
    await expect(dialog(page)).toBeHidden();
  });
});
