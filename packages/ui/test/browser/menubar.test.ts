import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const bar = (page: Page): Locator => page.getByRole("menubar");
const trigger = (page: Page, name: string): Locator => page.locator("[data-slot=menubar-trigger]", { hasText: name });
const menu = (page: Page, name: string): Locator => page.getByRole("menu", { name, exact: true });
const menus = (page: Page): Locator => page.getByRole("menu");
const item = (page: Page, name: string): Locator => menus(page).getByRole("menuitem", { name, exact: true });
const locked = (page: Page): Promise<boolean> => page.evaluate(() => getComputedStyle(document.documentElement).overflowY === "hidden");

async function byKey(page: Page, name = "File", key = "Enter"): Promise<void> {
  await trigger(page, name).focus();
  await page.keyboard.press(key);
}

test.describe("Menubar", () => {
  test("has its role, its direction and its triggers", async ({ page, visit }) => {
    await visit("menubar/Basic");
    await expect(bar(page)).toHaveAttribute("aria-orientation", "horizontal");
    await expect(page.getByRole("menuitem")).toHaveCount(3);
    await expect(trigger(page, "File")).toHaveRole("menuitem");
    await expect(trigger(page, "File")).toHaveAttribute("aria-haspopup", "menu");
    await visit("menubar/Vertical");
    await expect(bar(page)).toHaveAttribute("aria-orientation", "vertical");
    await expect(bar(page)).toHaveAttribute("data-custom", "yes");
    await expect(bar(page)).toHaveClass(/(^| )flex-col( |$)/);
    await expect(bar(page)).toHaveClass(/(^| )cn-menubar( |$)/);
    await expect(bar(page)).toHaveCSS("color", "rgb(0, 128, 0)");
  });

  for (const name of ["Rendered", "Slotted"])
    test(`what stands in for it keeps what it is given, and works (${name})`, async ({ page, visit }) => {
      await visit(`menubar/${name}`);
      await expect(page.locator("[data-wrapper] > [role=menubar]")).toHaveCount(1);
      expect(await bar(page).evaluate((element) => element.tagName)).toBe("NAV");
      await expect(bar(page)).toHaveAttribute("data-own", "yes");
      await expect(bar(page)).toHaveAttribute("data-custom", "yes");
      await expect(bar(page)).toHaveAttribute("lang", "fr");
      await expect(bar(page)).toHaveClass(/(^| )p-4( |$)/);
      await expect(bar(page)).toHaveClass(/(^| )cn-menubar( |$)/);
      if (name === "Slotted") await expect(bar(page)).toHaveClass(/(^| )mt-3( |$)/);
      await expect(bar(page)).toHaveCSS("color", "rgb(0, 128, 0)");
      await trigger(page, "File").focus();
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "Edit")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(item(page, "Copy")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(menu(page, "View")).toBeVisible();
      await expect(menus(page)).toHaveCount(1);
    });

  for (const name of ["StyledByRender", "StyledBySlot"])
    test(`what stands in for it keeps its own style (${name})`, async ({ page, visit }) => {
      await visit(`menubar/${name}`);
      expect(await bar(page).evaluate((element) => element.tagName)).toBe("NAV");
      await expect(bar(page)).toHaveCSS("text-indent", "3px");
    });

  test("a click opens a menu and the next closes it", async ({ page, visit }) => {
    await visit("menubar/Basic");
    await trigger(page, "File").click({ delay: 30 });
    await expect(menu(page, "File")).toBeVisible();
    await expect(trigger(page, "File")).toHaveAttribute("aria-expanded", "true");
    await trigger(page, "File").click({ delay: 30 });
    await expect(menus(page)).toHaveCount(0);
    await expect(trigger(page, "File")).toHaveAttribute("aria-expanded", "false");
  });

  test("places the menu under its trigger", async ({ page, visit }) => {
    await visit("menubar/Basic");
    await trigger(page, "Edit").click();
    await settled(page);
    const from = (await trigger(page, "Edit").boundingBox())!;
    const to = (await menu(page, "Edit").boundingBox())!;
    expect(to.x).toBeCloseTo(from.x - 4, 0);
    expect(to.y).toBeCloseTo(from.y + from.height + 8, 0);
  });

  test.describe("hover", () => {
    test("opens nothing while nothing is open", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").hover();
      await page.waitForTimeout(200);
      await expect(menus(page)).toHaveCount(0);
    });

    test("goes from one open menu to the next", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").click();
      await expect(menu(page, "File")).toBeVisible();
      await trigger(page, "Edit").hover();
      await expect(menu(page, "Edit")).toBeVisible();
      await expect(menu(page, "File")).toBeHidden();
      await expect(trigger(page, "File")).toHaveAttribute("aria-expanded", "false");
      await trigger(page, "View").hover();
      await expect(menu(page, "View")).toBeVisible();
      await expect(menu(page, "Edit")).toBeHidden();
    });

    test("opens a submenu, and another menu closes both", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").click();
      await item(page, "Share").hover();
      await expect(menu(page, "Share")).toBeVisible();
      await item(page, "Email").hover();
      await trigger(page, "Edit").hover();
      await expect(menu(page, "Edit")).toBeVisible();
      await expect(menus(page)).toHaveCount(1);
    });

    test("a menu that hovering opened closes on a click, and opens again", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").click();
      await expect(menu(page, "File")).toBeVisible();
      await trigger(page, "Edit").hover();
      await expect(menu(page, "Edit")).toBeVisible();
      await trigger(page, "Edit").click();
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page, "Edit")).toHaveAttribute("aria-expanded", "false");
      await trigger(page, "File").click();
      await expect(menu(page, "File")).toBeVisible();
      await trigger(page, "Edit").hover();
      await expect(menu(page, "Edit")).toBeVisible();
    });
  });

  test("a press that is dragged to an item of another menu runs it", async ({ page, visit, calls }) => {
    await visit("menubar/Basic");
    await trigger(page, "File").hover();
    await page.mouse.down();
    await trigger(page, "Edit").hover();
    await expect(menu(page, "Edit")).toBeVisible();
    await page.waitForTimeout(250);
    await item(page, "Paste").hover();
    await page.mouse.up();
    await expect(menus(page)).toHaveCount(0);
    expect(await calls("click")).toEqual([["Paste"]]);
  });

  test.describe("focus", () => {
    test("Tab goes to one trigger and opens nothing", async ({ page, visit, browserName }) => {
      const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
      await visit("menubar/Basic");
      await page.getByRole("button", { name: "Before" }).focus();
      await page.keyboard.press(tab);
      await expect(trigger(page, "File")).toBeFocused();
      await expect(menus(page)).toHaveCount(0);
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press(tab);
      await expect(page.getByRole("button", { name: "After" })).toBeFocused();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab");
      await expect(trigger(page, "Edit")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(menu(page, "Edit")).toBeVisible();
    });

    test("goes back to the trigger of the menu that closes", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await byKey(page);
      await expect(item(page, "Open")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(item(page, "Copy")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page, "Edit")).toBeFocused();
    });
  });

  for (const [how, name] of [
    ["a click", "View"],
    ["hovering", "File"],
  ] as const)
    test(`a picked radio item stays open after ${how}`, async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, name).click({ delay: 30 });
      await trigger(page, "View").hover();
      await expect(menu(page, "View")).toBeVisible();
      await item(page, "Layout").hover();
      await expect(menu(page, "Layout")).toBeVisible();
      const two = page.getByRole("menuitemradio", { name: "Two columns" });
      await two.click({ delay: 30 });
      await expect(two).toBeChecked();
      await expect(menu(page, "Layout")).toBeVisible();
    });

  test.describe("keyboard", () => {
    test("arrows, Home and End go through the triggers", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").focus();
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "Edit")).toBeFocused();
      await page.keyboard.press("ArrowLeft");
      await expect(trigger(page, "File")).toBeFocused();
      await page.keyboard.press("End");
      await expect(trigger(page, "View")).toBeFocused();
      await page.keyboard.press("Home");
      await expect(trigger(page, "File")).toBeFocused();
      await expect(menus(page)).toHaveCount(0);
    });

    for (const key of ["Enter", "Space", "ArrowDown"])
      test(`${key} opens on the first item, and the arrows go on`, async ({ page, visit }) => {
        await visit("menubar/Basic");
        await byKey(page, "File", key);
        await expect(menu(page, "File")).toBeVisible();
        await expect(item(page, "Open")).toBeFocused();
        await page.keyboard.press("ArrowDown");
        await expect(item(page, "Save")).toBeFocused();
        await page.keyboard.press("ArrowDown");
        await expect(item(page, "Share")).toBeFocused();
      });

    test("goes into a submenu and out of it", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await byKey(page);
      await page.keyboard.press("End");
      await expect(item(page, "Share")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(menu(page, "Share")).toBeVisible();
      await expect(item(page, "Email")).toBeFocused();
      await page.keyboard.press("ArrowLeft");
      await expect(menu(page, "Share")).toBeHidden();
      await expect(item(page, "Share")).toBeFocused();
      await expect(menu(page, "File")).toBeVisible();
    });

    test("Escape closes", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await byKey(page);
      await expect(menu(page, "File")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page, "File")).toBeFocused();
    });

    test("ArrowRight in a submenu goes to the next menu and closes both", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await byKey(page);
      await page.keyboard.press("End");
      await page.keyboard.press("ArrowRight");
      await expect(item(page, "Email")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(menu(page, "Edit")).toBeVisible();
      await expect(menus(page)).toHaveCount(1);
      await expect(item(page, "Copy")).toBeFocused();
    });

    test("arrows go from menu to menu, round the ends", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await byKey(page);
      await page.keyboard.press("ArrowRight");
      await expect(menu(page, "Edit")).toBeVisible();
      await expect(menu(page, "File")).toBeHidden();
      await page.keyboard.press("ArrowLeft");
      await expect(menu(page, "File")).toBeVisible();
      await page.keyboard.press("ArrowLeft");
      await expect(menu(page, "View")).toBeVisible();
      await expect(menus(page)).toHaveCount(1);
    });

    test("go on after a click", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").click();
      await expect(menu(page, "File")).toBeVisible();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Open")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Save")).toBeFocused();
      await page.keyboard.press("Escape");
      await trigger(page, "File").click();
      await page.keyboard.press("ArrowRight");
      await expect(menu(page, "Edit")).toBeVisible();
      await expect(menu(page, "File")).toBeHidden();
    });

    test("letters find an item and leave the bar alone", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await byKey(page);
      await page.keyboard.press("s");
      await expect(item(page, "Save")).toBeFocused();
      await page.keyboard.press("s");
      await expect(item(page, "Share")).toBeFocused();
    });

    test("loops round the triggers", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").focus();
      await page.keyboard.press("ArrowLeft");
      await expect(trigger(page, "View")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "File")).toBeFocused();
    });

    test("stops at the ends without loopFocus", async ({ page, visit }) => {
      await visit("menubar/NoLoop");
      await trigger(page, "File").focus();
      await page.keyboard.press("ArrowLeft");
      await expect(trigger(page, "File")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "View")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "View")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(menu(page, "View")).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect(menu(page, "View")).toBeVisible();
    });

    test("are mirrored from right to left", async ({ page, visit }) => {
      await visit("menubar/Rtl");
      await trigger(page, "File").focus();
      await page.keyboard.press("ArrowLeft");
      await expect(trigger(page, "Edit")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(menu(page, "Edit")).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect(menu(page, "File")).toBeVisible();
    });

    test("a vertical bar turns them", async ({ page, visit }) => {
      await visit("menubar/Vertical");
      await trigger(page, "File").focus();
      await page.keyboard.press("ArrowDown");
      await expect(trigger(page, "Edit")).toBeFocused();
      await expect(menus(page)).toHaveCount(0);
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("ArrowRight");
      await expect(item(page, "Open")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Save")).toBeFocused();
      await page.keyboard.press("ArrowLeft");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page, "File")).toBeFocused();
    });
  });

  test.describe("modal", () => {
    test("locks scrolling and the page behind, not the bar", async ({ page, visit }) => {
      await visit("menubar/Tall");
      await trigger(page, "File").click();
      expect(await locked(page)).toBe(true);
      await trigger(page, "Edit").hover();
      await expect(menu(page, "Edit")).toBeVisible();
      expect(await locked(page)).toBe(true);
      await page.getByRole("button", { name: "After" }).click({ force: true });
      await expect(menus(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "After" })).not.toBeFocused();
      expect(await locked(page)).toBe(false);
    });

    test("not with modal={false}", async ({ page, visit }) => {
      await visit("menubar/NonModal");
      await trigger(page, "File").click();
      await expect(menu(page, "File")).toBeVisible();
      expect(await locked(page)).toBe(false);
    });
  });

  test.describe("touch", () => {
    test.use({ hasTouch: true });

    test("one press outside closes the menu and its submenu", async ({ page, visit }) => {
      await visit("menubar/Basic");
      await trigger(page, "File").tap();
      await expect(menu(page, "File")).toBeVisible();
      await item(page, "Share").tap();
      await expect(menu(page, "Share")).toBeVisible();
      await page.touchscreen.tap(900, 500);
      await expect(menus(page)).toHaveCount(0);
    });

    test("scrolling is locked only under a menu as wide as the screen", async ({ page, visit }) => {
      await visit("menubar/Tall");
      await trigger(page, "File").tap();
      await expect(menu(page, "File")).toBeVisible();
      expect(await locked(page)).toBe(false);
      await visit("menubar/Wide");
      await trigger(page, "File").tap();
      await expect(menu(page, "File")).toBeVisible();
      expect(await locked(page)).toBe(true);
      await trigger(page, "Edit").tap();
      await expect(menu(page, "Edit")).toBeVisible();
      await expect(menu(page, "File")).toBeHidden();
      expect(await locked(page)).toBe(false);
    });
  });

  test.describe("disabled", () => {
    test("the whole bar", async ({ page, visit, browserName }) => {
      await visit("menubar/Disabled");
      await expect(trigger(page, "File")).toBeDisabled();
      await page.getByRole("button", { name: "Before" }).focus();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(page.getByRole("button", { name: "After" })).toBeFocused();
      await trigger(page, "File").click({ force: true });
      await expect(menus(page)).toHaveCount(0);
      for (const disabled of await page.locator("[data-slot=menubar-item]").all()) await expect(disabled).toHaveAttribute("aria-disabled", "true");
    });

    test("an item of it runs nothing", async ({ page, visit, calls }) => {
      await visit("menubar/Disabled");
      const open = page.locator("[data-slot=menubar-item]", { hasText: "Open" });
      await page
        .locator("[data-slot=menubar-content]")
        .first()
        .evaluate((popup) => (popup as HTMLElement).showPopover());
      await open.click({ force: true });
      await open.focus();
      await page.keyboard.press("Enter");
      expect(await calls("click")).toEqual([]);
    });

    test("its first trigger does not take the only tab stop", async ({ page, visit, browserName }) => {
      await visit("menubar/FirstDisabled");
      await expect(trigger(page, "File")).toBeDisabled();
      await expect(trigger(page, "File")).toHaveAttribute("tabindex", "-1");
      await expect(trigger(page, "Edit")).toHaveAttribute("tabindex", "0");
      await page.getByRole("button", { name: "Before" }).focus();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(trigger(page, "Edit")).toBeFocused();
    });
  });
});
