import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const popup = (page: Page) => page.locator("[popover]:popover-open");
const kinds = [
  ["Popover", "popover/Basic", (page: Page) => page.getByRole("button", { name: "Open Popover" })],
  ["Dropdown Menu", "dropdown-menu/Basic", (page: Page) => page.getByRole("button", { name: "Open", exact: true })],
  ["Select", "select/Basic", (page: Page) => page.getByRole("combobox")],
  ["Combobox with its input in the list", "combobox/Popup", (page: Page) => page.locator("[data-slot=combobox-trigger]")],
] as const;

for (const [kind, address, trigger] of kinds)
  test.describe(`${kind} and the page around it`, () => {
    test("a press on empty page gives the focus back to the trigger", async ({ page, visit }) => {
      await visit(address);
      await trigger(page).click();
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await page.mouse.click(1000, 650);
      await expect(popup(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });

    test("a click with no pointer on the page closes it, one inside before that does not", async ({ page, visit }) => {
      await visit(address);
      await trigger(page).click();
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await popup(page).evaluate((element: HTMLElement) => element.click());
      await expect(popup(page)).toBeVisible();
      await page.evaluate(() => document.body.click());
      await expect(popup(page)).toHaveCount(0);
    });

    test("a click with no pointer on the trigger opens it and it stays", async ({ page, visit }) => {
      await visit(address);
      await trigger(page).evaluate((element: HTMLElement) => element.click());
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });
  });

test.describe("Combobox with its input in the page", () => {
  test("a click with no pointer on the page closes it", async ({ page, visit }) => {
    await visit("combobox/Basic");
    await page.getByRole("combobox").click();
    await expect(popup(page)).toBeVisible();
    await page.evaluate(() => document.body.click());
    await expect(popup(page)).toHaveCount(0);
  });

  test("a finger opens it a moment later, a mouse at once", async ({ page, visit }) => {
    await visit("combobox/Basic");
    const shown = (type: string) =>
      page.getByRole("combobox").evaluate((input: HTMLElement, pointerType) => {
        const open = () => document.querySelector(":popover-open") !== null;
        for (const name of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"])
          input.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerType, detail: 1 }));
        const now = open();
        return new Promise<boolean[]>((done) => setTimeout(() => (document.querySelector(":popover-open") ? done([now, open()]) : done([now, false])), 400));
      }, type);
    expect(await shown("touch")).toEqual([false, true]);
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
    expect(await shown("mouse")).toEqual([true, true]);
  });
});

for (const key of ["Enter", "Space"])
  test(`${key} on the trigger of a Tooltip closes it`, async ({ page, visit }) => {
    await visit("tooltip/Basic");
    const trigger = page.locator("[data-slot=tooltip-trigger]").first();
    await page.keyboard.press("Tab");
    while (!(await trigger.evaluate((element) => element === document.activeElement))) await page.keyboard.press("Tab");
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await page.keyboard.press(key);
    await expect(popup(page)).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
