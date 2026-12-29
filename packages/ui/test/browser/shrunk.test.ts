import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

test.use({ viewport: { width: 1000, height: 500 } });

const frames = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    for (let at = 0; at < 4; at += 1) await new Promise(requestAnimationFrame);
  });

const open = async (page: Page, name: string): Promise<Locator> => {
  const trigger = page.locator("[data-slot$=-trigger]").first();
  await trigger.click({ button: name === "Pointer" ? "right" : "left" });
  if (name === "Sub") await page.locator("[data-slot=dropdown-menu-sub-trigger]").click();
  const popups = page.locator(":popover-open");
  await expect(popups).toHaveCount(name === "Sub" ? 2 : 1);
  const popup = popups.last();
  await expect(popup).toBeVisible();
  await settled(page);
  await frames(page);
  return popup;
};

for (const name of ["SelectBelow", "SelectAbove", "SelectRtl", "MenuBelow", "MenuAbove", "Bar", "Pointer", "Sub"])
  test.describe(name, () => {
    test.beforeEach(({ visit }) => visit(`shrunk/${name}`));

    test("keeps its scroll when it is placed again", async ({ page }) => {
      const popup = await open(page, name);
      const rows = popup.locator("[role=option],[role=menuitem]");
      const end = await popup.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        return element.scrollTop;
      });
      expect(end).toBeGreaterThan(300);
      const changes: [string, () => Promise<unknown>][] = [
        ["highlight", () => rows.last().evaluate((row) => (row as HTMLElement).focus({ preventScroll: true }))],
        ["text", () => rows.last().evaluate((row) => row.append("."))],
        ["theme", () => page.evaluate(() => document.documentElement.classList.toggle("dark"))],
        ["variable", () => page.evaluate(() => document.documentElement.style.setProperty("--any", "1"))],
        ["trigger", () => page.locator("[data-slot$=-trigger]").first().evaluate((trigger) => ((trigger as HTMLElement).style.marginInlineStart = "3px"))],
      ];
      for (const [what, change] of changes) {
        await change();
        await frames(page);
        expect(await popup.evaluate((element) => element.scrollTop), what).toBeCloseTo(end, 0);
      }
    });

    test("takes the height of what is left in it", async ({ page }) => {
      const popup = await open(page, name);
      expect((await popup.boundingBox())!.height).toBeGreaterThan(128);
      await popup.evaluate((element) => [...element.querySelectorAll("[role=option],[role=menuitem]")].slice(2).forEach((row) => row.remove()));
      await expect.poll(async () => (await popup.boundingBox())!.height).toBeLessThan(100);
      await expect(popup).not.toHaveAttribute("data-shrunk");
    });

    test("opens at the same place again", async ({ page }) => {
      const first = await (await open(page, name)).boundingBox();
      await page.keyboard.press("Escape");
      if (name === "Sub") await page.keyboard.press("Escape");
      await expect(page.locator(":popover-open")).toHaveCount(0);
      await expect(page.locator("[data-shrunk]")).toHaveCount(0);
      expect(await (await open(page, name)).boundingBox()).toEqual(first);
    });
  });
