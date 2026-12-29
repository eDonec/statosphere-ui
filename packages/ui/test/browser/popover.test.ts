import type { Locator, Page } from "@playwright/test";
import { expect, finish, restyle, settled, test } from "./support.ts";

const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const popup = (page: Page, name = "Popover"): Locator => page.getByRole("dialog", { name, exact: true });
const tab = (browserName: string): string => (browserName === "webkit" ? "Alt+Tab" : "Tab");

test.describe("Popover", () => {
  test("opens from its trigger, named and described, and closes with it", async ({ page, visit }) => {
    await visit("popover/Basic");
    const trigger = button(page, "Open Popover");
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(popup(page)).toHaveCount(0);
    await trigger.click();
    await expect(popup(page)).toBeVisible();
    await expect(popup(page)).toHaveAccessibleDescription("Description");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAttribute("data-popup-open", "");
    expect(await trigger.getAttribute("popovertarget")).toBe(await popup(page).getAttribute("id"));
    await trigger.click();
    await expect(popup(page)).toHaveCount(0);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).not.toHaveAttribute("data-popup-open");
    await trigger.click();
    await expect(popup(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
  });

  test("focuses the first field that takes it, and gives the focus back", async ({ page, visit }) => {
    await visit("popover/Basic");
    await button(page, "Open Popover").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByLabel("First")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button(page, "Open Popover")).toBeFocused();
  });

  test("focuses the popup when nothing in it takes it, and autofocus before the first", async ({ page, visit }) => {
    await visit("popover/Empty");
    await button(page, "Open Popover").click();
    await expect(popup(page)).toBeFocused();
    await visit("popover/Start");
    await button(page, "Open Popover").click();
    await expect(page.getByLabel("Chosen")).toBeFocused();
  });

  test("Tab leaves it for what follows the trigger and closes it, Shift+Tab goes to the trigger", async ({ page, visit, browserName }) => {
    await visit("popover/Basic");
    await button(page, "Open Popover").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByLabel("First")).toBeFocused();
    await page.keyboard.press(`Shift+${tab(browserName)}`);
    if (await popup(page).evaluate((element) => element === document.activeElement)) await page.keyboard.press(`Shift+${tab(browserName)}`);
    await expect(button(page, "Open Popover")).toBeFocused();
    await expect(popup(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Enter");
    await expect(page.getByLabel("First")).toBeFocused();
    await page.keyboard.press(tab(browserName));
    await expect(page.getByLabel("Last")).toBeFocused();
    await page.keyboard.press(tab(browserName));
    await expect(button(page, "After")).toBeFocused();
    await expect(popup(page)).toHaveCount(0);
  });

  test("a press outside closes it, on the release", async ({ page, visit }) => {
    await visit("popover/Basic");
    await button(page, "Open Popover").click();
    await page.mouse.move(900, 600);
    await page.mouse.down();
    await expect(popup(page)).toBeVisible();
    await page.mouse.up();
    await expect(popup(page)).toHaveCount(0);
    await button(page, "Open Popover").click();
    await page.getByLabel("Last").click();
    await expect(popup(page)).toBeVisible();
    await page.keyboard.press("Escape");
  });

  test("defaultOpen is open at the start and closes as usual", async ({ page, visit }) => {
    await visit("popover/Opened");
    await expect(popup(page)).toBeVisible();
    await expect(button(page, "Open Popover")).toHaveAttribute("aria-expanded", "true");
    await page.mouse.move(100, 100);
    await page.mouse.move(900, 600);
    await expect(popup(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
  });

  test("modal locks the page, and a press outside closes without reaching it", async ({ page, visit }) => {
    await visit("popover/Modal");
    await button(page, "Open Popover").click();
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    const under = (x: number, y: number) => page.evaluate((at) => document.elementFromPoint(...at)?.hasAttribute("data-shield"), [x, y] as const);
    const { x, y, width, height } = (await button(page, "Open Popover").boundingBox())!;
    expect(await under(900, 600)).toBe(true);
    expect(await under(x - 3, y - 3)).toBe(true);
    expect(await under(x + width / 2, y + height / 2)).toBe(false);
    await page.mouse.click(900, 600);
    await expect(popup(page)).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    await visit("popover/Basic");
    await button(page, "Open Popover").click();
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  });

  test("modal and open from the start, it keeps a press outside from the page", async ({ page, visit }) => {
    await visit("popover/ModalOpen");
    await expect(popup(page)).toBeVisible();
    const covered = () => page.evaluate(() => document.elementFromPoint(900, 600)?.hasAttribute("data-shield"));
    await expect.poll(covered).toBe(true);
    await page.mouse.click(900, 600);
    await expect(popup(page)).toHaveCount(0);
    await expect.poll(covered).toBe(false);
  });

  test("a disabled trigger does not open it, by click or hover", async ({ page, visit }) => {
    await visit("popover/Off");
    for (const name of ["Open Popover", "Open hovered"]) {
      await expect(button(page, name)).toBeDisabled();
      await button(page, name).hover({ force: true });
      await button(page, name).click({ force: true });
    }
    await page.waitForTimeout(100);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("opens from any of its triggers", async ({ page, visit }) => {
    await visit("popover/Several");
    for (const name of ["One", "Two"]) {
      await button(page, name).focus();
      await page.keyboard.press("Enter");
      await expect(popup(page, "Several")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(popup(page, "Several")).toHaveCount(0);
      await expect(button(page, name)).toBeFocused();
    }
  });

  test("nested ones close from the inside, and a press in the outer closes the inner", async ({ page, visit }) => {
    await visit("popover/Nested");
    await button(page, "Open outer").click();
    await button(page, "Open inner").click();
    await expect(page.getByLabel("Deep")).toBeFocused();
    await expect(popup(page, "outer")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popup(page, "inner")).toHaveCount(0);
    await expect(button(page, "Open inner")).toBeFocused();
    await button(page, "Open inner").click();
    await expect(popup(page, "inner")).toBeVisible();
    await page.getByText("outer", { exact: true }).click();
    await expect(popup(page, "inner")).toHaveCount(0);
    await expect(popup(page, "outer")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popup(page, "outer")).toHaveCount(0);
    await expect(button(page, "Open outer")).toBeFocused();
  });

  test("a press that starts in the inner one and ends outside closes neither", async ({ page, visit }) => {
    await visit("popover/Nested");
    await button(page, "Open outer").click();
    await button(page, "Open inner").click();
    await settled(page);
    const box = (await popup(page, "inner").boundingBox())!;
    await page.mouse.move(box.x + 5, box.y + 5);
    await page.mouse.down();
    await page.mouse.move(1000, 650);
    await page.mouse.up();
    await page.waitForTimeout(50);
    await expect(popup(page, "inner")).toBeVisible();
    await expect(popup(page, "outer")).toBeVisible();
  });

  test("stays open while a menu in it is used, by key and by pointer", async ({ page, visit }) => {
    await visit("popover/WithMenu");
    await button(page, "Open Popover").click();
    await expect(button(page, "Menu")).toBeFocused();
    for (const open of [() => page.keyboard.press("Enter"), () => button(page, "Menu").click()]) {
      await open();
      await expect(page.getByRole("menu")).toBeVisible();
      await page.keyboard.press("ArrowDown");
      await expect(popup(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu")).toBeHidden();
      await expect(popup(page)).toBeVisible();
      await expect(button(page, "Menu")).toBeFocused();
    }
  });

  test("Tab goes through it and on from the trigger also when it stands before the trigger", async ({ page, visit, browserName }) => {
    await visit("popover/Preceding");
    await button(page, "Open Popover").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByLabel("First")).toBeFocused();
    await page.keyboard.press(tab(browserName));
    await expect(button(page, "After")).toBeFocused();
    await expect(popup(page)).toHaveCount(0);
  });

  test("opened by touch, a modal one locks the page only when it is as wide", async ({ page, visit }) => {
    await visit("popover/Touch");
    for (const [name, overflow] of [["narrow", "visible"], ["wide", "hidden"]] as const) {
      await button(page, `Open ${name}`).dispatchEvent("pointerdown", { pointerType: "touch" });
      await button(page, `Open ${name}`).evaluate((trigger: HTMLElement) => trigger.click());
      await expect(popup(page, name)).toBeVisible();
      await expect(page.locator("html")).toHaveCSS("overflow", overflow);
      await page.keyboard.press("Escape");
      await expect(popup(page, name)).toHaveCount(0);
    }
  });

  test("stands at its side with the offsets", async ({ page, visit }) => {
    await visit("popover/Places");
    await restyle(page, "[popover]{animation:none!important}");
    for (const side of ["top", "right", "bottom", "left", "inline-start", "inline-end"]) {
      await button(page, `Open ${side}`).click();
      await settled(page);
      const [from, to] = [(await button(page, `Open ${side}`).boundingBox())!, (await popup(page, side).boundingBox())!];
      const at = { "inline-start": "left", "inline-end": "right" }[side] ?? side;
      const gap = { top: from.y - to.y - to.height, bottom: to.y - from.y - from.height, left: from.x - to.x - to.width, right: to.x - from.x - from.width }[at]!;
      expect(gap).toBeCloseTo(10, 0);
      expect(at === "top" || at === "bottom" ? to.x - from.x : to.y - from.y).toBeCloseTo(5, 0);
      await expect(popup(page, side)).toHaveAttribute("data-side", side);
      await page.keyboard.press("Escape");
    }
  });

  test("turns to the other side where there is no room", async ({ page, visit }) => {
    await visit("popover/Corner");
    await button(page, "Open Popover").click();
    await expect(popup(page)).toHaveAttribute("data-side", "bottom");
  });
});

test.describe("Popover", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("is gone at the end of its exit animation, or at once without one", async ({ page, visit }) => {
    await visit("popover/Basic");
    const element = page.locator("[data-slot=popover-content]");
    await restyle(page, "[data-slot=popover-content]{--tw-duration:5s!important;animation-duration:5s!important;transition-duration:5s!important}");
    await button(page, "Open Popover").click();
    await finish(page);
    await page.keyboard.press("Escape");
    await expect(element).toHaveCSS("animation-name", "exit");
    await expect(element).toBeVisible();
    await finish(page);
    await expect(element).toBeHidden();
    await restyle(page, "[data-slot=popover-content]{animation:none!important;transition:none!important}");
    await button(page, "Open Popover").click();
    await page.keyboard.press("Escape");
    await expect(element).toBeHidden();
  });
});

test.describe("Popover openOnHover", () => {
  test("opens after its delay without taking the focus, and closes when left", async ({ page, visit }) => {
    await visit("popover/Hover");
    await button(page, "Before").focus();
    const waited = await button(page, "Open Popover").evaluate(async (trigger) => {
      const start = performance.now();
      const shown = new Promise((done) => document.querySelector("[popover]")!.addEventListener("beforetoggle", done, { once: true }));
      trigger.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
      await shown;
      return performance.now() - start;
    });
    expect(waited).toBeGreaterThanOrEqual(95);
    await expect(popup(page)).toBeVisible();
    await expect(button(page, "Before")).toBeFocused();
    await page.getByLabel("First").hover();
    await page.waitForTimeout(150);
    await expect(popup(page)).toBeVisible();
    await page.mouse.move(900, 600);
    await expect(popup(page)).toHaveCount(0);
    await expect(button(page, "Before")).toBeFocused();
  });

  test("comes back while it is fading out", async ({ page, visit }) => {
    await visit("popover/Hover");
    await restyle(page, "[data-slot=popover-content]{animation-duration:5s!important;transition-duration:5s!important}");
    const element = page.locator("[data-slot=popover-content]").last();
    await button(page, "Open slow").hover();
    await expect(element).toBeVisible();
    await finish(page);
    await page.mouse.move(900, 600);
    await expect(element).toHaveCSS("animation-name", "exit");
    await button(page, "Open slow").hover();
    await expect(element).not.toHaveCSS("animation-name", "exit");
    expect(await element.evaluate((popover) => popover.matches(":popover-open"))).toBe(true);
  });

  test("waits for closeDelay", async ({ page, visit }) => {
    await visit("popover/Hover");
    await button(page, "Open slow").hover();
    await expect(popup(page, "slow")).toBeVisible();
    const waited = await page.evaluate(async () => {
      const element = document.querySelector<HTMLElement>("[popover]:popover-open")!;
      const start = performance.now();
      document.body.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 900, clientY: 600, pointerType: "mouse" }));
      await new Promise((done) => element.addEventListener("beforetoggle", done, { once: true }));
      return performance.now() - start;
    });
    expect(waited).toBeGreaterThanOrEqual(295);
  });

  test("a quick click keeps it open for good, a later one closes it", async ({ page, visit }) => {
    await visit("popover/Hover");
    await button(page, "Open slow").evaluate((trigger: HTMLElement) => {
      trigger.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
      trigger.click();
    });
    await expect(popup(page, "slow")).toBeVisible();
    await page.mouse.move(900, 600);
    await page.waitForTimeout(400);
    await expect(popup(page, "slow")).toBeVisible();
    await page.keyboard.press("Escape");
    await button(page, "Open slow").hover();
    await expect(popup(page, "slow")).toBeVisible();
    await page.waitForTimeout(520);
    await button(page, "Open slow").click();
    await expect(popup(page, "slow")).toHaveCount(0);
  });

  test("the trigger is pressed when it was clicked and not when it was hovered", async ({ page, visit }) => {
    await visit("popover/Hover");
    const trigger = button(page, "Open slow");
    await trigger.hover();
    await expect(trigger).toHaveAttribute("data-popup-open", "");
    await expect(trigger).not.toHaveAttribute("data-pressed");
    await visit("popover/Basic");
    await button(page, "Open Popover").click();
    await expect(button(page, "Open Popover")).toHaveAttribute("data-pressed", "");
    await page.keyboard.press("Escape");
    await expect(button(page, "Open Popover")).not.toHaveAttribute("data-pressed");
  });

  test("a click before the delay opens it for good, and the focus goes back", async ({ page, visit }) => {
    await visit("popover/Hover");
    await button(page, "Open Popover").evaluate((trigger: HTMLElement) => {
      trigger.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
      trigger.click();
    });
    await expect(page.getByLabel("First")).toBeFocused();
    await page.mouse.move(900, 600);
    await page.waitForTimeout(150);
    await expect(popup(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(button(page, "Open Popover")).toBeFocused();
  });
});

test("forwards props, class and style to every part", async ({ page, visit }) => {
  await visit("popover/Forwarded");
  for (const id of ["trigger", "content", "header", "title", "description"]) {
    await expect(page.getByTestId(id)).toHaveAttribute("lang", "fr");
    await expect(page.getByTestId(id)).toHaveCSS("color", "rgb(0, 128, 0)");
    await expect(page.getByTestId(id)).toHaveClass(/\bauthor\b/);
  }
  await expect(page.getByTestId("content")).toHaveAttribute("id", "own");
  await page.getByTestId("trigger").click();
  await expect(page.getByTestId("content")).toBeVisible();
});

test("Popover follows a second trigger that the page brings later", async ({ page, visit }) => {
  await visit("popover/Later");
  await page.getByRole("button", { name: "More", exact: true }).click();
  for (const name of ["One", "Two", "One"]) {
    const trigger = page.getByRole("button", { name, exact: true });
    await trigger.click();
    await settled(page);
    const [at, box] = [(await trigger.boundingBox())!, (await page.getByRole("dialog").boundingBox())!];
    expect(Math.abs(at.x + at.width / 2 - box.x - box.width / 2)).toBeLessThan(2);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
});

test("the shield measures its layers once for an opening", async ({ page, visit }) => {
  await page.addInitScript(() => {
    const read = Element.prototype.getBoundingClientRect;
    Object.assign(window, { read: 0 });
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if (this.hasAttribute("data-shield")) (window as unknown as { read: number }).read++;
      return read.call(this);
    };
  });
  await visit("popover/Modal");
  await page.locator("[data-slot=popover-trigger]").first().click();
  await expect(page.locator("[data-shield]").first()).toBeAttached();
  await settled(page);
  expect(await page.evaluate(() => (window as unknown as { read: number }).read)).toBe(await page.locator("[data-shield]").count());
});

test("closed popovers do not search the page when they start or when the page is pressed", async ({ page, visit }) => {
  await page.addInitScript(() => {
    const seen = { popups: new Set<EventTarget>(), searches: 0 };
    Object.assign(window, { seen });
    const listen = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (this: EventTarget, ...given: Parameters<typeof listen>) {
      if (given[0] === "stay" && this instanceof Element && this.hasAttribute("popover")) seen.popups.add(this);
      return listen.apply(this, given);
    };
    const search = Document.prototype.querySelectorAll;
    Document.prototype.querySelectorAll = function (this: Document, selector: string) {
      if (selector.includes("popovertarget")) seen.searches++;
      return search.call(this, selector);
    } as typeof search;
  });
  await visit("popover/ManyPopovers");
  const seen = (): Promise<[number, number]> =>
    page.evaluate(() => {
      const { popups, searches } = (window as unknown as { seen: { popups: Set<EventTarget>; searches: number } }).seen;
      return [popups.size, searches];
    });
  await expect.poll(async () => (await seen())[0]).toBe(20);
  const last = page.getByRole("button", { name: "Row 20", exact: true });
  await expect(last).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Row 1", exact: true }).focus();
  await page.getByRole("button", { name: "Elsewhere", exact: true }).click();
  expect((await seen())[1]).toBe(0);
  await last.click();
  await expect(last).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(last).toHaveAttribute("aria-expanded", "false");
  await expect(last).toBeFocused();
});
