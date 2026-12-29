import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const trigger = (page: Page): Locator => page.getByRole("button", { name: "Open", exact: false });
const item = (page: Page, name: string): Locator => page.getByRole("menuitem", { name, exact: true });
const menus = (page: Page): Locator => page.getByRole("menu");
const locked = (page: Page): Promise<boolean> => page.evaluate(() => getComputedStyle(document.documentElement).overflowY === "hidden");

const timed = (page: Page, menu: Locator, from: string, event: string): Promise<() => Promise<number>> =>
  menu.evaluateHandle(
    (popup, [text, name]) => {
      const start = [...document.querySelectorAll("button,[role=menuitem]")].find((element) => element.textContent === text)!;
      let began = 0;
      return new Promise<number>((done) => {
        start.addEventListener(name!, () => (began ||= performance.now()));
        popup.addEventListener("beforetoggle", (toggle) => (toggle as ToggleEvent).newState === "closed" && done(performance.now() - began));
      }).then((time) => ((globalThis as { took?: number }).took = time)) && null;
    },
    [from, event],
  ).then(() => async () => {
    await page.waitForFunction(() => "took" in globalThis);
    return page.evaluate(() => (globalThis as unknown as { took: number }).took);
  });

async function byKey(page: Page, key = "Enter"): Promise<void> {
  await trigger(page).focus();
  await page.keyboard.press(key);
}

test.describe("Dropdown Menu", () => {
  test.describe("keyboard", () => {
    test("moves with the arrow keys", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Two")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Three")).toBeFocused();
      await expect(item(page, "Three")).toHaveAttribute("aria-disabled", "true");
      await page.keyboard.press("ArrowUp");
      await expect(item(page, "Two")).toBeFocused();
    });

    test("moves with Home and End, and round the ends", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await page.keyboard.press("End");
      await expect(item(page, "Five")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("ArrowUp");
      await expect(item(page, "Five")).toBeFocused();
      await page.keyboard.press("Home");
      await expect(item(page, "One")).toBeFocused();
    });

    test("stops at the ends without loopFocus", async ({ page, visit }) => {
      await visit("dropdown-menu/NoLoop");
      await byKey(page);
      await page.keyboard.press("ArrowUp");
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("End");
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Five")).toBeFocused();
    });

    test("skips items hidden with CSS", async ({ page, visit }) => {
      await visit("dropdown-menu/Hidden");
      await byKey(page);
      await expect(item(page, "Two")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Three")).toBeFocused();
      await page.keyboard.press("ArrowUp");
      await expect(item(page, "Two")).toBeFocused();
    });

    for (const key of ["Enter", "Space", "ArrowDown"]) {
      test(`opens with ${key} and focuses the first item`, async ({ page, visit }) => {
        await visit("dropdown-menu/Basic");
        await byKey(page, key);
        await expect(item(page, "One")).toBeFocused();
      });
    }

    test("opens with ArrowUp and focuses the last item", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page, "ArrowUp");
      await expect(item(page, "Five")).toBeFocused();
    });

    test("Tab closes and goes to the next element", async ({ page, visit, browserName }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(menus(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "After" })).toBeFocused();
    });

    test("Shift+Tab closes and goes to the trigger", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });
  });

  test.describe("text navigation", () => {
    test("goes to the item that begins with what is typed", async ({ page, visit }) => {
      await visit("dropdown-menu/Letters");
      await byKey(page);
      await page.keyboard.press("c");
      await expect(item(page, "Ca")).toBeFocused();
      await page.keyboard.press("d");
      await expect(item(page, "Cd")).toBeFocused();
    });

    test("goes round the items of one letter", async ({ page, visit }) => {
      await visit("dropdown-menu/Letters");
      await byKey(page);
      for (const name of ["Ba", "Bb", "Ba"]) {
        await page.keyboard.press("b");
        await expect(item(page, name)).toBeFocused();
      }
    });

    test("skips items hidden with CSS", async ({ page, visit }) => {
      await visit("dropdown-menu/HiddenLetters");
      await byKey(page);
      await page.keyboard.press("b");
      await expect(item(page, "Bb")).toBeFocused();
    });

    test("finds diacritic characters", async ({ page, visit }) => {
      await visit("dropdown-menu/Diacritics");
      await byKey(page);
      await item(page, "Aa").dispatchEvent("keydown", { key: "ą", bubbles: true });
      await expect(item(page, "ąa")).toBeFocused();
    });

    test("Space while typing neither clicks nor opens a submenu", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Numbers");
      await byKey(page);
      await page.keyboard.type("Item 2");
      await expect(item(page, "Item 2")).toBeFocused();
      await expect(menus(page)).toHaveCount(1);
      await page.keyboard.press("Space");
      await expect(menus(page)).toHaveCount(1);
      expect(await calls("click")).toEqual([]);
    });

    test("Space opens a submenu when nothing is typed", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("Space");
      await expect(menus(page)).toHaveCount(2);
    });

    test("uses the label", async ({ page, visit }) => {
      await visit("dropdown-menu/Labels");
      await byKey(page);
      await page.keyboard.press("z");
      await expect(item(page, "Bb")).toBeFocused();
      await page.waitForTimeout(600);
      await page.keyboard.press("y");
      await expect(item(page, "Cc")).toBeFocused();
    });
  });

  test.describe("submenus", () => {
    for (const [name, forward, back] of [
      ["Basic", "ArrowRight", "ArrowLeft"],
      ["Rtl", "ArrowLeft", "ArrowRight"],
    ] as const) {
      test(`opens with ${forward} and closes with ${back} in ${name}`, async ({ page, visit }) => {
        await visit(`dropdown-menu/${name}`);
        await byKey(page);
        await item(page, "Four").focus();
        await page.keyboard.press(forward);
        await expect(item(page, "Four a")).toBeFocused();
        await expect(item(page, "Four")).toHaveAttribute("aria-expanded", "true");
        await page.keyboard.press(back);
        await expect(menus(page)).toHaveCount(1);
        await expect(item(page, "Four")).toBeFocused();
        await expect(item(page, "Four")).toHaveAttribute("aria-expanded", "false");
      });
    }

    test("Escape closes the submenu only", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(1);
      await expect(item(page, "Four")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });

    test("Escape closes all with closeParentOnEsc", async ({ page, visit }) => {
      await visit("dropdown-menu/EscapeAll");
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("ArrowRight");
      await expect(item(page, "Four a")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });

    test("opens on hover, stays while inside and closes on a sibling", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await trigger(page).click();
      await item(page, "Four").hover();
      await expect(menus(page)).toHaveCount(2);
      await item(page, "Four b").hover();
      await expect(menus(page)).toHaveCount(3);
      await item(page, "Four a").hover();
      await expect(menus(page)).toHaveCount(2);
      await item(page, "One").hover();
      await expect(menus(page)).toHaveCount(1);
    });

    test("opens on click only with openOnHover={false}", async ({ page, visit }) => {
      await visit("dropdown-menu/ClickSub");
      await trigger(page).click();
      await item(page, "Four").hover();
      await page.waitForTimeout(300);
      await expect(menus(page)).toHaveCount(1);
      await item(page, "Four").click();
      await expect(menus(page)).toHaveCount(2);
    });

    test("a disabled one does not open", async ({ page, visit }) => {
      await visit("dropdown-menu/DisabledSub");
      await byKey(page);
      await item(page, "Four").focus();
      for (const key of ["ArrowRight", "Enter", "Space"]) await page.keyboard.press(key);
      await expect(menus(page)).toHaveCount(1);
      await expect(item(page, "Four")).toHaveAttribute("aria-disabled", "true");
    });

    test("a press outside closes the whole tree", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowRight");
      await expect(menus(page)).toHaveCount(3);
      await page.mouse.click(900, 600);
      await expect(menus(page)).toHaveCount(0);
    });

    test("an item inside closes the whole tree", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });

    test("waits closeDelay once before it closes for a sibling", async ({ page, visit }) => {
      await visit("dropdown-menu/HoverDelays");
      await trigger(page).hover();
      await item(page, "Four").hover();
      await expect(menus(page)).toHaveCount(2);
      const took = await timed(page, menus(page).nth(1), "One", "pointermove");
      const box = (await item(page, "One").boundingBox())!;
      await page.mouse.move(box.x + 10, box.y + 5);
      await page.waitForTimeout(150);
      await page.mouse.move(box.x + 14, box.y + 6);
      await expect(menus(page)).toHaveCount(1);
      const time = await took();
      expect(time).toBeGreaterThanOrEqual(299);
      expect(time).toBeLessThan(440);
    });
  });

  test.describe("mouse", () => {
    test("the trigger opens and closes, with aria-expanded", async ({ page, visit }) => {
      await visit("dropdown-menu/NonModal");
      await expect(trigger(page)).toHaveAttribute("aria-haspopup", "menu");
      await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
      await trigger(page).click();
      await expect(menus(page)).toHaveCount(1);
      await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
      await trigger(page).click();
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
    });

    test("a disabled trigger does not open", async ({ page, visit }) => {
      await visit("dropdown-menu/DisabledTrigger");
      await expect(trigger(page)).toBeDisabled();
      await trigger(page).click({ force: true });
      await expect(menus(page)).toHaveCount(0);
    });

    test("press, drag to an item and release clicks it", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Clicks");
      await trigger(page).hover();
      await page.mouse.down();
      await expect(menus(page)).toHaveCount(1);
      await page.waitForTimeout(210);
      await item(page, "Closes").hover();
      await page.mouse.up();
      await expect(menus(page)).toHaveCount(0);
      expect(await calls("click")).toEqual([["closes"]]);
    });

    test("press, drag outside and release closes", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await trigger(page).hover();
      await page.mouse.down();
      await expect(menus(page)).toHaveCount(1);
      await page.waitForTimeout(210);
      await page.mouse.move(900, 600, { steps: 4 });
      await page.mouse.up();
      await expect(menus(page)).toHaveCount(0);
    });

    test("highlights the item under the mouse", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await trigger(page).click();
      await item(page, "Two").hover();
      await expect(item(page, "Two")).toBeFocused();
      await page.mouse.move(900, 600);
      await expect(item(page, "Two")).not.toBeFocused();
      await expect(menus(page)).toBeFocused();
    });

    test("does not with highlightItemOnHover={false}", async ({ page, visit }) => {
      await visit("dropdown-menu/NoHighlight");
      await trigger(page).click();
      await item(page, "Two").hover();
      await item(page, "Four").hover();
      await expect(menus(page).first()).toBeFocused();
    });
  });

  test.describe("openOnHover", () => {
    test("opens on hover and closes when the mouse leaves", async ({ page, visit }) => {
      await visit("dropdown-menu/Hover");
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
      await item(page, "One").hover();
      await page.waitForTimeout(150);
      await expect(menus(page)).toHaveCount(1);
      await item(page, "Four").hover();
      await expect(menus(page)).toHaveCount(2);
      await item(page, "Four a").hover();
      await page.waitForTimeout(150);
      await expect(menus(page)).toHaveCount(2);
      await page.mouse.move(900, 600);
      await expect(menus(page)).toHaveCount(0);
    });

    test("waits closeDelay", async ({ page, visit }) => {
      await visit("dropdown-menu/HoverDelays");
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
      const took = await timed(page, menus(page), "Open", "pointerleave");
      await page.mouse.move(900, 600);
      await expect(menus(page)).toHaveCount(0);
      expect(await took()).toBeGreaterThanOrEqual(299);
    });

    test("a quick click keeps it open, a patient click closes it", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("dropdown-menu/Hover");
      await page.clock.pauseAt(60_000);
      await trigger(page).hover();
      await page.clock.runFor(100);
      await expect(menus(page)).toHaveCount(1);
      expect(await locked(page)).toBe(false);
      await page.clock.runFor(490);
      await page.mouse.down();
      await page.mouse.up();
      await expect(menus(page)).toHaveCount(1);
      expect(await locked(page)).toBe(true);
      await page.keyboard.press("Escape");
      await page.mouse.move(900, 600);
      await page.clock.runFor(100);
      await expect(menus(page)).toHaveCount(0);
      await trigger(page).hover();
      await page.clock.runFor(100);
      await expect(menus(page)).toHaveCount(1);
      await page.clock.runFor(510);
      await page.mouse.down();
      await page.mouse.up();
      await expect(menus(page)).toHaveCount(0);
    });

    test("a menu opened by click stays when the mouse leaves", async ({ page, visit }) => {
      await visit("dropdown-menu/Hover");
      await byKey(page);
      await item(page, "One").hover();
      await page.mouse.move(900, 600);
      await page.waitForTimeout(200);
      await expect(menus(page)).toHaveCount(1);
    });
  });

  test.describe("items", () => {
    test("a click calls onClick and closes, by mouse and by key", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Clicks");
      await trigger(page).click();
      await item(page, "Closes").click();
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
      await byKey(page);
      await page.keyboard.press("Enter");
      await expect(menus(page)).toHaveCount(0);
      expect(await calls("click")).toEqual([["closes"], ["closes"]]);
    });

    test("closeOnClick={false} and preventDefault() keep it open", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Clicks");
      await trigger(page).click();
      await item(page, "Stays").click();
      await item(page, "Prevents").click();
      await expect(menus(page)).toHaveCount(1);
      expect(await calls("click")).toEqual([["stays"], ["prevents"]]);
    });

    test("a disabled item takes focus and nothing else", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Clicks");
      await byKey(page);
      await item(page, "Disabled").focus();
      await expect(item(page, "Disabled")).toBeFocused();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      await item(page, "Disabled").dispatchEvent("click");
      await expect(menus(page)).toHaveCount(1);
      expect(await calls("click")).toEqual([]);
    });

    test("a group is named by its label", async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      await trigger(page).click();
      await expect(page.getByRole("group", { name: "Account" })).toBeVisible();
      await expect(menus(page)).toHaveAccessibleName("Open");
    });
  });

  test.describe("checkbox items", () => {
    const check = (page: Page, name: string): Locator => page.getByRole("menuitemcheckbox", { name });

    test("tick and untick, report it and stay open", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Checks");
      await trigger(page).click();
      await expect(check(page, "On")).toBeChecked();
      await expect(check(page, "Off")).not.toBeChecked();
      await expect(check(page, "Off").locator("svg")).toBeHidden();
      await check(page, "Off").click();
      await expect(check(page, "Off")).toBeChecked();
      await expect(check(page, "Off").locator("svg")).toBeVisible();
      await check(page, "Off").focus();
      await page.keyboard.press("Space");
      await expect(check(page, "Off")).not.toBeChecked();
      expect(await calls("change")).toEqual([[true], [false]]);
      await expect(menus(page)).toHaveCount(1);
    });

    test("keep their state when the menu opens again", async ({ page, visit }) => {
      await visit("dropdown-menu/Checks");
      await trigger(page).click();
      await check(page, "Off").click();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await trigger(page).click();
      await expect(check(page, "Off")).toBeChecked();
    });

    test("disabled ones do nothing, a prevented change is not made, closeOnClick closes", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Checks");
      await byKey(page);
      await check(page, "Disabled").focus();
      await page.keyboard.press("Enter");
      await expect(check(page, "Disabled")).not.toBeChecked();
      expect(await calls("change")).toEqual([]);
      await check(page, "Refuses").click();
      await expect(check(page, "Refuses")).not.toBeChecked();
      await check(page, "Closes").click();
      await expect(menus(page)).toHaveCount(0);
    });
  });

  test.describe("radio items", () => {
    const radio = (page: Page, name: string): Locator => page.getByRole("menuitemradio", { name });

    test("one is picked at a time, reported and kept", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Radios");
      await trigger(page).click();
      await expect(page.getByRole("group", { name: "Numbers" })).toBeVisible();
      await expect(radio(page, "Two")).toBeChecked();
      await expect(radio(page, "One")).not.toBeChecked();
      await radio(page, "One").click();
      await expect(radio(page, "One")).toBeChecked();
      await expect(radio(page, "Two")).not.toBeChecked();
      expect(await calls("change")).toEqual([["one"]]);
      await expect(menus(page)).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await trigger(page).click();
      await expect(radio(page, "One")).toBeChecked();
    });

    for (const key of ["Enter", "Space"]) {
      test(`${key} picks`, async ({ page, visit }) => {
        await visit("dropdown-menu/Radios");
        await byKey(page);
        await expect(radio(page, "One")).toBeFocused();
        await page.keyboard.press(key);
        await expect(radio(page, "One")).toBeChecked();
      });
    }

    test("a disabled one is not picked, a prevented change is not made, closeOnClick closes", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Radios");
      await byKey(page);
      await radio(page, "Three").focus();
      await page.keyboard.press("Enter");
      await expect(radio(page, "Three")).not.toBeChecked();
      await radio(page, "Four").click();
      await expect(radio(page, "Four")).not.toBeChecked();
      await expect(radio(page, "Two")).toBeChecked();
      await expect(menus(page)).toHaveCount(1);
      await radio(page, "Five").click();
      await expect(menus(page)).toHaveCount(0);
      expect(await calls("change")).toEqual([["four"], ["five"]]);
    });
  });

  test.describe("modal", () => {
    test("locks scrolling and the page", async ({ page, visit, calls }) => {
      await visit("dropdown-menu/Tall");
      await trigger(page).click();
      expect(await locked(page)).toBe(true);
      await page.getByRole("button", { name: "After" }).click({ force: true });
      await expect(menus(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "After" })).not.toBeFocused();
      expect(await locked(page)).toBe(false);
      expect(await calls("click")).toEqual([]);
    });

    test("not with modal={false}", async ({ page, visit }) => {
      await visit("dropdown-menu/NonModal");
      await trigger(page).click();
      expect(await locked(page)).toBe(false);
    });

    test.describe("by touch", () => {
      test.use({ hasTouch: true });

      test("scrolling stays free under a narrow menu", async ({ page, visit }) => {
        await visit("dropdown-menu/Tall");
        await trigger(page).tap();
        await expect(menus(page)).toHaveCount(1);
        expect(await locked(page)).toBe(false);
      });

      test("scrolling is locked under a menu as wide as the screen", async ({ page, visit }) => {
        await visit("dropdown-menu/Wide");
        await trigger(page).tap();
        await expect(menus(page)).toHaveCount(1);
        expect(await locked(page)).toBe(true);
      });
    });
  });

  test("side, sideOffset and alignOffset place it", async ({ page, visit }) => {
    await visit("dropdown-menu/Offsets");
    await trigger(page).click();
    await settled(page);
    const from = (await trigger(page).boundingBox())!;
    const to = (await menus(page).boundingBox())!;
    expect(to.x).toBeCloseTo(from.x + from.width + 7, 0);
    expect(to.y).toBeCloseTo(from.y + 5, 0);
    await expect(menus(page)).toHaveAttribute("data-side", "right");
  });
});
