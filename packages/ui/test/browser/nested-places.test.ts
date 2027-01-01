import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

test.use({ viewport: { width: 360, height: 420 } });

const boxOf = (locator: Locator) =>
  locator.evaluate(async (element) => {
    await new Promise((done) => setTimeout(done, 400));
    await Promise.all(element.getAnimations().map(({ finished }) => finished));
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return { left, right, top, bottom };
  });

const openings: Record<string, { open: (page: Page) => Promise<void>; outer: string; inner: string; role: "menuitem" | "button" }> = {
  Context: {
    open: (page) => page.mouse.click(180, 210, { button: "right" }),
    outer: "[data-slot=context-menu-content]",
    inner: "[data-slot=context-menu-sub-content]",
    role: "menuitem",
  },
  Dropdown: {
    open: (page) => page.getByRole("button", { name: "Menu" }).click(),
    outer: "[data-slot=dropdown-menu-content]",
    inner: "[data-slot=dropdown-menu-sub-content]",
    role: "menuitem",
  },
  Inside: {
    open: (page) => page.getByRole("button", { name: "Panel" }).click(),
    outer: "[data-slot=popover-content]:has([data-slot=popover-trigger])",
    inner: "[data-testid=inner]",
    role: "button",
  },
};

for (const [name, { open, outer, inner, role }] of Object.entries(openings))
  test(`${name}: a popup stays beside its trigger when the one around it stands in another place than it asked for`, async ({ page, visit }) => {
    await visit(`nested-places/${name}`);
    await open(page);
    const before = await boxOf(page.locator(outer));
    const trigger = page.getByRole(role, { name: "More" });
    for (let round = 0; round < 3; round++) {
      await trigger.click();
      await expect(page.locator(inner)).toBeVisible();
      const popup = await boxOf(page.locator(inner));
      const from = await boxOf(trigger);
      expect(popup.bottom <= from.top + 1 || popup.top >= from.bottom - 1 || popup.left >= from.right - 1 || popup.right <= from.left + 1, JSON.stringify({ popup, from })).toBe(true);
      expect(popup.top).toBeGreaterThanOrEqual(0);
      expect(popup.bottom).toBeLessThanOrEqual(420);
      expect(await boxOf(page.locator(outer))).toEqual(before);
      await page.keyboard.press("Escape");
      await expect(page.locator(inner)).toBeHidden();
      if (!(await page.locator(outer).isVisible())) await open(page);
      expect(await boxOf(page.locator(outer))).toEqual(before);
    }
  });
