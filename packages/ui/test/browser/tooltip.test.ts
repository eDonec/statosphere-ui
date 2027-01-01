import type { Locator, Page } from "@playwright/test";
import { expect, finish, restyle, settled, test } from "./support.ts";

const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const tip = (page: Page, name = "Tip"): Locator => page.locator("[data-slot=tooltip-content]", { hasText: `About ${name}` });
const away = (page: Page): Promise<void> => page.mouse.move(1000, 650);
const tab = (browserName: string): string => (browserName === "webkit" ? "Alt+Tab" : "Tab");
const opened = (at: Locator): Promise<boolean> => at.evaluate((element) => element.matches(":popover-open"));
const timed = (page: Page, name: string, from: "pointerover" | "pointermove", at: string): Promise<number> =>
  page.evaluate(
    async ({ name, from, at }) => {
      const popup = [...document.querySelectorAll<HTMLElement>("[data-slot=tooltip-content]")].find((element) => element.textContent === `About ${name}`)!;
      const target = [...document.querySelectorAll("button")].find((element) => element.textContent === at) ?? document.body;
      const start = performance.now();
      const done = new Promise((resolve) => popup.addEventListener("beforetoggle", resolve, { once: true }));
      target.dispatchEvent(new PointerEvent(from, { bubbles: true, pointerType: "mouse", clientX: 1000, clientY: 650 }));
      await done;
      return performance.now() - start;
    },
    { name, from, at },
  );

test.describe("Tooltip", () => {
  test("opens on hover and closes when the pointer leaves", async ({ page, visit }) => {
    await visit("tooltip/Basic");
    await expect(tip(page)).toBeHidden();
    await button(page, "Tip").hover();
    await expect(tip(page)).toBeVisible();
    await expect(button(page, "Tip")).toHaveAttribute("data-popup-open", "");
    await away(page);
    await expect(tip(page)).toBeHidden();
    await expect(button(page, "Tip")).not.toHaveAttribute("data-popup-open");
  });

  for (const silent of [false, true])
    test(`stays closed when a pointer that came to its trigger before the script leaves before the delay is over${silent ? ", also when only its move is told, as in Firefox" : ""}`, async ({ page }) => {
      let arrive = (): void => {};
      const here = new Promise<void>((done) => (arrive = done));
      await page.route("**/*.js", async (route) => {
        await here;
        await route.continue();
      });
      await page.addInitScript(() => {
        const real = window.setTimeout;
        Object.assign(window, { waits: [], setTimeout: (run: () => void, wait = 0) => ((window as unknown as { waits: number[] }).waits.push(wait), real(run, wait)) });
      });
      if (silent)
        await page.addInitScript(() => {
          for (const type of ["pointerover", "pointerenter", "pointerout", "pointerleave"]) addEventListener(type, (event) => event.stopImmediatePropagation(), true);
        });
      await page.goto("/tooltip/Alone/", { waitUntil: "commit" });
      await button(page, "Tip").hover();
      arrive();
      await page.waitForFunction(() => (window as unknown as { waits: number[] }).waits.includes(600));
      await page.mouse.move(1000, 650);
      const opened = await page.evaluate(() => new Promise((done) => {
        addEventListener("toggle", () => done(true), true);
        setTimeout(() => done(false), 900);
      }));
      expect(opened).toBe(false);
      await expect(tip(page)).toBeHidden();
    });

  test("opens under a pointer that came to its trigger before the script", async ({ page }) => {
    let arrive = (): void => {};
    const here = new Promise<void>((done) => (arrive = done));
    await page.route("**/*.js", async (route) => {
      await here;
      await route.continue();
    });
    await page.goto("/tooltip/Basic/", { waitUntil: "commit" });
    await button(page, "Tip").hover();
    arrive();
    await expect(tip(page)).toBeVisible();
    await away(page);
    await expect(tip(page)).toBeHidden();
  });

  test("opens at once on focus from the keyboard and closes on blur", async ({ page, visit, browserName }) => {
    await visit("tooltip/Alone");
    await page.keyboard.press(tab(browserName));
    await expect(button(page, "Tip")).toBeFocused();
    expect(await opened(tip(page))).toBe(true);
    await button(page, "Tip").blur();
    await expect(tip(page)).toBeHidden();
  });

  test("waits 600 ms without a provider, and for the delays of the provider and the trigger", async ({ page, visit }) => {
    await visit("tooltip/Alone");
    expect(await timed(page, "Tip", "pointerover", "Tip")).toBeGreaterThanOrEqual(595);
    await visit("tooltip/Delays");
    expect(await timed(page, "Tip", "pointerover", "Tip")).toBeGreaterThanOrEqual(395);
    expect(await timed(page, "Tip", "pointermove", "body")).toBeGreaterThanOrEqual(395);
    expect(await timed(page, "Fast", "pointerover", "Fast")).toBeLessThan(100);
  });

  test("the pointer may go into it, and Escape closes it", async ({ page, visit }) => {
    await visit("tooltip/Basic");
    await button(page, "Tip").hover();
    const box = (await tip(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(100);
    await expect(tip(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip(page)).toBeHidden();
  });

  test("disableHoverablePopup lets the pointer through", async ({ page, visit }) => {
    await visit("tooltip/Options");
    await expect(tip(page, "Still")).toHaveCSS("pointer-events", "none");
    await button(page, "Still").hover();
    await expect(tip(page, "Still")).toHaveCSS("pointer-events", "none");
    const box = (await tip(page, "Still").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(tip(page, "Still")).toBeHidden();
    await button(page, "Keep").hover();
    await expect(tip(page, "Keep")).toHaveCSS("pointer-events", "auto");
  });

  test("does not open while disabled, not at the start and not on focus", async ({ page, visit }) => {
    await visit("tooltip/Options");
    for (const name of ["Off", "Idle"]) {
      expect(await opened(tip(page, name))).toBe(false);
      await button(page, name).hover();
      await button(page, name).focus();
      await page.keyboard.press("Shift");
      await page.waitForTimeout(50);
      expect(await opened(tip(page, name))).toBe(false);
    }
  });

  test("a press closes it or keeps it from opening, until the pointer comes back", async ({ page, visit }) => {
    await visit("tooltip/Options");
    const late = button(page, "Late");
    await late.hover();
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(300);
    expect(await opened(tip(page, "Late"))).toBe(false);
    await away(page);
    await late.hover();
    await expect(tip(page, "Late")).toBeVisible();
    await late.click();
    await expect(tip(page, "Late")).toBeHidden();
    await away(page);
    await late.hover();
    await expect(tip(page, "Late")).toBeVisible();
  });

  test("closeOnClick={false} ignores the press", async ({ page, visit }) => {
    await visit("tooltip/Options");
    await button(page, "Keep").click();
    await expect(tip(page, "Keep")).toBeVisible();
    await button(page, "Keep").click();
    await page.waitForTimeout(50);
    await expect(tip(page, "Keep")).toBeVisible();
  });

  test("within a provider the next opens at once and says so, in another it waits", async ({ page, visit }) => {
    await visit("tooltip/Group");
    await button(page, "One").hover();
    await expect(tip(page, "One")).toBeVisible();
    await expect(tip(page, "One")).not.toHaveAttribute("data-instant");
    expect(await timed(page, "Two", "pointerover", "Two")).toBeLessThan(100);
    expect(await opened(tip(page, "One"))).toBe(false);
    await expect(tip(page, "Two")).toHaveAttribute("data-instant", "");
    expect(await timed(page, "Other", "pointerover", "Other")).toBeGreaterThanOrEqual(295);
    await away(page);
    await visit("tooltip/Group");
    await button(page, "One").hover();
    await expect(tip(page, "One")).toBeVisible();
    await away(page);
    await expect(tip(page, "One")).toBeHidden();
    await page.waitForTimeout(450);
    expect(await timed(page, "Three", "pointerover", "Three")).toBeGreaterThanOrEqual(295);
  });

  test("defaultOpen is open at the start", async ({ page, visit }) => {
    await visit("tooltip/Opened");
    await expect(tip(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip(page)).toBeHidden();
  });

  test("a touch does not open it", async ({ page, visit }) => {
    await visit("tooltip/Basic");
    await button(page, "Tip").dispatchEvent("pointerover", { pointerType: "touch" });
    expect(await opened(tip(page))).toBe(false);
  });

  test("nested triggers open their own only", async ({ page, visit }) => {
    await visit("tooltip/Nested");
    const outer = page.locator("[data-slot=tooltip-trigger]").first();
    const inner = page.getByRole("button", { name: /^Inner/ });
    await inner.hover();
    await expect(tip(page, "Inner")).toBeVisible();
    expect(await opened(page.locator("[data-slot=tooltip-content]").last())).toBe(false);
    await outer.hover({ position: { x: 5, y: 5 } });
    const own = page.locator("[data-slot=tooltip-content]").last();
    await expect(own).toBeVisible();
    await expect(tip(page, "Inner")).toBeHidden();
    await inner.hover();
    await expect(own).toBeHidden();
    await page.getByRole("button", { name: /^Quiet/ }).hover();
    await expect(own).toBeVisible();
  });

  test("a shared one moves to the trigger that is hovered or focused", async ({ page, visit, browserName }) => {
    await visit("tooltip/Several");
    const shared = page.locator("[data-slot=tooltip-content]");
    const beside = async (name: string): Promise<void> => {
      await settled(page);
      const [from, to] = [(await button(page, name).boundingBox())!, (await shared.boundingBox())!];
      expect(to.x + to.width / 2).toBeCloseTo(from.x + from.width / 2, 0);
      await expect(button(page, name)).toHaveAttribute("data-popup-open", "");
    };
    await button(page, "Two").hover();
    await expect(shared).toBeVisible();
    await beside("Two");
    await button(page, "One").hover();
    await expect(shared).toBeVisible();
    await beside("One");
    await away(page);
    await expect(shared).toBeHidden();
    await page.keyboard.press(tab(browserName));
    await page.keyboard.press(tab(browserName));
    await expect(button(page, "Two")).toBeFocused();
    await expect(shared).toBeVisible();
    await beside("Two");
  });

  test("stands at its side, with the arrow at the middle of the trigger", async ({ page, visit }) => {
    await visit("tooltip/Places");
    for (const side of ["top", "right", "bottom", "left"]) {
      await button(page, side).hover();
      await settled(page);
      const [from, to] = [(await button(page, side).boundingBox())!, (await tip(page, side).boundingBox())!];
      const gap = { top: from.y - to.y - to.height, bottom: to.y - from.y - from.height, left: from.x - to.x - to.width, right: to.x - from.x - from.width }[side]!;
      expect(gap).toBeCloseTo(10, 0);
      const arrow = (await tip(page, side).locator("[data-slot=tooltip-arrow]").boundingBox())!;
      if (side === "top" || side === "bottom") expect(arrow.x + arrow.width / 2).toBeCloseTo(from.x + from.width / 2, 0);
      else expect(Math.abs(arrow.y + arrow.height / 2 - from.y - from.height / 2)).toBeLessThan(2);
      await away(page);
    }
    await button(page, "start").hover();
    await settled(page);
    const [from, to] = [(await button(page, "start").boundingBox())!, (await tip(page, "start").boundingBox())!];
    expect(to.x).toBeCloseTo(from.x, 0);
    const arrow = (await tip(page, "start").locator("[data-slot=tooltip-arrow]").boundingBox())!;
    expect(arrow.x + arrow.width / 2).toBeCloseTo(from.x + from.width / 2, 0);
  });

  test("turns to the other side with its arrow where there is no room", async ({ page, visit }) => {
    await visit("tooltip/Corner");
    await button(page, "Tip").hover();
    await expect(tip(page)).toHaveAttribute("data-side", "bottom");
    await expect(tip(page).locator("[data-slot=tooltip-arrow]")).toHaveAttribute("data-side", "bottom");
  });

  test("trackCursorAxis follows the pointer, also the second time", async ({ page, visit }) => {
    await visit("tooltip/Options");
    const from = (await button(page, "Track").boundingBox())!;
    for (const x of [30, 150]) {
      await page.mouse.move(from.x + x, from.y + 5);
      await expect(tip(page, "Track")).toBeVisible();
      await settled(page);
      const to = (await tip(page, "Track").boundingBox())!;
      expect(Math.abs(to.x + to.width / 2 - from.x - x)).toBeLessThan(1);
      await away(page);
      await expect(tip(page, "Track")).toBeHidden();
    }
  });

  test("shares its trigger with a dialog and with a popover, each in its place", async ({ page, visit }) => {
    await visit("tooltip/Both");
    await button(page, "Tip").hover();
    await expect(tip(page)).toBeVisible();
    await button(page, "Tip").click();
    await expect(page.getByRole("dialog", { name: "Dialog" })).toBeVisible();
    await page.keyboard.press("Escape");
    await away(page);
    for (const [popup, act] of [
      [tip(page, "Pop"), () => button(page, "Pop").hover()],
      [page.getByRole("dialog", { name: "Popped" }), () => button(page, "Pop").click()],
    ] as const) {
      await act();
      await expect(popup).toBeVisible();
      await settled(page);
      const [from, to] = [(await button(page, "Pop").boundingBox())!, (await popup.boundingBox())!];
      expect(Math.abs(to.x + to.width / 2 - from.x - from.width / 2)).toBeLessThan(1);
    }
  });

  test("Escape closes it and leaves the dialog around it open", async ({ page, visit }) => {
    await visit("tooltip/InDialog");
    await button(page, "Open").click();
    await button(page, "Tip").hover();
    await expect(tip(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip(page)).toBeHidden();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test("forwards props, class and style to every part", async ({ page, visit }) => {
  await visit("tooltip/Forwarded");
  for (const id of ["trigger", "content"]) {
    await expect(page.getByTestId(id)).toHaveAttribute("lang", "fr");
    await expect(page.getByTestId(id)).toHaveCSS("color", "rgb(0, 128, 0)");
    await expect(page.getByTestId(id)).toHaveClass(/\bauthor\b/);
  }
  await expect(page.getByTestId("content")).toHaveAttribute("id", "own");
  await page.getByTestId("trigger").hover();
  await expect(page.getByTestId("content")).toBeVisible();
});

type Step = readonly [target: string | null, wait: number, kind?: string];

const walk = (page: Page, steps: readonly Step[]): Promise<string[][]> =>
  page.evaluate(async (steps) => {
    const seen: string[][] = [];
    let from: Element | null = null;
    for (const [id, wait, pointerType = "mouse"] of steps) {
      const target = id ? document.querySelector(`[data-testid=${id}]`)! : document.body;
      const { left, top } = target.getBoundingClientRect();
      const at = { pointerType, clientX: id ? left + 3 : 1, clientY: id ? top + 3 : 1, movementX: 9 };
      if (from !== target) {
        for (let element = from; element; element = element.parentElement)
          if (!element.contains(target)) element.dispatchEvent(new PointerEvent("pointerleave", { ...at, relatedTarget: target }));
        target.dispatchEvent(new PointerEvent("pointerover", { ...at, bubbles: true, relatedTarget: from }));
      }
      target.dispatchEvent(new PointerEvent("pointermove", { ...at, bubbles: true }));
      from = target;
      if (wait) await new Promise((done) => setTimeout(done, wait));
      seen.push([...document.querySelectorAll<HTMLElement>("[data-testid$=tip]:popover-open")].map((element) => element.dataset.testid!));
    }
    return seen;
  }, steps);

test.describe("Tooltip in a tooltip's trigger", () => {
  test.beforeEach(({ visit }) => visit("tooltip/Deep"));

  test("the innermost trigger under the pointer opens, at the third level and between siblings", async ({ page }) => {
    expect(await walk(page, [["inner", 300], ["sibling", 300], ["inner", 300]])).toEqual([["inner-tip"], ["sibling-tip"], ["inner-tip"]]);
  });

  test("the way out of a nested trigger starts the delay of the outer one again", async ({ page }) => {
    expect(await walk(page, [["inner", 300], ["outer", 20], ["outer", 300]])).toEqual([["inner-tip"], [], ["outer-tip"]]);
    await page.reload();
    expect((await walk(page, [["outer", 100], ["inner", 20], ["outer", 120], ["outer", 300]])).slice(0, 3)).toEqual([[], [], []]);
  });

  test("a pointer that comes back or leaves in time keeps the outer one closed", async ({ page }) => {
    const seen = await walk(page, [["inner", 300], ["outer", 60], ["inner", 300], ["outer", 60], [null, 300]]);
    expect(seen).toEqual([["inner-tip"], [], ["inner-tip"], [], []]);
    expect(await walk(page, [["outer", 60], ["inner", 160]])).toEqual([[], []]);
  });

  test("neither the popup of a nested one nor the way from the outer popup opens the outer one", async ({ page }) => {
    expect(await walk(page, [["inner", 300], ["inner-tip", 300]])).toEqual([["inner-tip"], ["inner-tip"]]);
    await page.reload();
    expect(await walk(page, [["outer", 300], ["outer-tip", 60], ["inner", 60], ["inner", 300]])).toEqual([["outer-tip"], ["outer-tip"], [], ["inner-tip"]]);
  });

  test("one opened by focus stays while a nested one is hovered, and the focus opens only its own", async ({ page }) => {
    await page.keyboard.press("Shift");
    await page.getByTestId("outer").focus();
    expect(await walk(page, [["inner", 60]])).toEqual([["outer-tip"]]);
    await page.reload();
    await page.keyboard.press("Shift");
    await page.getByTestId("inner").focus();
    expect(await opened(page.getByTestId("inner-tip"))).toBe(true);
    expect(await opened(page.getByTestId("outer-tip"))).toBe(false);
    await page.getByTestId("inner").blur();
    await expect(page.getByTestId("inner-tip")).toBeHidden();
  });

  test("a touch opens none, and a mouse after it does", async ({ page }) => {
    expect(await walk(page, [["inner", 100, "touch"], ["outer", 300, "touch"], [null, 0, "touch"], ["outer", 300]])).toEqual([[], [], [], ["outer-tip"]]);
  });
});

test.describe(() => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  for (const name of ["tooltip", "hover-card"] as const)
    test(`${name} is gone at the end of its exit animation, or at once without one`, async ({ page, visit }) => {
      await visit(`${name}/Opened`);
      const element = page.locator(`[data-slot=${name}-content]`);
      await restyle(page, "[popover]{animation-duration:5s!important;transition-duration:5s!important}");
      await expect(element).toBeVisible();
      await finish(page);
      await page.keyboard.press("Escape");
      await expect(element).toHaveCSS("animation-name", "exit");
      await expect(element).toBeVisible();
      await finish(page);
      await expect(element).toBeHidden();
      await visit(`${name}/Opened`);
      await restyle(page, "[popover]{animation:none!important;transition:none!important}");
      await page.keyboard.press("Escape");
      await expect(element).toBeHidden();
    });
});
