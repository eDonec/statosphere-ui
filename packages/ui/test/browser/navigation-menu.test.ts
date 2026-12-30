import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support";

const trigger = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string): Locator => page.getByRole("link", { name, exact: true });
const box = async (target: Locator): Promise<{ x: number; y: number; width: number; height: number }> => (await target.boundingBox())!;
const popup = (page: Page): Locator => page.locator(".cn-navigation-menu-popup").first();
const isOpen = (page: Page, name: string): Promise<void> => expect(trigger(page, name)).toHaveAttribute("aria-expanded", "true");
const isClosed = (page: Page, name: string): Promise<void> => expect(trigger(page, name)).toHaveAttribute("aria-expanded", "false");
const middle = async (page: Page, target: Locator, steps = 1): Promise<void> => {
  const { x, y, width, height } = await box(target);
  await page.mouse.move(x + width / 2, y + height / 2, { steps });
};
const away = (page: Page): Promise<void> => page.mouse.move(1000, 700);

test.describe("Navigation Menu", () => {
  let tab = "Tab";
  let backTab = "Shift+Tab";
  test.beforeEach(({ browserName }) => {
    if (browserName === "webkit") [tab, backTab] = ["Alt+Tab", "Alt+Shift+Tab"];
  });

  test("says what it is", async ({ page, visit }) => {
    await visit("navigation-menu/Basic");
    await expect(page.getByRole("navigation")).toHaveCount(1);
    await expect(page.getByRole("navigation")).not.toHaveAttribute("aria-orientation");
    await expect(page.getByRole("list").first()).not.toHaveAttribute("aria-orientation");
    await isClosed(page, "Item 1");
    await expect(trigger(page, "Item 1")).not.toHaveAttribute("aria-controls");
    await trigger(page, "Item 1").click();
    await isOpen(page, "Item 1");
    await expect(trigger(page, "Item 1")).toHaveAttribute("aria-controls", (await popup(page).getAttribute("id"))!);
    await expect(link(page, "Link 1")).toBeVisible();
    await expect(link(page, "Link 3")).toBeHidden();
  });

  test("a nested one is no landmark of its own", async ({ page, visit }) => {
    await visit("navigation-menu/Nested");
    await trigger(page, "Item 1").click();
    await expect(page.getByRole("navigation")).toHaveCount(1);
    await expect(page.locator("[data-slot=navigation-menu],[data-slot=navigation-menu-list]").and(page.locator("[aria-orientation]"))).toHaveCount(0);
  });

  test("the current page is marked", async ({ page, visit }) => {
    await visit("navigation-menu/TopLink");
    await expect(link(page, "Top link")).toHaveAttribute("aria-current", "page");
    await expect(link(page, "Other link")).not.toHaveAttribute("aria-current");
  });

  test("tells when it has opened and closed, once each, and not when it goes to another item", async ({ page, visit, calls }) => {
    await visit("navigation-menu/Completed");
    await trigger(page, "Item 1").click();
    await expect.poll(() => calls("complete")).toEqual([[true]]);
    await trigger(page, "Item 2").click();
    await isOpen(page, "Item 2");
    await settled(popup(page));
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    await expect.poll(() => calls("complete")).toEqual([[true], [false]]);
  });

  test("tells of the end alone when it closes while it opens", async ({ page, visit, calls }) => {
    await visit("navigation-menu/Completed");
    await trigger(page, "Item 1").focus();
    await page.evaluate(() => {
      (document.activeElement as HTMLElement).click();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    await expect.poll(() => calls("complete")).toEqual([[false]]);
    await page.waitForTimeout(700);
    expect(await calls("complete")).toEqual([[false]]);
  });

  test("the place of the popup stands at another anchor", async ({ page, visit }) => {
    await visit("navigation-menu/Elsewhere");
    const place = page.locator("[data-slot=navigation-menu-positioner]");
    await place.evaluate((element: HTMLElement) => element.showPopover());
    const { x, y } = await box(place);
    expect(Math.round(x)).toBe(400);
    expect(Math.round(y)).toBe(328);
  });

  test("another element stands for the indicator", async ({ page, visit }) => {
    await visit("navigation-menu/IndicatorElement");
    const indicator = page.locator("i[data-slot=navigation-menu-indicator]");
    await expect(indicator).toHaveAttribute("aria-hidden", "true");
    await expect(indicator).toHaveClass(/cn-navigation-menu-indicator/);
    await expect(indicator.locator(".cn-navigation-menu-indicator-arrow")).toHaveCount(1);
  });

  test("the contents are in the page, hidden, and move into the popup", async ({ page, visit }) => {
    await visit("navigation-menu/Basic");
    const contents = page.locator("[data-slot=navigation-menu-content]");
    await expect(contents).toHaveCount(2);
    for (const content of await contents.all()) await expect(content).toHaveAttribute("hidden");
    await trigger(page, "Item 1").click();
    await trigger(page, "Item 2").click();
    await expect(popup(page).locator("[data-slot=navigation-menu-content]")).toHaveCount(2);
    await expect(page.locator("[data-slot=navigation-menu-list] [data-slot=navigation-menu-content]")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    for (const content of await contents.all()) await expect(content).toHaveAttribute("hidden");
  });

  test("the active indicator says so", async ({ page, visit }) => {
    await visit("navigation-menu/Indicators");
    const marks = page.locator("[data-slot=navigation-menu-indicator]");
    await expect(marks.first()).toHaveAttribute("data-popup-open");
    await expect(marks.last()).not.toHaveAttribute("data-popup-open");
  });

  test.describe("hover", () => {
    test("opens with a mouse, and closes when it leaves", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      await expect(link(page, "Link 1")).toBeVisible();
      await away(page);
      await expect(popup(page)).toBeHidden();
      await isClosed(page, "Item 1");
      await expect(trigger(page, "Item 1")).not.toBeFocused();
    });

    test("waits for the delay", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/Delayed");
      await page.clock.pauseAt(60_000);
      await trigger(page, "Item 1").hover();
      await page.clock.runFor(390);
      await isClosed(page, "Item 1");
      await page.clock.runFor(20);
      await isOpen(page, "Item 1");
    });

    test("waits for the delay before it closes", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/Lingering");
      await page.clock.pauseAt(60_000);
      await trigger(page, "Item 1").hover();
      await page.clock.runFor(60);
      await isOpen(page, "Item 1");
      await away(page);
      await page.clock.runFor(390);
      await isOpen(page, "Item 1");
      await page.clock.runFor(20);
      await isClosed(page, "Item 1");
    });

    test("stays open over the popup", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      await settled(page);
      await page.clock.pauseAt(60_000);
      await middle(page, link(page, "Link 2"), 8);
      await page.clock.runFor(200);
      await isOpen(page, "Item 1");
    });

    test("goes to the next item at once", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      await middle(page, trigger(page, "Item 2"));
      await isOpen(page, "Item 2");
      await isClosed(page, "Item 1");
      await expect(link(page, "Link 3")).toBeVisible();
      await expect(link(page, "Link 1")).toBeHidden();
    });

    test("another item on the way to the popup changes nothing", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/End");
      const from = await box(trigger(page, "Item 2"));
      const beside = await box(trigger(page, "Item 1"));
      await page.mouse.move(from.x + 4, from.y + from.height - 12);
      await isOpen(page, "Item 2");
      await settled(page);
      await page.clock.pauseAt(60_000);
      const over = (): Promise<string> => trigger(page, "Item 1").evaluate((element) => getComputedStyle(element).pointerEvents);
      expect(await over()).toBe("none");
      await page.mouse.move(beside.x + beside.width - 6, from.y + from.height - 4, { steps: 4 });
      await isOpen(page, "Item 2");
      await isClosed(page, "Item 1");
      const { x, y } = await box(popup(page));
      await page.mouse.move(x + 40, y + 20, { steps: 4 });
      expect(await over()).toBe("auto");
      await page.clock.runFor(150);
      await isOpen(page, "Item 2");
      await middle(page, trigger(page, "Item 2"));
      expect(await over()).toBe("none");
      await isOpen(page, "Item 2");
    });

    test("a pointer that leaves the way to the popup frees the list", async ({ page, visit }) => {
      await visit("navigation-menu/TopLink");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      const at = (): Promise<string> => link(page, "Top link").evaluate((element) => getComputedStyle(element).pointerEvents);
      expect(await at()).toBe("none");
      expect(await page.evaluate(() => document.body.style.pointerEvents)).toBe("");
      await middle(page, link(page, "Top link"));
      await expect.poll(at).toBe("auto");
      await isClosed(page, "Item 1");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      expect(await at()).toBe("none");
      await middle(page, trigger(page, "Item 2"));
      await isOpen(page, "Item 2");
      expect(await at()).toBe("none");
    });

    test("a press frees the list", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      const at = (): Promise<string> => trigger(page, "Item 2").evaluate((element) => getComputedStyle(element).pointerEvents);
      expect(await at()).toBe("none");
      await page.mouse.down();
      expect(await at()).toBe("auto");
      await page.mouse.up();
    });

    test("closes after a press on a link", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      await settled(page);
      await page.clock.pauseAt(60_000);
      await middle(page, link(page, "Link 1"), 5);
      await page.mouse.down();
      await page.mouse.up();
      await isOpen(page, "Item 1");
      await away(page);
      await page.clock.runFor(100);
      await isClosed(page, "Item 1");
    });

    test("works again after a quick click and another item", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      await page.mouse.down();
      await page.mouse.up();
      await middle(page, trigger(page, "Item 2"));
      await isOpen(page, "Item 2");
      await away(page);
      await isClosed(page, "Item 2");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
    });
  });

  test.describe("click", () => {
    test("opens, stays when the pointer leaves, and closes", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await page.clock.install({ time: 0 });
      await trigger(page, "Item 1").click();
      await isOpen(page, "Item 1");
      await away(page);
      await page.waitForTimeout(150);
      await isOpen(page, "Item 1");
      await trigger(page, "Item 1").click();
      await isClosed(page, "Item 1");
    });

    test("soon after hovering keeps it, later closes it", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/Basic");
      await page.clock.pauseAt(60_000);
      await trigger(page, "Item 1").hover();
      await page.clock.runFor(60);
      await isOpen(page, "Item 1");
      await page.clock.runFor(400);
      await trigger(page, "Item 1").click();
      await isOpen(page, "Item 1");
      await away(page);
      await page.clock.runFor(1000);
      await isOpen(page, "Item 1");
      await trigger(page, "Item 1").click();
      await isClosed(page, "Item 1");
      await away(page);
      await page.clock.runFor(1000);
      await trigger(page, "Item 1").hover();
      await page.clock.runFor(600);
      await isOpen(page, "Item 1");
      await trigger(page, "Item 1").click();
      await isClosed(page, "Item 1");
    });

    test("another item takes over", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").click();
      await trigger(page, "Item 2").click();
      await isClosed(page, "Item 1");
      await isOpen(page, "Item 2");
      await expect(link(page, "Link 1")).toBeHidden();
      await expect(link(page, "Link 3")).toBeVisible();
    });

    test("outside closes and leaves the focus there", async ({ page, visit, browserName }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").click();
      await isOpen(page, "Item 1");
      await trigger(page, "Last").click();
      await isClosed(page, "Item 1");
      if (browserName !== "webkit") await expect(trigger(page, "Last")).toBeFocused();
      await expect(trigger(page, "Item 1")).not.toBeFocused();
    });

    test("on a link leaves the menu open unless it closes on click", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").click();
      await link(page, "Link 1").click();
      await isOpen(page, "Item 1");
      await visit("navigation-menu/Closing");
      await trigger(page, "Item 1").click();
      await link(page, "Link 1").click();
      await isClosed(page, "Item 1");
      await expect(popup(page)).toBeHidden();
    });
  });

  test.describe("touch", () => {
    test.skip(({ browserName }) => browserName === "firefox", "Firefox has no touch events on a desktop");
    test.use({ hasTouch: true });

    const enter = (target: Locator): Promise<void> =>
      target.evaluate((element) => void element.dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch", bubbles: true })));

    test("hovering opens nothing", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await enter(trigger(page, "Item 1"));
      await page.waitForTimeout(150);
      await isClosed(page, "Item 1");
    });

    test("a tap opens, and a tap on another item takes over", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").tap();
      await isOpen(page, "Item 1");
      await trigger(page, "Item 2").tap();
      await isClosed(page, "Item 1");
      await isOpen(page, "Item 2");
    });

    test("a mouse still opens it after a tap", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").tap();
      await isOpen(page, "Item 1");
      await trigger(page, "Last").click();
      await isClosed(page, "Item 1");
      await trigger(page, "Item 2").hover();
      await isOpen(page, "Item 2");
    });

    test("a mouse still opens it after a tap on a nested item", async ({ page, visit }) => {
      await visit("navigation-menu/Nested");
      await trigger(page, "Item 1").tap();
      await trigger(page, "Nested 2").tap();
      await isOpen(page, "Nested 2");
      await page.mouse.click(1000, 700);
      await isClosed(page, "Item 1");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
    });
  });

  test.describe("value", () => {
    test("defaultValue opens an item without an animation", async ({ page, visit }) => {
      await visit("navigation-menu/Open");
      await isOpen(page, "Item 1");
      await expect(link(page, "Link 1")).toBeVisible();
      await visit("navigation-menu/Open");
      expect(await popup(page).evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
      expect(await popup(page).evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
    });

    test("a change is reported once", async ({ page, visit, calls }) => {
      await visit("navigation-menu/Recorded");
      await trigger(page, "Item 1").click();
      expect(await calls("value")).toEqual([["one"]]);
      await trigger(page, "Item 2").click();
      expect(await calls("value")).toEqual([["one"], ["two"]]);
      await page.keyboard.press("Escape");
      expect(await calls("value")).toEqual([["one"], ["two"], [null]]);
    });

    test("going to another item with the keys reports once", async ({ page, visit, calls }) => {
      await visit("navigation-menu/Recorded");
      await trigger(page, "Item 1").click();
      await trigger(page, "Item 1").focus();
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "Item 2")).toBeFocused();
      expect(await calls("value")).toEqual([["one"]]);
      await page.keyboard.press("ArrowDown");
      expect(await calls("value")).toEqual([["one"], ["two"]]);
      await isOpen(page, "Item 2");
    });

    test("a refused change does not happen", async ({ page, visit, calls }) => {
      await visit("navigation-menu/Refused");
      await trigger(page, "Item 1").click();
      await trigger(page, "Item 2").evaluate((element: HTMLElement) => element.click());
      await isOpen(page, "Item 1");
      await isClosed(page, "Item 2");
      expect(await calls("value")).toEqual([["one"], ["two"]]);
    });

    for (const [name, value] of [
      ["Zero", 0],
      ["Empty", ""],
      ["False", false],
    ] as const)
      test(`${JSON.stringify(value)} is a value`, async ({ page, visit, calls }) => {
        await visit(`navigation-menu/${name}`);
        await trigger(page, "Zero").click();
        await isOpen(page, "Zero");
        await expect(link(page, "Zero link")).toBeVisible();
        expect(await calls("value")).toEqual([[value]]);
      });

    test("follows the page", async ({ page, visit, calls }) => {
      await visit("navigation-menu/Controlled");
      await isOpen(page, "Item 1");
      await trigger(page, "Item 2").hover();
      await expect.poll(() => calls("value")).toContainEqual(["two"]);
      await isOpen(page, "Item 1");
      await isClosed(page, "Item 2");
      await trigger(page, "To two").hover();
      await isOpen(page, "Item 2");
      await isClosed(page, "Item 1");
      await settled(page);
      const before = await popup(page).evaluate((element) => {
        new MutationObserver((_, observer) => {
          if (!element.hasAttribute("data-ending-style")) return;
          observer.disconnect();
          const content = element.querySelector<HTMLElement>("[data-slot=navigation-menu-content]:not([hidden])")!;
          requestAnimationFrame(() => {
            const { width, height } = element.getBoundingClientRect();
            element.dataset.seen = JSON.stringify([
              element.offsetWidth,
              element.offsetHeight,
              width > 0 && height > 0,
              content.dataset.activationDirection ?? null,
            ]);
          });
        }).observe(element, { attributeFilter: ["data-ending-style"] });
        return [element.offsetWidth, element.offsetHeight];
      });
      await trigger(page, "To none").hover();
      await expect(popup(page)).toHaveAttribute("data-seen", JSON.stringify([...before, true, null]));
      await expect(popup(page)).toBeHidden();
    });
  });

  test.describe("disabled", () => {
    test("an item opens by no means", async ({ page, visit, calls }) => {
      await visit("navigation-menu/Disabled");
      const off = trigger(page, "Item 1");
      await expect(off).toHaveAttribute("aria-disabled", "true");
      await off.hover({ force: true });
      await page.waitForTimeout(150);
      await isClosed(page, "Item 1");
      await off.click({ force: true });
      await off.focus();
      for (const key of ["ArrowDown", "Enter", "Space"]) await page.keyboard.press(key);
      await isClosed(page, "Item 1");
      await expect(popup(page)).toBeHidden();
      expect(await calls("value")).toEqual([]);
      await expect(off).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "Item 2")).toBeFocused();
    });

    test.describe("touch", () => {
      test.skip(({ browserName }) => browserName === "firefox", "Firefox has no touch events on a desktop");
      test.use({ hasTouch: true });
      test("a tap does nothing", async ({ page, visit, calls }) => {
        await visit("navigation-menu/Disabled");
        await trigger(page, "Item 1").tap({ force: true });
        await isClosed(page, "Item 1");
        expect(await calls("value")).toEqual([]);
      });
    });
  });

  test.describe("keyboard", () => {
    test("Escape closes and gives the focus back", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").focus();
      await page.keyboard.press("Enter");
      await expect(link(page, "Link 1")).toBeFocused();
      await page.keyboard.press("Escape");
      await isClosed(page, "Item 1");
      await expect(trigger(page, "Item 1")).toBeFocused();
      await expect(popup(page)).toBeHidden();
    });

    test("arrows go through the list and stop at its ends", async ({ page, visit }) => {
      await visit("navigation-menu/TopLink");
      await trigger(page, "Item 1").focus();
      for (const name of ["Item 1", "Top link", "Item 2", "Other link", "Other link"]) {
        await expect(page.locator(":focus")).toHaveAccessibleName(name);
        await page.keyboard.press("ArrowRight");
      }
      for (let index = 0; index < 5; index += 1) await page.keyboard.press("ArrowLeft");
      await expect(trigger(page, "Item 1")).toBeFocused();
    });

    test("ArrowDown goes in, Shift+Tab out, and the popup has the size of each content", async ({ page, visit }) => {
      await visit("navigation-menu/Unnamed");
      const height = async (): Promise<number> => {
        await settled(page);
        return (await box(popup(page))).height;
      };
      await trigger(page, "Overview").focus();
      await page.keyboard.press("ArrowDown");
      await expect(link(page, "Quick Start")).toBeFocused();
      const one = await height();
      await page.keyboard.press(backTab);
      await expect(trigger(page, "Overview")).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(trigger(page, "Handbook")).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(link(page, "Styling")).toBeFocused();
      await expect(link(page, "Second")).toBeVisible();
      expect(await height()).toBeCloseTo(one * 2, 0);
      await page.keyboard.press(backTab);
      await expect(trigger(page, "Handbook")).toBeFocused();
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("ArrowDown");
      await expect(link(page, "Quick Start")).toBeFocused();
      expect(await height()).toBeCloseTo(one, 0);
    });

    test("a vertical menu opens with the key that points at the popup", async ({ page, visit }) => {
      for (const [name, key] of [
        ["Vertical", "ArrowRight"],
        ["VerticalRtl", "ArrowLeft"],
      ] as const) {
        await visit(`navigation-menu/${name}`);
        await trigger(page, "Item 1").focus();
        await page.keyboard.press("ArrowDown");
        await expect(trigger(page, "Item 2")).toBeFocused();
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press(key);
        await expect(link(page, "Link 1")).toBeFocused();
      }
    });

    test("Tab goes through trigger, links and the next trigger, both ways", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").click();
      await trigger(page, "Item 1").focus();
      for (const name of ["Link 1", "Link 2", "Item 2"]) {
        await page.keyboard.press(tab);
        await expect(page.locator(":focus")).toHaveAccessibleName(name);
      }
      await page.keyboard.press(backTab);
      await expect(link(page, "Link 2")).toBeFocused();
      await page.keyboard.press(tab);
      await trigger(page, "Item 2").click();
      await trigger(page, "Item 2").focus();
      for (const name of ["Link 3", "Link 4"]) {
        await page.keyboard.press(tab);
        await expect(page.locator(":focus")).toHaveAccessibleName(name);
      }
      for (const name of ["Link 3", "Item 2", "Item 1"]) {
        await page.keyboard.press(backTab);
        await expect(page.locator(":focus")).toHaveAccessibleName(name);
      }
    });

    test("Tab out closes, forwards and backwards", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").click();
      await trigger(page, "Item 1").focus();
      for (let index = 0; index < 4; index += 1) await page.keyboard.press(tab);
      await expect(trigger(page, "Last")).toBeFocused();
      await isClosed(page, "Item 1");
      await expect(popup(page)).toBeHidden();
      await expect(trigger(page, "Last")).toBeFocused();

      await trigger(page, "Item 1").click();
      await trigger(page, "Item 1").focus();
      await page.keyboard.press(tab);
      await page.keyboard.press(backTab);
      await isOpen(page, "Item 1");
      await page.keyboard.press(backTab);
      await expect(trigger(page, "First")).toBeFocused();
      await isClosed(page, "Item 1");
    });
  });

  test.describe("nested popups", () => {
    test("a press on the button of a dialog keeps a hovered menu open", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/WithPopups");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      await settled(page);
      await page.clock.pauseAt(60_000);
      await middle(page, trigger(page, "Open dialog"), 5);
      await page.mouse.down();
      await away(page);
      await page.clock.runFor(150);
      await isOpen(page, "Item 1");
      await page.mouse.up();
      await page.clock.resume();
      await trigger(page, "Open dialog").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.locator("[data-slot=navigation-menu-trigger]")).toHaveAttribute("aria-expanded", "true");
    });

    test("the menu stays open while a dialog is used, and Escape closes one at a time", async ({ page, visit }) => {
      await visit("navigation-menu/WithPopups");
      const top = page.locator("[data-slot=navigation-menu-trigger]");
      await trigger(page, "Item 1").click();
      await trigger(page, "Open dialog").click();
      await trigger(page, "Inside dialog").click();
      await expect(top).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
      await expect(top).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(top).toHaveAttribute("aria-expanded", "false");
    });

    test("the menu stays open while a popover is used", async ({ page, visit }) => {
      await visit("navigation-menu/WithPopups");
      await trigger(page, "Item 1").click();
      await trigger(page, "Open menu").click();
      await page.getByRole("menuitem", { name: "Inside menu" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await isOpen(page, "Item 1");
    });
  });

  test.describe("nested menus", () => {
    test("open on hover inside the open one, and all close when the pointer leaves", async ({ page, visit }) => {
      await page.clock.install({ time: 0 });
      await visit("navigation-menu/Nested");
      await trigger(page, "Item 1").hover();
      await isOpen(page, "Item 1");
      await settled(page);
      await page.clock.pauseAt(60_000);
      await middle(page, trigger(page, "Nested 1"), 6);
      await page.clock.runFor(100);
      await isOpen(page, "Nested 1");
      await page.clock.resume();
      await settled(page);
      await page.clock.pauseAt(120_000);
      await middle(page, link(page, "Nested link 1"), 6);
      await page.clock.runFor(150);
      await isOpen(page, "Item 1");
      await isOpen(page, "Nested 1");
      await middle(page, trigger(page, "Nested 1"), 3);
      await middle(page, trigger(page, "Nested 2"), 3);
      await isOpen(page, "Nested 2");
      await isClosed(page, "Nested 1");
      await isOpen(page, "Item 1");
      await away(page);
      await page.clock.resume();
      await isClosed(page, "Item 1");
      await expect(link(page, "Nested link 3")).toBeHidden();
      await expect(trigger(page, "Nested 2")).toBeHidden();
    });

    test("a link that closes on click closes all of them", async ({ page, visit, calls }) => {
      await visit("navigation-menu/NestedClosing");
      await trigger(page, "Item 1").click();
      await trigger(page, "Nested 1").click();
      await link(page, "Nested link 1").click();
      await isClosed(page, "Item 1");
      await expect(link(page, "Nested link 1")).toBeHidden();
      expect(await calls("value")).toEqual([["one"], [null]]);

      await visit("navigation-menu/Deep");
      await trigger(page, "Level 1").click();
      await trigger(page, "Level 2").click();
      await trigger(page, "Level 3").click();
      await link(page, "Level 3 link").click();
      await isClosed(page, "Level 1");
      await expect(link(page, "Level 3 link")).toBeHidden();
      await expect(link(page, "Level 2 link")).toBeHidden();
    });

    test("arrows go through links and nested triggers of a content", async ({ page, visit }) => {
      await visit("navigation-menu/Nested");
      await trigger(page, "Item 1").click();
      await link(page, "Link 1").focus();
      for (const [key, name] of [
        ["ArrowDown", "Nested 1"],
        ["ArrowDown", "Nested 2"],
        ["ArrowUp", "Nested 1"],
        ["ArrowUp", "Link 1"],
      ] as const) {
        await page.keyboard.press(key);
        await expect(page.locator(":focus")).toHaveAccessibleName(name);
      }
    });

    test("arrows do so at every level", async ({ page, visit }) => {
      await visit("navigation-menu/Deep");
      await trigger(page, "Level 1").click();
      await trigger(page, "Level 2").click();
      await link(page, "Level 2 link").focus();
      for (const [key, name] of [
        ["ArrowDown", "Level 3"],
        ["ArrowDown", "Level 3 other"],
        ["ArrowUp", "Level 3"],
        ["ArrowUp", "Level 2 link"],
      ] as const) {
        await page.keyboard.press(key);
        await expect(page.locator(":focus")).toHaveAccessibleName(name);
      }
    });

    test("Tab goes in and out of a nested menu", async ({ page, visit }) => {
      await visit("navigation-menu/Nested");
      await trigger(page, "Item 1").click();
      await trigger(page, "Nested 1").click();
      await trigger(page, "Nested 1").focus();
      for (const name of ["Nested link 1", "Nested link 2", "Nested 2"]) {
        await page.keyboard.press(tab);
        await expect(page.locator(":focus")).toHaveAccessibleName(name);
      }
      await expect(link(page, "Nested link 3")).toBeHidden();
      await page.keyboard.press(backTab);
      await expect(link(page, "Nested link 2")).toBeFocused();
      await trigger(page, "Nested 2").click();
      await link(page, "Nested link 3").focus();
      await page.keyboard.press(tab);
      await expect(trigger(page, "Item 2")).toBeFocused();
      await expect(link(page, "Nested link 3")).toBeVisible();
      await expect(trigger(page, "Nested 2")).toHaveAttribute("aria-expanded", "true");
    });
  });

  test.describe("size and place", () => {
    test("stands under its trigger, at the start or the end", async ({ page, visit }) => {
      for (const [name, edge] of [
        ["Basic", "start"],
        ["Rtl", "end"],
        ["End", "end"],
      ] as const) {
        await visit(`navigation-menu/${name}`);
        await page.evaluate((dir) => (document.documentElement.dir = dir), name === "Rtl" ? "rtl" : "ltr");
        await trigger(page, "Item 2").click();
        await settled(page);
        const from = await box(trigger(page, "Item 2"));
        const to = await box(popup(page));
        expect(to.y).toBeCloseTo(from.y + from.height + 8, 0);
        if (edge === "start") expect(to.x).toBeCloseTo(from.x, 0);
        else if (from.x + from.width >= to.width + 5) expect(to.x + to.width).toBeCloseTo(from.x + from.width, 0);
      }
    });

    test("moves back into the window where there is no room", async ({ page, visit }) => {
      await visit("navigation-menu/AtTheEdge");
      await trigger(page, "Item 1").click();
      await settled(page);
      const { x, width } = await box(popup(page));
      expect(x + width).toBeCloseTo((await page.evaluate(() => document.documentElement.clientWidth)) - 5, 0);
    });

    test("closes although something in its look never ends", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      await page.evaluate(() => {
        const sheet = document.styleSheets[0]!;
        sheet.insertRule("@keyframes endless { to { outline-offset: 1px } }", sheet.cssRules.length);
        sheet.insertRule(".cn-navigation-menu-popup { animation: endless 1s infinite !important; }", sheet.cssRules.length);
      });
      await trigger(page, "Item 1").click();
      await isOpen(page, "Item 1");
      await page.keyboard.press("Escape");
      await expect(popup(page)).toBeHidden();
    });

    test("goes from one size and place to the next", async ({ page, visit }) => {
      await visit("navigation-menu/TopLink");
      await trigger(page, "Item 1").click();
      await settled(page);
      const first = await box(popup(page));
      const frames = await page.evaluate(async () => {
        const popup = document.querySelector<HTMLElement>(".cn-navigation-menu-popup")!;
        [...document.querySelectorAll<HTMLElement>("[data-slot=navigation-menu-trigger]")].at(-1)!.click();
        const seen: { x: number; width: number; height: number; direction: string | undefined }[] = [];
        const content = popup.querySelectorAll<HTMLElement>("[data-slot=navigation-menu-content]")[1]!;
        const moves = [popup, popup.parentElement!].flatMap((element) => element.getAnimations()).filter((move) => !(move instanceof CSSTransition));
        for (const move of moves) move.pause();
        for (let step = 0; step <= 10; step += 1) {
          for (const move of moves) move.currentTime = (Number(move.effect!.getComputedTiming().endTime) * step) / 10;
          seen.push({
            x: popup.getBoundingClientRect().x,
            width: popup.offsetWidth,
            height: popup.offsetHeight,
            direction: content.dataset.activationDirection,
          });
        }
        for (const move of moves) move.finish();
        return seen;
      });
      await settled(page);
      const last = await box(popup(page));
      expect(last.width).toBeLessThan(first.width);
      expect(Math.abs(last.x - first.x)).toBeGreaterThan(20);
      const between = (value: number, a: number, b: number): boolean => value >= Math.min(a, b) - 1 && value <= Math.max(a, b) + 1;
      for (const frame of frames) {
        expect(frame.direction).toBe("right");
        expect(between(frame.width, first.width, last.width), `width ${frame.width}`).toBe(true);
        expect(between(frame.height, first.height, last.height), `height ${frame.height}`).toBe(true);
        expect(between(frame.x, first.x, last.x), `x ${frame.x}`).toBe(true);
      }
      expect(frames.some(({ width }) => width > last.width + 5 && width < first.width - 5)).toBe(true);
      expect(frames.every((frame, index) => index === 0 || frame.width <= frames[index - 1]!.width)).toBe(true);
      await page.evaluate(() => document.querySelector<HTMLElement>("[data-slot=navigation-menu-trigger]")!.click());
      await expect(page.locator("[data-slot=navigation-menu-content]").first()).toHaveAttribute("data-activation-direction", "left");
    });

    test("goes on from the size it had when it opens again while it closes", async ({ page, visit }) => {
      await visit("navigation-menu/TopLink");
      await trigger(page, "Item 1").click();
      await settled(page);
      const { width } = await box(popup(page));
      const frame = await page.evaluate(async () => {
        const popup = document.querySelector<HTMLElement>(".cn-navigation-menu-popup")!;
        const all = [...document.querySelectorAll<HTMLElement>("[data-slot=navigation-menu-trigger]")];
        document.body.click();
        await new Promise(requestAnimationFrame);
        const leaving = popup.hasAttribute("data-ending-style");
        all.at(-1)!.click();
        return { leaving, width: popup.offsetWidth, open: all.at(-1)!.ariaExpanded };
      });
      expect(frame).toEqual({ leaving: true, width, open: "true" });
      await settled(page);
      await expect(popup(page)).toBeVisible();
      expect((await box(popup(page))).width).toBeLessThan(width);
    });

    test("grows with its content, also while it grows", async ({ page, visit }) => {
      await visit("navigation-menu/Growing");
      await trigger(page, "Item 1").click();
      await settled(page);
      const before = await box(popup(page));
      const frames = await page.evaluate(async () => {
        const popup = document.querySelector<HTMLElement>(".cn-navigation-menu-popup")!;
        const grow = [...popup.querySelectorAll("button")].find(({ textContent }) => textContent?.includes("Grow"))!;
        const seen: number[] = [];
        const step = async (from: number, to: number): Promise<void> => {
          grow.click();
          await Promise.resolve();
          const [move] = popup.getAnimations().filter((animation) => !(animation instanceof CSSTransition));
          move!.pause();
          for (let part = from; part <= to; part += 1) {
            move!.currentTime = (Number(move!.effect!.getComputedTiming().endTime) * part) / 10;
            seen.push(popup.offsetHeight);
          }
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          if (to === 10) move!.finish();
        };
        await step(0, 3);
        await step(0, 10);
        return seen;
      });
      await settled(page);
      const after = await box(popup(page));
      expect(after.height).toBeCloseTo(before.height + 150, 0);
      expect(frames[0]).toBeCloseTo(before.height, 0);
      expect(frames[3]).toBeGreaterThan(before.height + 5);
      expect(frames[3]).toBeLessThan(before.height + 95);
      expect(frames[4]).toBeCloseTo(frames[3]!, 0);
      expect(frames.at(-1)).toBeCloseTo(after.height, 0);
      expect(frames.every((height, index) => index === 0 || height >= frames[index - 1]! - 1)).toBe(true);
    });

    test("a change of content during a switch does not bring the old size back", async ({ page, visit }) => {
      await visit("navigation-menu/Growing");
      await trigger(page, "Item 1").click();
      await settled(page);
      await page.evaluate(() => {
        const popup = document.querySelector<HTMLElement>(".cn-navigation-menu-popup")!;
        [...popup.querySelectorAll("button")].find(({ textContent }) => textContent?.includes("Grow"))!.click();
        [...document.querySelectorAll<HTMLElement>("[data-slot=navigation-menu-trigger]")].at(-1)!.click();
      });
      await settled(page);
      expect((await box(popup(page))).height).toBeGreaterThanOrEqual(300);
      expect((await box(popup(page))).width).toBeGreaterThanOrEqual(400);
    });

    test("follows the window at once", async ({ page, visit }) => {
      await visit("navigation-menu/AtTheEdge");
      await trigger(page, "Item 1").click();
      await settled(page);
      await page.setViewportSize({ width: 1100, height: 700 });
      const { x, width } = await box(popup(page));
      expect(x + width).toBeCloseTo((await page.evaluate(() => document.documentElement.clientWidth)) - 5, 0);
      expect(await popup(page).evaluate((element) => element.getAnimations().length)).toBe(0);
    });

    test("opens at its size, and leaves within the short time of closing", async ({ page, visit }) => {
      await visit("navigation-menu/Nested");
      const sizes = await page.evaluate(async () => {
        const popup = document.querySelector<HTMLElement>(".cn-navigation-menu-popup")!;
        document.querySelector<HTMLElement>("[data-slot=navigation-menu-trigger]")!.click();
        const seen = new Set<string>();
        for (let index = 0; index < 20; index += 1) {
          await new Promise(requestAnimationFrame);
          seen.add(`${popup.offsetWidth}x${popup.offsetHeight}`);
        }
        return [...seen];
      });
      expect(sizes).toHaveLength(1);
      await visit("navigation-menu/Basic");
      await trigger(page, "Item 1").click();
      await trigger(page, "Item 2").click();
      await settled(page);
      const time = await page.evaluate(async () => {
        const popup = document.querySelector<HTMLElement>(".cn-navigation-menu-popup")!;
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        const start = performance.now();
        while (popup.checkVisibility({ visibilityProperty: true })) await new Promise(requestAnimationFrame);
        return performance.now() - start;
      });
      expect(time).toBeLessThan(325);
    });
  });

  test("an item without content closes the popup and the next one opens it again", async ({ page, visit }) => {
    await visit("navigation-menu/Unnamed");
    await trigger(page, "Overview").hover();
    await isOpen(page, "Overview");
    await middle(page, trigger(page, "Bare"));
    await isOpen(page, "Bare");
    await middle(page, trigger(page, "Handbook"));
    await isOpen(page, "Handbook");
    await expect(link(page, "Styling")).toBeVisible();
    await settled(page);
    expect((await box(popup(page))).width).toBeGreaterThan(40);
  });

  const parts = ["-list", "-item", "-trigger", "-content", "-link"];
  const names: Record<string, string[]> = { Plain: ["", ...parts], Rendered: parts, Slotted: parts };
  for (const [name, all] of Object.entries(names))
    test(`every part keeps what it is given (${name})`, async ({ page, visit }) => {
      await visit(`navigation-menu/${name}`);
      for (const part of all) {
        const element = page.locator(`[data-slot=navigation-menu${part}]`);
        await expect(element).toHaveAttribute("data-custom", "yes");
        await expect(element).toHaveClass(/(^| )p-4( |$)/);
        await expect(element).toHaveClass(new RegExp(`(^| )cn-navigation-menu${part}( |$)`));
        await expect(element).toHaveCSS("color", "rgb(0, 128, 0)");
        if (name !== "Plain") {
          expect(await element.evaluate((node) => node.tagName)).toBe("SECTION");
          await expect(element).toHaveAttribute("data-own", "yes");
        }
        if (name === "Slotted") await expect(element).toHaveClass(/(^| )mt-3( |$)/);
      }
      await expect(page.getByText("Link 1")).toBeVisible();
    });

  for (const name of ["StyledByRender", "StyledBySlot"])
    test(`what stands in for a part keeps its own style (${name})`, async ({ page, visit }) => {
      await visit(`navigation-menu/${name}`);
      for (const part of parts) await expect(page.locator(`[data-slot=navigation-menu${part}]`)).toHaveCSS("text-indent", "3px");
      await expect(page.getByText("Link 1")).toBeVisible();
    });

  test.describe("with motion", () => {
    test.use({ contextOptions: { reducedMotion: "no-preference" } });

    test("the popup goes when its exit has ended, which is shorter than its entrance", async ({ page, visit }) => {
      await visit("navigation-menu/Basic");
      const opens = await popup(page).evaluate((element) => getComputedStyle(element).transitionDuration);
      await trigger(page, "Item 1").click();
      await isOpen(page, "Item 1");
      await popup(page).evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finish())));
      await page.keyboard.press("Escape");
      const exits = await popup(page).evaluate((element) =>
        element.getAnimations().map((animation) => Number(animation.effect!.getComputedTiming().endTime)),
      );
      expect(opens).toBe("0.35s");
      expect(Math.max(...exits)).toBe(150);
      await expect(popup(page)).toBeHidden();
    });
  });
});
