import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const opener = (page: Page) => page.getByRole("button", { name: "Open menu", exact: true }).or(page.getByRole("menuitem", { name: "Open menu", exact: true })).or(page.getByRole("combobox", { name: "Open menu", exact: true }));
const item = (page: Page, name: string) => page.getByRole("menuitem", { name, exact: true });
const shown = (page: Page) => page.locator("dialog:modal");

async function open(page: Page, menu: string, name: string, how: string): Promise<void> {
  if (how === "pointer") {
    if (menu === "Context") await opener(page).focus();
    await opener(page).click({ button: menu === "Context" ? "right" : "left" });
    await item(page, name).click();
    return;
  }
  await opener(page).focus();
  await page.keyboard.press(menu === "Context" ? "Shift+F10" : "ArrowDown");
  if (menu === "Context" && !(await page.getByRole("menu").isVisible())) await opener(page).dispatchEvent("contextmenu", { bubbles: true, cancelable: true });
  await expect(page.getByRole("menu")).toBeVisible();
  for (let step = 0; step < 12 && !(await item(page, name).evaluate((element) => element === document.activeElement)); step++) await page.keyboard.press("ArrowDown");
  await expect(item(page, name)).toBeFocused();
  await page.keyboard.press("Enter");
}

async function use(page: Page, calls: (name: string) => Promise<unknown[][]>, how: string): Promise<void> {
  await expect(shown(page)).toHaveCount(1);
  await expect(page.locator(":popover-open")).toHaveCount(0);
  await expect(page.locator("[aria-expanded=true]:not([command])")).toHaveCount(0);
  await settled(page);
  const press = shown(page).getByRole("button", { name: "Press" });
  const done = shown(page).getByRole("button", { name: "Done" });
  if (how === "pointer") await press.click();
  else await press.press("Enter");
  expect(await calls("press")).toEqual([["inside"]]);
  if (how === "pointer") await done.click();
  else await page.keyboard.press("Escape");
  await expect(shown(page)).toHaveCount(0);
  await expect(opener(page)).toBeFocused();
  await settled(page);
  await page.getByRole("button", { name: "Page", exact: true }).click();
  expect(await calls("press")).toEqual([["inside"], ["page"]]);
}

for (const menu of ["Dropdown", "Context", "Bar"])
  test.describe(`what an item of a menu opens: ${menu}`, () => {
    for (const how of ["pointer", "keyboard"])
      for (const name of ["Dialog", "Alert", "Sheet", "Drawer"])
        for (const way of ["", "Own "])
          test(`${way ? "the trigger of" : "a handler opens"} ${name}, by ${how}: it can be used, and the page after it`, async ({ page, visit, calls }) => {
            await visit(`from-menus/${menu}`);
            await open(page, menu, way + name, how);
            await use(page, calls, how);
            expect(await calls("open")).toEqual([[true], [false]]);
          });

    test("an item of a submenu opens a dialog: both menus close", async ({ page, visit, calls }) => {
      await visit(`from-menus/${menu}`);
      await open(page, menu, "More", "keyboard");
      await item(page, "Deep").click();
      await use(page, calls, "pointer");
    });
  });

test("a button of a modal popover opens a dialog: it can be used, and the page after it", async ({ page, visit, calls }) => {
  await visit("from-menus/Pop");
  await opener(page).click();
  await page.getByRole("button", { name: "Dialog", exact: true }).click();
  await use(page, calls, "pointer");
  expect(await calls("open")).toEqual([[true], [false]]);
});

test("a dialog that the page refuses leaves the menu open", async ({ page, visit, calls }) => {
  await visit("from-menus/Refused");
  await open(page, "Dropdown", "Dialog", "pointer");
  await expect.poll(() => calls("dialog")).toEqual([[true]]);
  await settled(page);
  await expect(shown(page)).toHaveCount(0);
  await expect(page.getByRole("menu")).toBeVisible();
});

test("a dialog inside a popover leaves it open, and the popover it was opened from", async ({ page, visit }) => {
  await visit("from-menus/Around");
  await page.getByRole("button", { name: "Outer", exact: true }).click();
  await page.getByRole("button", { name: "Inner", exact: true }).click();
  await page.getByRole("button", { name: "Dialog", exact: true }).click();
  await expect(shown(page)).toHaveCount(1);
  await settled(page);
  for (const name of ["outer", "inner"]) await expect(page.getByTestId(name)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(shown(page)).toHaveCount(0);
  for (const name of ["outer", "inner"]) await expect(page.getByTestId(name)).toBeVisible();
});

test("an item that asks for the full screen closes its menu, and the page can be used", async ({ page, visit, calls }) => {
  await visit("from-menus/Full");
  await open(page, "Dropdown", "Full screen", "pointer");
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  await expect(page.locator(":popover-open")).toHaveCount(0);
  await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
  await settled(page);
  await page.getByRole("button", { name: "Page", exact: true }).click();
  expect(await calls("press")).toEqual([["page"]]);
  expect(await calls("open")).toEqual([[true], [false]]);
});

for (const [what, kind] of [["select", "Chosen"], ["combobox", "Found"]] as const)
  test(`a value of a ${what} opens a dialog: it can be used, and the page after it`, async ({ page, visit, calls }) => {
    await visit(`from-menus/${kind}`);
    await opener(page).click();
    await page.getByRole("option", { name: "Apple" }).click();
    await use(page, calls, "pointer");
    expect(await calls("open")).toEqual([[true], [false]]);
  });

for (const [name, press] of [["a press", "pointer"], ["a key", "keyboard"]] as const)
  test(`a menu that closed without a word is noticed at ${name}`, async ({ page, visit, calls }) => {
    await visit("from-menus/Dropdown");
    await opener(page).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await settled(page);
    await page.evaluate(async () => {
      const stop = new AbortController();
      for (const type of ["beforetoggle", "toggle"]) addEventListener(type, (event) => event.stopImmediatePropagation(), { signal: stop.signal, capture: true });
      document.querySelector<HTMLElement>(":popover-open")!.hidePopover();
      await new Promise((done) => setTimeout(done, 50));
      stop.abort();
    });
    await expect(page.getByRole("menu")).toHaveCount(0);
    if (press === "keyboard") await page.keyboard.press("Shift");
    else {
      const { x, y } = (await page.getByRole("button", { name: "Page", exact: true }).boundingBox())!;
      await page.mouse.click(x + 3, y + 3);
    }
    await expect(opener(page)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("html")).not.toHaveAttribute("data-locked");
    expect(await calls("open")).toEqual([[true], [false]]);
    await page.getByRole("button", { name: "Page", exact: true }).click();
    expect(await calls("press")).toEqual([["page"]]);
  });
