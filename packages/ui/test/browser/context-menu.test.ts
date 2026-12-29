import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const area = (page: Page): Locator => page.locator("[data-slot=context-menu-trigger]");
const item = (page: Page, name: string): Locator => page.getByRole("menuitem", { name, exact: true });
const menus = (page: Page): Locator => page.getByRole("menu");
const locked = (page: Page): Promise<boolean> => page.evaluate(() => getComputedStyle(document.documentElement).overflowY === "hidden");

async function rightClick(page: Page, x: number, y: number): Promise<void> {
  await page.mouse.click(x, y, { button: "right" });
}

async function turn(target: Locator, x: number, y: number): Promise<boolean> {
  return target.evaluate(
    (element, [clientX, clientY]) => {
      element.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 2, clientX, clientY }));
      return element.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX, clientY }));
    },
    [x, y] as const,
  );
}

const release = (target: Locator, x: number, y: number): Promise<boolean> =>
  target.evaluate((element, [clientX, clientY]) => element.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, button: 2, clientX, clientY })), [
    x,
    y,
  ] as const);

const touch = (target: Locator, type: string, x: number, y: number): Promise<void> =>
  target.evaluate(
    (element, [name, clientX, clientY]) => {
      const touches = name === "touchend" ? [] : [new Touch({ identifier: 0, target: element, clientX, clientY })];
      element.dispatchEvent(new TouchEvent(name, { bubbles: true, cancelable: true, touches }));
    },
    [type, x, y] as const,
  );

const count = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const scope = globalThis as unknown as { changes: string[] };
    scope.changes = [];
    document.addEventListener(
      "beforetoggle",
      (event) => (event.target as Element).role === "menu" && scope.changes.push((event as ToggleEvent).newState),
      true,
    );
  });
const changes = (page: Page): Promise<string[]> => page.evaluate(() => (globalThis as unknown as { changes: string[] }).changes);

const platform = (page: Page, name: string): Promise<void> =>
  page.addInitScript((value) => Object.defineProperty(navigator, "platform", { get: () => value }), name) as Promise<unknown> as Promise<void>;

test.describe("Context Menu", () => {
  for (const [name, held, moved] of [["a right click of 50 ms leaves it open", 50, 5], ["a right press of 600 ms at one place leaves it open", 600, 0], ["a press of 600 ms that ends elsewhere closes it", 600, 5]] as const)
    test(`${name}, also when the page is blocked for 600 ms`, async ({ page, visit }) => {
      await visit("context-menu/Basic");
      await area(page).evaluate((element, [held, moved]) => {
        const block = (time: number): void => {
          const end = performance.now() + time;
          while (performance.now() < end) {}
        };
        const at = { bubbles: true, cancelable: true, button: 2, clientX: 150, clientY: 180 };
        const press = new MouseEvent("contextmenu", at);
        block(held);
        const release = new MouseEvent("mouseup", { ...at, clientX: 150 - moved });
        element.dispatchEvent(press);
        block(600);
        element.dispatchEvent(release);
      }, [held, moved] as const);
      await expect(menus(page)).toHaveCount(held > 500 && moved ? 0 : 1);
    });

  test("opens on a right click, at the pointer, and says so", async ({ page, visit }) => {
    await visit("context-menu/Basic");
    await count(page);
    await expect(area(page)).not.toHaveAttribute("data-popup-open");
    await rightClick(page, 150, 180);
    await expect(menus(page)).toHaveCount(1);
    await expect(area(page)).toHaveAttribute("data-popup-open", "");
    expect(await changes(page)).toEqual(["open"]);
    await settled(page);
    const box = (await menus(page).boundingBox())!;
    expect(box.x).toBeCloseTo(150, 0);
    expect(box.y).toBeCloseTo(184, 0);
    await expect(menus(page)).toHaveAttribute("data-side", "right");
    await page.keyboard.press("Escape");
    await expect(menus(page)).toHaveCount(0);
    await expect(area(page)).not.toHaveAttribute("data-popup-open");
  });

  test("moves to where it is opened again", async ({ page, visit }) => {
    await visit("context-menu/AtCursor");
    await rightClick(page, 180, 200);
    await settled(page);
    await rightClick(page, 150, 240);
    await expect(menus(page)).toHaveCount(1);
    await settled(page);
    const box = (await menus(page).boundingBox())!;
    expect(box.x).toBeCloseTo(150, 0);
    expect(box.y).toBeCloseTo(240, 0);
  });

  test("stands at the pointer inside an element that is moved", async ({ page, visit }) => {
    await visit("context-menu/Moved");
    await turn(area(page), 200, 190);
    await settled(page);
    const box = (await menus(page).boundingBox())!;
    expect(box.x).toBeCloseTo(200, 0);
    expect(box.y).toBeCloseTo(190, 0);
  });

  test("side places it", async ({ page, visit }) => {
    await visit("context-menu/Below");
    await turn(area(page), 200, 190);
    await settled(page);
    const box = (await menus(page).boundingBox())!;
    expect(box.x).toBeCloseTo(200, 0);
    expect(box.y).toBeCloseTo(190, 0);
    await expect(menus(page)).toHaveAttribute("data-side", "bottom");
  });

  test("goes to the other side where there is no room", async ({ page, visit }) => {
    await visit("context-menu/Corner");
    const { width, height } = page.viewportSize()!;
    await turn(area(page), width - 20, height - 20);
    await settled(page);
    await expect(menus(page)).toHaveAttribute("data-side", "left");
    const box = (await menus(page).boundingBox())!;
    expect(box.x + box.width).toBeCloseTo(width - 20, 0);
    expect(box.y + box.height).toBeLessThanOrEqual(height - 20);
  });

  test("stays where it turned to until it is gone", async ({ page, visit }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await visit("context-menu/Corner");
    const { width, height } = page.viewportSize()!;
    await turn(area(page), width - 20, height - 20);
    await settled(page);
    const places = await page.evaluate(async () => {
      const menu = document.querySelector<HTMLElement>("[data-slot=context-menu-content]")!;
      const seen = new Set([`${menu.offsetLeft} ${menu.offsetTop}`]);
      menu.hidePopover();
      while (menu.checkVisibility({ visibilityProperty: true })) {
        seen.add(`${menu.offsetLeft} ${menu.offsetTop}`);
        await new Promise(requestAnimationFrame);
      }
      return [...seen];
    });
    expect(places).toHaveLength(1);
  });

  for (const [half, from] of [
    ["upper", -20],
    ["lower", 20],
  ] as const)
    test(`moves no further along the pointer than it has to where it fits on neither side of it (${half} half)`, async ({ page, visit }) => {
      await visit("context-menu/High");
      const { height } = page.viewportSize()!;
      await turn(area(page), 200, height / 2 + from);
      await settled(page);
      const box = (await menus(page).boundingBox())!;
      expect(box.height).toBeGreaterThan(480);
      expect(half === "upper" ? height - box.y - box.height : box.y).toBeCloseTo(5, 0);
      expect(box.x).toBeCloseTo(200, 0);
    });

  for (const [half, from] of [
    ["left", -20],
    ["right", 20],
  ] as const)
    test(`moves no further to the side than it has to where it fits on neither side of it (${half} half)`, async ({ page, visit }) => {
      await visit("context-menu/Broad");
      const width = await page.evaluate(() => document.documentElement.clientWidth);
      await turn(area(page), width / 2 + from, 200);
      await settled(page);
      const box = (await menus(page).boundingBox())!;
      expect(box.width).toBe(700);
      expect(half === "left" ? width - box.x - box.width : box.x).toBeCloseTo(5, 0);
      expect(box.y).toBeCloseTo(200, 0);
    });

  test("inline sides follow the direction, and so do the keys", async ({ page, visit }) => {
    await visit("context-menu/Rtl");
    const from = (await area(page).boundingBox())!;
    await turn(area(page), from.x + 200, from.y + 20);
    await settled(page);
    const box = (await menus(page).boundingBox())!;
    expect(box.x + box.width).toBeCloseTo(from.x + 200, 0);
    await item(page, "More").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(item(page, "Deep")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "More")).toBeFocused();
  });

  test("the start is on the right from right to left", async ({ page, visit }) => {
    await visit("context-menu/RtlBelow");
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    const from = (await area(page).boundingBox())!;
    await turn(area(page), from.x + 200, from.y + 20);
    await settled(page);
    const box = (await menus(page).boundingBox())!;
    expect(box.x + box.width).toBeCloseTo(from.x + 196, 0);
    expect(box.y).toBeCloseTo(from.y + 20, 0);
  });

  test("moves with the keys, runs an item and gives the focus back", async ({ page, visit, calls }) => {
    await visit("context-menu/Basic");
    await page.getByRole("button", { name: "Before" }).focus();
    await turn(area(page), 200, 190);
    await expect(menus(page)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(item(page, "One")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(item(page, "Two")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(menus(page)).toHaveCount(1);
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(menus(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Before" })).toBeFocused();
    expect(await calls("click")).toEqual([["One"]]);
  });

  test("Escape closes the submenu first", async ({ page, visit }) => {
    await visit("context-menu/Basic");
    await turn(area(page), 200, 190);
    await item(page, "More").focus();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "Deep")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menus(page)).toHaveCount(1);
    await expect(item(page, "More")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menus(page)).toHaveCount(0);
  });

  test("one press outside closes it with its submenu", async ({ page, visit }) => {
    await visit("context-menu/Basic");
    await turn(area(page), 200, 190);
    await item(page, "More").hover();
    await expect(menus(page)).toHaveCount(2);
    await page.mouse.click(5, 5);
    await expect(menus(page)).toHaveCount(0);
  });

  test("an item of a submenu closes both", async ({ page, visit, calls }) => {
    await visit("context-menu/Basic");
    await turn(area(page), 200, 190);
    await item(page, "More").hover();
    await item(page, "Deep").click();
    await expect(menus(page)).toHaveCount(0);
    expect(await calls("click")).toEqual([["Deep"]]);
  });

  test("ticks and picks without closing", async ({ page, visit, calls }) => {
    await visit("context-menu/Choices");
    await turn(area(page), 200, 190);
    const shown = page.getByRole("menuitemcheckbox", { name: "Shown" });
    await expect(shown).not.toBeChecked();
    await shown.click();
    await expect(shown).toBeChecked();
    await page.getByRole("menuitemradio", { name: "Dark" }).click();
    await expect(page.getByRole("menuitemradio", { name: "Dark" })).toBeChecked();
    await expect(page.getByRole("menuitemradio", { name: "Light" })).not.toBeChecked();
    await expect(menus(page)).toHaveCount(1);
    expect(await calls("check")).toEqual([[true]]);
    expect(await calls("pick")).toEqual([["dark"]]);
  });

  test("a right click on the menu itself does nothing", async ({ page, visit }) => {
    await visit("context-menu/Basic");
    await turn(area(page), 200, 190);
    expect(await turn(item(page, "One"), 210, 200)).toBe(false);
    await expect(menus(page)).toHaveCount(1);
  });

  test("locks scrolling while it is open", async ({ page, visit }) => {
    await visit("context-menu/Tall");
    await turn(area(page), 200, 190);
    expect(await locked(page)).toBe(true);
    await page.keyboard.press("Escape");
    expect(await locked(page)).toBe(false);
  });

  test.describe("the pointer that opened it", () => {
    test("let go outside before 500 ms leaves it open", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("context-menu/Basic");
      await page.clock.pauseAt(60_000);
      await count(page);
      await turn(area(page), 200, 190);
      await page.clock.runFor(499);
      expect(await changes(page)).toEqual(["open"]);
      await release(page.locator("body"), 5, 5);
      await page.clock.runFor(1);
      expect(await changes(page)).toEqual(["open"]);
    });

    test("let go outside after 500 ms closes it", async ({ page, visit }) => {
      await visit("context-menu/Basic");
      await count(page);
      await turn(area(page), 200, 190);
      await page.waitForTimeout(501);
      await release(page.locator("body"), 5, 5);
      expect(await changes(page)).toEqual(["open", "closed"]);
    });

    for (const name of ["AtCursor", "Negative"])
      test(`let go right where it opened runs nothing (${name})`, async ({ page, visit, calls }) => {
        await platform(page, "MacIntel");
        await visit(`context-menu/${name}`);
        await count(page);
        await turn(area(page), 200, 190);
        await release(item(page, "One"), 200, 190);
        await expect(menus(page)).toHaveCount(1);
        expect(await changes(page)).toEqual(["open"]);
        expect(await calls("click")).toEqual([]);
      });

    test("let go over an item runs it on a Mac", async ({ page, visit, calls }) => {
      await platform(page, "MacIntel");
      await visit("context-menu/AtCursor");
      await turn(area(page), 200, 190);
      await release(item(page, "One"), 204, 194);
      await expect(menus(page)).toHaveCount(0);
      expect(await calls("click")).toEqual([["One"]]);
    });

    test("let go over an item of a submenu closes both on a Mac", async ({ page, visit, calls }) => {
      await platform(page, "MacIntel");
      await visit("context-menu/Basic");
      await turn(area(page), 200, 190);
      await item(page, "More").hover();
      await expect(item(page, "Deep")).toBeVisible();
      await release(item(page, "Deep"), 400, 300);
      await expect(menus(page)).toHaveCount(0);
      expect(await calls("click")).toEqual([["Deep"]]);
    });

    test("let go over an item runs nothing elsewhere", async ({ page, visit, calls }) => {
      await platform(page, "Win32");
      await visit("context-menu/AtCursor");
      await count(page);
      await turn(area(page), 200, 190);
      await release(item(page, "One"), 204, 194);
      await expect(menus(page)).toHaveCount(1);
      expect(await changes(page)).toEqual(["open"]);
      expect(await calls("click")).toEqual([]);
    });
  });

  test("disabled: stays closed and leaves the browser its own menu", async ({ page, visit }) => {
    await visit("context-menu/Disabled");
    await count(page);
    expect(await turn(area(page), 200, 190)).toBe(true);
    await expect(menus(page)).toHaveCount(0);
    expect(await changes(page)).toEqual([]);
  });

  test("the inner one of two opens alone", async ({ page, visit }) => {
    await visit("context-menu/Nested");
    const inner = page.getByRole("menu", { name: "Inner" });
    const outer = page.getByRole("menu", { name: "Outer" });
    await area(page).nth(1).click({ button: "right" });
    await expect(inner).toBeVisible();
    await expect(outer).toBeHidden();
    await page.mouse.click(700, 500);
    await expect(inner).toBeHidden();
    await rightClick(page, 60, 60);
    await expect(outer).toBeVisible();
    await expect(inner).toBeHidden();
  });

  for (const [name, tag] of [
    ["Plain", "DIV"],
    ["Rendered", "SECTION"],
    ["Slotted", "BUTTON"],
  ] as const)
    test(`the trigger keeps what it is given (${name})`, async ({ page, visit }) => {
      await visit(`context-menu/${name}`);
      expect(await area(page).evaluate((element) => element.tagName)).toBe(tag);
      await expect(area(page)).toHaveAttribute("data-custom", "yes");
      await expect(area(page)).toHaveClass(/(^| )p-4( |$)/);
      await expect(area(page)).toHaveClass(/(^| )cn-context-menu-trigger( |$)/);
      await expect(area(page)).toHaveCSS("color", "rgb(0, 128, 0)");
      if (name === "Rendered") await expect(area(page)).toHaveAttribute("data-own", "yes");
      if (name === "Slotted") await expect(area(page)).toHaveClass(/(^| )mt-3( |$)/);
      await turn(area(page), 40, 20);
      await expect(menus(page)).toHaveCount(1);
    });

  for (const name of ["StyledByRender", "StyledBySlot"])
    test(`what stands in for the trigger keeps its own style (${name})`, async ({ page, visit }) => {
      await visit(`context-menu/${name}`);
      await expect(area(page)).toHaveCSS("text-indent", "3px");
    });

  test.describe("long press", () => {
    test.use({ hasTouch: true });
    test.skip(({ browserName }) => browserName !== "chromium", "Only Chromium makes touches in a test");

    test("opens after 500 ms", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("context-menu/Basic");
      await page.clock.pauseAt(60_000);
      await touch(area(page), "touchstart", 200, 190);
      await page.clock.runFor(499);
      await expect(menus(page)).toHaveCount(0);
      await page.clock.runFor(1);
      await expect(menus(page)).toHaveCount(1);
      await touch(area(page), "touchend", 200, 190);
      await expect(menus(page)).toHaveCount(1);
    });

    test("does not after a move of more than 10 px or an early end", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("context-menu/Basic");
      await page.clock.pauseAt(60_000);
      await count(page);
      await touch(area(page), "touchstart", 200, 190);
      await touch(area(page), "touchmove", 220, 190);
      await page.clock.runFor(500);
      await touch(area(page), "touchstart", 200, 190);
      await page.clock.runFor(300);
      await touch(area(page), "touchend", 200, 190);
      await page.clock.runFor(500);
      await expect(menus(page)).toHaveCount(0);
      expect(await changes(page)).toEqual([]);
    });

    test("does not when disabled", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("context-menu/Disabled");
      await page.clock.pauseAt(60_000);
      await count(page);
      await touch(area(page), "touchstart", 200, 190);
      await page.clock.runFor(500);
      await expect(menus(page)).toHaveCount(0);
      expect(await changes(page)).toEqual([]);
    });

    test("locks scrolling only under a menu as wide as the screen", async ({ page, visit }) => {
      for (const [name, lock] of [
        ["Tall", false],
        ["Wide", true],
      ] as const) {
        await visit(`context-menu/${name}`);
        await touch(area(page), "touchstart", 200, 190);
        await expect(menus(page)).toHaveCount(1);
        expect(await locked(page)).toBe(lock);
      }
    });
  });
});
