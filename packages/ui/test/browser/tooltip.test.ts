import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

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
