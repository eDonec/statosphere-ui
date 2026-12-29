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

for (const [title, at] of [
  ["Dropdown Menu", "dropdown-menu"],
  ["Dropdown Menu with a trigger elsewhere", "dropdown-menu-away"],
] as const)
  test.describe(title, () => {
  test.describe("keyboard", () => {
    test("moves with the arrow keys", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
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
      await visit(`${at}/Basic`);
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
      await visit(`${at}/NoLoop`);
      await byKey(page);
      await page.keyboard.press("ArrowUp");
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("End");
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Five")).toBeFocused();
    });

    test("skips items hidden with CSS", async ({ page, visit }) => {
      await visit(`${at}/Hidden`);
      await byKey(page);
      await expect(item(page, "Two")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Three")).toBeFocused();
      await page.keyboard.press("ArrowUp");
      await expect(item(page, "Two")).toBeFocused();
    });

    for (const key of ["Enter", "Space", "ArrowDown"]) {
      test(`opens with ${key} and focuses the first item`, async ({ page, visit }) => {
        await visit(`${at}/Basic`);
        await byKey(page, key);
        await expect(item(page, "One")).toBeFocused();
      });
    }

    test("opens with ArrowUp and focuses the last item", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
      await byKey(page, "ArrowUp");
      await expect(item(page, "Five")).toBeFocused();
    });

    test("Tab closes and goes to the next element", async ({ page, visit, browserName }) => {
      await visit(`${at}/Basic`);
      await byKey(page);
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(menus(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "After" })).toBeFocused();
    });

    test("Shift+Tab closes and goes to the trigger", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
      await byKey(page);
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });
  });

  test.describe("text navigation", () => {
    test("goes to the item that begins with what is typed", async ({ page, visit }) => {
      await visit(`${at}/Letters`);
      await byKey(page);
      await page.keyboard.press("c");
      await expect(item(page, "Ca")).toBeFocused();
      await page.keyboard.press("d");
      await expect(item(page, "Cd")).toBeFocused();
    });

    test("goes round the items of one letter", async ({ page, visit }) => {
      await visit(`${at}/Letters`);
      await byKey(page);
      for (const name of ["Ba", "Bb", "Ba"]) {
        await page.keyboard.press("b");
        await expect(item(page, name)).toBeFocused();
      }
    });

    test("skips items hidden with CSS", async ({ page, visit }) => {
      await visit(`${at}/HiddenLetters`);
      await byKey(page);
      await page.keyboard.press("b");
      await expect(item(page, "Bb")).toBeFocused();
    });

    test("finds diacritic characters", async ({ page, visit }) => {
      await visit(`${at}/Diacritics`);
      await byKey(page);
      await item(page, "Aa").dispatchEvent("keydown", { key: "ą", bubbles: true });
      await expect(item(page, "ąa")).toBeFocused();
    });

    test("Space while typing neither clicks nor opens a submenu", async ({ page, visit, calls }) => {
      await visit(`${at}/Numbers`);
      await byKey(page);
      await page.keyboard.type("Item 2");
      await expect(item(page, "Item 2")).toBeFocused();
      await expect(menus(page)).toHaveCount(1);
      await page.keyboard.press("Space");
      await expect(menus(page)).toHaveCount(1);
      expect(await calls("click")).toEqual([]);
    });

    test("Space opens a submenu when nothing is typed", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("Space");
      await expect(menus(page)).toHaveCount(2);
    });

    test("uses the label", async ({ page, visit }) => {
      await visit(`${at}/Labels`);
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
        await visit(`${at}/${name}`);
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
      await visit(`${at}/Basic`);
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
      await visit(`${at}/EscapeAll`);
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("ArrowRight");
      await expect(item(page, "Four a")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });

    test("opens on hover, stays while inside and closes on a sibling", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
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
      await visit(`${at}/ClickSub`);
      await trigger(page).click();
      await item(page, "Four").hover();
      await page.waitForTimeout(300);
      await expect(menus(page)).toHaveCount(1);
      await item(page, "Four").click();
      await expect(menus(page)).toHaveCount(2);
    });

    test("a disabled one does not open", async ({ page, visit }) => {
      await visit(`${at}/DisabledSub`);
      await byKey(page);
      await item(page, "Four").focus();
      for (const key of ["ArrowRight", "Enter", "Space"]) await page.keyboard.press(key);
      await expect(menus(page)).toHaveCount(1);
      await expect(item(page, "Four")).toHaveAttribute("aria-disabled", "true");
      await item(page, "One").hover();
      await item(page, "Four").hover();
      await page.waitForTimeout(200);
      await expect(menus(page)).toHaveCount(1);
    });

    test("a press outside closes the whole tree", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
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
      await visit(`${at}/Basic`);
      await byKey(page);
      await item(page, "Four").focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });

    test("waits closeDelay once before it closes for a sibling", async ({ page, visit }) => {
      await visit(`${at}/HoverDelays`);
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
      await visit(`${at}/NonModal`);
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
      await visit(`${at}/DisabledTrigger`);
      await expect(trigger(page)).toBeDisabled();
      await trigger(page).click({ force: true });
      await expect(menus(page)).toHaveCount(0);
    });

    test("press, drag to an item and release clicks it", async ({ page, visit, calls }) => {
      await visit(`${at}/Clicks`);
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
      await visit(`${at}/Basic`);
      await trigger(page).hover();
      await page.mouse.down();
      await expect(menus(page)).toHaveCount(1);
      await page.waitForTimeout(210);
      await page.mouse.move(900, 600, { steps: 4 });
      await page.mouse.up();
      await expect(menus(page)).toHaveCount(0);
    });

    test("highlights the item under the mouse", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
      await trigger(page).click();
      await item(page, "Two").hover();
      await expect(item(page, "Two")).toBeFocused();
      await page.mouse.move(900, 600);
      await expect(item(page, "Two")).not.toBeFocused();
      await expect(menus(page)).toBeFocused();
    });

    test("does not with highlightItemOnHover={false}", async ({ page, visit }) => {
      await visit(`${at}/NoHighlight`);
      await trigger(page).click();
      await item(page, "Two").hover();
      await item(page, "Four").hover();
      await expect(menus(page).first()).toBeFocused();
    });
  });

  test.describe("openOnHover", () => {
    test("opens on hover and closes when the mouse leaves", async ({ page, visit }) => {
      await visit(`${at}/Hover`);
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
      await visit(`${at}/HoverDelays`);
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
      const took = await timed(page, menus(page), "Open", "pointerleave");
      await page.mouse.move(900, 600);
      await expect(menus(page)).toHaveCount(0);
      expect(await took()).toBeGreaterThanOrEqual(299);
    });

    test("a quick click keeps it open, a patient click closes it", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit(`${at}/Hover`);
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
      await visit(`${at}/Hover`);
      await byKey(page);
      await item(page, "One").hover();
      await page.mouse.move(900, 600);
      await page.waitForTimeout(200);
      await expect(menus(page)).toHaveCount(1);
    });
  });

  test.describe("items", () => {
    test("a click calls onClick and closes, by mouse and by key", async ({ page, visit, calls }) => {
      await visit(`${at}/Clicks`);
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
      await visit(`${at}/Clicks`);
      await trigger(page).click();
      await item(page, "Stays").click();
      await item(page, "Prevents").click();
      await expect(menus(page)).toHaveCount(1);
      expect(await calls("click")).toEqual([["stays"], ["prevents"]]);
    });

    test("a disabled item takes focus and nothing else", async ({ page, visit, calls }) => {
      await visit(`${at}/Clicks`);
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
      await visit(`${at}/Basic`);
      await trigger(page).click();
      await expect(page.getByRole("group", { name: "Account" })).toBeVisible();
      await expect(menus(page)).toHaveAccessibleName("Open");
    });
  });

  test.describe("checkbox items", () => {
    const check = (page: Page, name: string): Locator => page.getByRole("menuitemcheckbox", { name });

    test("tick and untick, report it and stay open", async ({ page, visit, calls }) => {
      await visit(`${at}/Checks`);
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
      await visit(`${at}/Checks`);
      await trigger(page).click();
      await check(page, "Off").click();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await trigger(page).click();
      await expect(check(page, "Off")).toBeChecked();
    });

    test("disabled ones do nothing, a prevented change is not made, closeOnClick closes", async ({ page, visit, calls }) => {
      await visit(`${at}/Checks`);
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
      await visit(`${at}/Radios`);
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
        await visit(`${at}/Radios`);
        await byKey(page);
        await expect(radio(page, "One")).toBeFocused();
        await page.keyboard.press(key);
        await expect(radio(page, "One")).toBeChecked();
      });
    }

    test("a disabled one is not picked, a prevented change is not made, closeOnClick closes", async ({ page, visit, calls }) => {
      await visit(`${at}/Radios`);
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
      await visit(`${at}/Tall`);
      await trigger(page).click();
      expect(await locked(page)).toBe(true);
      await page.getByRole("button", { name: "After" }).click({ force: true });
      await expect(menus(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "After" })).not.toBeFocused();
      expect(await locked(page)).toBe(false);
      expect(await calls("click")).toEqual([]);
    });

    test("not with modal={false}", async ({ page, visit }) => {
      await visit(`${at}/NonModal`);
      await trigger(page).click();
      expect(await locked(page)).toBe(false);
    });

    test.describe("by touch", () => {
      test.use({ hasTouch: true });

      test("scrolling stays free under a narrow menu", async ({ page, visit }) => {
        await visit(`${at}/Tall`);
        await trigger(page).tap();
        await expect(menus(page)).toHaveCount(1);
        expect(await locked(page)).toBe(false);
      });

      test("scrolling is locked under a menu as wide as the screen", async ({ page, visit }) => {
        await visit(`${at}/Wide`);
        await trigger(page).tap();
        await expect(menus(page)).toHaveCount(1);
        expect(await locked(page)).toBe(true);
      });
    });
  });

  test("side, sideOffset and alignOffset place it", async ({ page, visit }) => {
    await visit(`${at}/Offsets`);
    await trigger(page).click();
    await settled(page);
    const from = (await trigger(page).boundingBox())!;
    const to = (await menus(page).boundingBox())!;
    expect(to.x).toBeCloseTo(from.x + from.width + 7, 0);
    expect(to.y).toBeCloseTo(from.y + 5, 0);
    await expect(menus(page)).toHaveAttribute("data-side", "right");
  });

  test.describe("opened from the start", () => {
    test("defaultOpen", async ({ page, visit }) => {
      await visit(`${at}/Opened`);
      await expect(menus(page)).toHaveCount(1);
      await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
    });

    for (const name of ["Opened", "OpenedOnHover"])
      test(`stays when the pointer goes over it and away (${name})`, async ({ page, visit }) => {
        await visit(`${at}/${name}`);
        await item(page, "One").hover();
        await page.mouse.move(900, 600);
        await page.waitForTimeout(200);
        await expect(menus(page)).toHaveCount(1);
      });

    test("a disabled menu neither moves, runs, closes nor opens a submenu", async ({ page, visit, calls }) => {
      await visit(`${at}/OpenedOff`);
      await item(page, "Alpha").focus();
      await page.keyboard.press("b");
      await expect(item(page, "Beta")).not.toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(item(page, "Beta")).not.toBeFocused();
      await item(page, "Beta").hover({ force: true });
      await expect(item(page, "Beta")).not.toBeFocused();
      await item(page, "Alpha").click({ force: true });
      await expect(item(page, "Submenu")).toHaveAttribute("aria-disabled", "true");
      await item(page, "Submenu").click({ force: true });
      await page.waitForTimeout(100);
      await expect(menus(page)).toHaveCount(1);
      expect(await calls("click")).toEqual([]);
    });
  });

  test.describe("a menu that lies", () => {
    for (const [name, forward] of [["Lying", "ArrowRight"], ["LyingRtl", "ArrowLeft"]] as const)
      test(`goes on with ${forward}, opens a submenu with ArrowDown and closes it with ArrowUp (${name})`, async ({ page, visit }) => {
        await visit(`${at}/${name}`);
        await byKey(page);
        for (const next of ["Two", "Three", "Four"]) {
          await page.keyboard.press(forward);
          await expect(item(page, next)).toBeFocused();
        }
        await page.keyboard.press("ArrowDown");
        await expect(menus(page)).toHaveCount(2);
        await expect(item(page, "Four a")).toBeFocused();
        await page.keyboard.press("ArrowUp");
        await expect(menus(page)).toHaveCount(1);
        await expect(item(page, "Four")).toBeFocused();
      });
  });

  test("ArrowLeft in an upright submenu of a menu that lies closes it and goes on to the item before", async ({ page, visit }) => {
    await visit(`${at}/LyingOverUpright`);
    await byKey(page);
    await item(page, "Four").focus();
    await page.keyboard.press("ArrowDown");
    await expect(item(page, "Four a")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(menus(page)).toHaveCount(2);
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowLeft");
    await expect(menus(page)).toHaveCount(1);
    await expect(item(page, "Three")).toBeFocused();
  });

  test("Shift+Tab in a submenu goes back to what opened it", async ({ page, visit, browserName }) => {
    await visit(`${at}/Basic`);
    await trigger(page).click();
    await item(page, "Four").hover();
    await expect(menus(page)).toHaveCount(2);
    await item(page, "Four a").focus();
    await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab");
    await expect(menus(page)).toHaveCount(1);
    await expect(item(page, "Four")).toBeFocused();
  });

  test("letters pass over what has no text, and find text in parts", async ({ page, visit }) => {
    await visit(`${at}/Drawn`);
    await byKey(page);
    await page.keyboard.press("b");
    await expect(page.getByRole("menuitem").nth(3)).toBeFocused();
    await page.keyboard.type("c");
    await expect(page.getByRole("menuitem").nth(3)).toBeFocused();
  });

  test("letters find a submenu by the number after a space", async ({ page, visit }) => {
    await visit(`${at}/SubNumbers`);
    await byKey(page);
    await page.keyboard.type("Item 2");
    await expect(item(page, "Item 2")).toBeFocused();
    await expect(menus(page)).toHaveCount(1);
  });

  test.describe("a dialog in a menu", () => {
    test("Shift+Tab in it leaves both open", async ({ page, visit, browserName }) => {
      await visit(`${at}/WithDialogs`);
      await trigger(page).click();
      await item(page, "Open dialog").click();
      await page.getByRole("button", { name: "Inside the dialog" }).focus();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab");
      await page.waitForTimeout(100);
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.locator("[data-slot=dropdown-menu-content]")).toBeVisible();
    });

    for (const [name, role] of [["Open dialog", "dialog"], ["Open alert", "alertdialog"]] as const)
      test(`keeps the focus when the pointer leaves the item (${name})`, async ({ page, visit }) => {
        await visit(`${at}/WithDialogs`);
        await trigger(page).click();
        await item(page, name).click();
        await expect(page.getByRole(role)).toBeVisible();
        await page.mouse.move(900, 600);
        await page.locator("[role=menuitem]", { hasText: name }).dispatchEvent("pointerout", { pointerType: "mouse", bubbles: true });
        await page.waitForTimeout(100);
        await expect(page.getByRole(role).getByRole("button")).toBeFocused();
      });
  });

  test.describe("focus after closing", () => {
    test("Escape while the pointer is over an item, and the pointer leaves", async ({ page, visit }) => {
      await visit(`${at}/Basic`);
      await trigger(page).click();
      await item(page, "One").hover();
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("Escape");
      await page.mouse.move(900, 600);
      await expect(menus(page)).toHaveCount(0);
      await page.waitForTimeout(100);
      await expect(trigger(page)).toBeFocused();
    });

    test("nothing in the closed menu takes a tab stop", async ({ page, visit, browserName }) => {
      const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
      await visit(`${at}/Basic`);
      await byKey(page);
      await page.keyboard.press(tab);
      await expect(page.getByRole("button", { name: "After" })).toBeFocused();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab");
      await expect(trigger(page)).toBeFocused();
    });
  });

  for (const [name, role] of [["CheckNumbers", "menuitemcheckbox"], ["RadioNumbers", "menuitemradio"]] as const)
    test(`Space while typing does not pick (${name})`, async ({ page, visit, calls }) => {
      await visit(`${at}/${name}`);
      await byKey(page);
      await page.keyboard.type("Item 2");
      await expect(page.getByRole(role, { name: "Item 2" })).toBeFocused();
      await page.keyboard.press("Space");
      await expect(page.getByRole(role, { checked: true })).toHaveCount(0);
      expect(await calls("change")).toEqual([]);
    });

  test.describe("finalFocus", () => {
    test("names what gets the focus after closing", async ({ page, visit }) => {
      await visit(`${at}/FinalElsewhere`);
      for (const close of [() => page.keyboard.press("Escape"), () => item(page, "One").click()]) {
        await trigger(page).click();
        await expect(menus(page)).toHaveCount(1);
        await close();
        await expect(page.getByLabel("Elsewhere")).toBeFocused();
      }
    });

    test("false: the trigger does not get it", async ({ page, visit }) => {
      await visit(`${at}/FinalNone`);
      await trigger(page).click();
      await item(page, "One").click();
      await expect(menus(page)).toHaveCount(0);
      await expect(trigger(page)).not.toBeFocused();
      await page.waitForTimeout(100);
      await expect(trigger(page)).not.toBeFocused();
    });
  });

  test("the keys go over the items that are left when some go away", async ({ page, visit }) => {
    await visit(`${at}/Dynamic`);
    await byKey(page, "ArrowDown");
    await expect(page.getByRole("menuitem")).toHaveCount(3);
    for (const name of ["Favorite", "Share", "Add to Library"]) {
      await page.keyboard.press("ArrowDown");
      await expect(item(page, name)).toBeFocused();
    }
  });

  test.describe("openOnHover and clicks", () => {
    test("a click before the delay is over keeps it open when the pointer leaves", async ({ page, visit }) => {
      await visit(`${at}/HoverLate`);
      await trigger(page).hover();
      await page.waitForTimeout(100);
      await page.mouse.down();
      await page.mouse.up();
      await expect(menus(page)).toHaveCount(1);
      await page.mouse.move(900, 600);
      await page.waitForTimeout(400);
      await expect(menus(page)).toHaveCount(1);
    });

    test("a quick click keeps it open when the pointer leaves", async ({ page, visit }) => {
      await visit(`${at}/Hover`);
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
      await page.mouse.down();
      await page.mouse.up();
      await page.mouse.move(900, 600);
      await page.waitForTimeout(200);
      await expect(menus(page)).toHaveCount(1);
    });

    test("opens again on hover after an item was clicked", async ({ page, visit }) => {
      await visit(`${at}/Hover`);
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
      await page.mouse.down();
      await page.mouse.up();
      await item(page, "One").click();
      await expect(menus(page)).toHaveCount(0);
      await page.mouse.move(900, 600);
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
    });

    test("a click after the pointer left and came back keeps it open", async ({ page, visit }) => {
      await visit(`${at}/HoverDelays`);
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
      await page.waitForTimeout(550);
      await page.mouse.move(900, 600);
      await page.waitForTimeout(50);
      await trigger(page).hover();
      await expect(menus(page)).toHaveCount(1);
    });

    test("a submenu opens while the pointer goes on moving", async ({ page, visit }) => {
      await visit(`${at}/Opened`);
      await settled(page);
      const box = (await item(page, "Four").boundingBox())!;
      for (let at = 0; at < 8; at += 1) {
        await page.mouse.move(box.x + 5 + at * 4, box.y + 5);
        await page.waitForTimeout(25);
      }
      await expect(menus(page)).toHaveCount(2);
    });
  });
});

for (const [title, name] of [
  ["Dropdown Menu with several triggers", "Several"],
  ["Dropdown Menu with several triggers elsewhere", "SeveralAway"],
] as const)
  test.describe(title, () => {
    const names = ["First", "Second", "Third"];
    const opener = (page: Page, text: string): Locator => page.getByRole("button", { name: text });

    test("each opens the one menu, under itself, named by itself, and gets the focus back", async ({ page, visit }) => {
      await visit(`dropdown-menu/${name}`);
      await menus(page).evaluateAll(() => 0);
      await expect(page.locator("[data-slot=dropdown-menu-content]")).toHaveCount(1);
      for (const text of [...names, ...names]) {
        await opener(page, text).click();
        await expect(menus(page)).toHaveCount(1);
        await settled(page);
        await expect(menus(page)).toHaveAccessibleName(text);
        for (const other of names) await expect(opener(page, other)).toHaveAttribute("aria-expanded", `${other === text}`);
        const from = (await opener(page, text).boundingBox())!;
        const to = (await menus(page).boundingBox())!;
        expect(to.x).toBeCloseTo(from.x, 0);
        expect(Math.min(Math.abs(to.y - from.y - from.height), Math.abs(from.y - to.y - to.height))).toBeLessThan(6);
        await expect(menus(page)).toHaveCSS("scale", "none");
        await page.keyboard.press("Escape");
        await expect(menus(page)).toHaveCount(0);
        await expect(opener(page, text)).toBeFocused();
      }
    });

    test("the keys go through a submenu from any of them", async ({ page, visit }) => {
      await visit(`dropdown-menu/${name}`);
      for (const text of names) {
        await opener(page, text).focus();
        await page.keyboard.press("Enter");
        await expect(item(page, "One")).toBeFocused();
        await item(page, "Four").focus();
        await page.keyboard.press("ArrowRight");
        await expect(item(page, "Four a")).toBeFocused();
        await page.keyboard.press("ArrowLeft");
        await expect(item(page, "Four")).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(menus(page)).toHaveCount(0);
        await expect(opener(page, text)).toBeFocused();
      }
    });

    test("a submenu opens by click where hover is off", async ({ page, visit }) => {
      await visit(`dropdown-menu/${name}ClickSub`);
      await opener(page, "Second").click();
      await item(page, "Four").hover();
      await page.waitForTimeout(200);
      await expect(menus(page)).toHaveCount(1);
      await item(page, "Four").click();
      await expect(menus(page)).toHaveCount(2);
    });

    test("a press outside closes every level", async ({ page, visit }) => {
      await visit(`dropdown-menu/${name}`);
      await opener(page, "Second").focus();
      await page.keyboard.press("Enter");
      await item(page, "Four").focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowRight");
      await expect(menus(page)).toHaveCount(3);
      await page.mouse.click(1200, 700);
      await expect(menus(page)).toHaveCount(0);
    });

    test("press, drag to an item of a submenu and release clicks it", async ({ page, visit }) => {
      await visit(`dropdown-menu/${name}`);
      await opener(page, "Second").hover();
      await page.mouse.down();
      await expect(menus(page)).toHaveCount(1);
      await item(page, "Four").hover();
      await expect(menus(page)).toHaveCount(2);
      await page.waitForTimeout(250);
      await item(page, "Four a").hover();
      await page.mouse.up();
      await expect(menus(page)).toHaveCount(0);
    });
  });

test.describe("Dropdown Menu parts", () => {
  test("forwards props, class and style to every part", async ({ page, visit }) => {
    await visit("dropdown-menu/Parts");
    await expect(page.locator("[data-slot=dropdown-menu-content]")).toHaveId("parts");
    for (const part of ["trigger", "popup", "group", "label", "item", "separator", "checkbox-item", "radio-group", "radio-item", "sub-trigger", "sub-content"]) {
      const one = page.getByTestId(part);
      await expect(one).toHaveAttribute("lang", "fr");
      await expect(one).toHaveClass(/(^| )custom( |$)/);
      await expect(one).toHaveCSS("color", "rgb(0, 128, 0)");
    }
    const roles = { popup: "menu", group: "group", label: "presentation", item: "menuitem", separator: "separator", "checkbox-item": "menuitemcheckbox", "radio-group": "group", "radio-item": "menuitemradio", "sub-trigger": "menuitem", "sub-content": "menu" };
    for (const [part, role] of Object.entries(roles)) await expect(page.getByTestId(part)).toHaveAttribute("role", role);
    const trigger = page.getByTestId("trigger");
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("popovertarget", "parts");
    await expect(page.getByTestId("sub-trigger")).toHaveAttribute("aria-haspopup", "menu");
  });

  test("a disabled native trigger is a disabled button", async ({ page, visit }) => {
    await visit("dropdown-menu/DisabledRendered");
    await expect(page.getByRole("button", { name: "Native" })).toBeDisabled();
    await page.getByRole("button", { name: "Native" }).click({ force: true });
    await page.waitForTimeout(50);
    await expect(menus(page)).toHaveCount(0);
  });

  test("a native trigger opens by each key, and has no role in a popover", async ({ page, visit }) => {
    await visit("dropdown-menu/InPopover");
    await page.getByRole("button", { name: "Open popover" }).click();
    const native = page.getByRole("button", { name: "Native" });
    await expect(native).not.toHaveAttribute("role");
    for (const key of ["ArrowUp", "ArrowDown", "Enter", "Space"]) {
      await native.focus();
      await page.keyboard.press(key);
      await expect(item(page, "One")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(native).toBeFocused();
    }
  });

  test("a trigger that is no button opens by pointer and by each key", async ({ page, visit }) => {
    await visit("dropdown-menu/NotAButton");
    const drawn = page.getByRole("button", { name: "Drawn" });
    await expect(drawn).toHaveJSProperty("tagName", "DIV");
    for (const [key, name] of [["ArrowUp", "Two"], ["ArrowDown", "One"], ["Enter", "One"], ["Space", "One"]] as const) {
      await drawn.focus();
      await page.keyboard.press(key);
      await expect(item(page, name)).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(menus(page)).toHaveCount(0);
      await expect(drawn).toBeFocused();
    }
    await drawn.click();
    await expect(menus(page)).toHaveCount(1);
  });
});

test("the radio group follows a value of the page, and keeps it when the page does not take the change", async ({ page, visit, calls }) => {
  const radio = (name: string): Locator => page.getByRole("menuitemradio", { name });
  await visit("dropdown-menu/RadiosFollow");
  await trigger(page).click();
  await expect(radio("Two")).toBeChecked();
  await radio("Four").click();
  await expect(radio("Four")).not.toBeChecked();
  await expect(radio("Two")).toBeChecked();
  await radio("One").click();
  await expect(radio("One")).toBeChecked();
  await expect(radio("Two")).not.toBeChecked();
  await radio("Two").click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "First" }).click();
  await trigger(page).click();
  await expect(radio("One")).toBeChecked();
  expect(await calls("change")).toEqual([["four"], ["one"], ["two"]]);
});

test("closed menus do not search the page for their triggers when they start", async ({ page, visit }) => {
  await page.addInitScript(() => {
    const seen = { menus: new Set<EventTarget>(), searches: 0 };
    Object.assign(window, { seen });
    const listen = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (this: EventTarget, ...given: Parameters<typeof listen>) {
      if (given[0] === "toggle" && this instanceof Element && this.role === "menu") seen.menus.add(this);
      return listen.apply(this, given);
    };
    const search = Document.prototype.querySelectorAll;
    Document.prototype.querySelectorAll = function (this: Document, selector: string) {
      if (selector.includes("popovertarget")) seen.searches++;
      return search.call(this, selector);
    } as typeof search;
  });
  await visit("dropdown-menu/ManyMenus");
  const seen = (): Promise<[number, number]> =>
    page.evaluate(() => {
      const { menus, searches } = (window as unknown as { seen: { menus: Set<EventTarget>; searches: number } }).seen;
      return [menus.size, searches];
    });
  await expect.poll(async () => (await seen())[0]).toBe(20);
  expect((await seen())[1]).toBe(0);
  const last = page.getByRole("button", { name: "Row 20", exact: true });
  await last.click();
  await expect(page.getByRole("menu", { name: "Row 20", exact: true })).toBeVisible();
  await expect(last).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(last).toHaveAttribute("aria-expanded", "false");
  expect((await seen())[1]).toBeGreaterThan(0);
});

test("a menu has the name of its trigger also when the trigger has an id of its own", async ({ page, visit }) => {
  await visit("dropdown-menu/OwnTriggerId");
  await page.getByRole("button", { name: "File" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu").first()).toHaveAccessibleName("File");
  await expect(page.getByRole("menuitem", { name: "More" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menu").last()).toHaveAccessibleName("More");
});
