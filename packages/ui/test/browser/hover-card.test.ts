import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const card = (page: Page): Locator => page.locator("[data-slot=hover-card-content]");
const link = (page: Page): Locator => page.locator("[data-slot=hover-card-trigger]");
const wait = (page: Page, from: string): Promise<number> =>
  page.evaluate(async (from) => {
    const popup = document.querySelector<HTMLElement>("[data-slot=hover-card-content]")!;
    const start = performance.now();
    const done = new Promise((resolve) => popup.addEventListener("beforetoggle", resolve, { once: true }));
    (document.querySelector(from) ?? document.body).dispatchEvent(new PointerEvent(from === "body" ? "pointermove" : "pointerover", { bubbles: true, pointerType: "mouse", clientX: 1000, clientY: 650 }));
    await done;
    return performance.now() - start;
  }, from);

test.describe("Hover Card", () => {
  test("opens on hover, stays while the pointer is on it and closes when it leaves", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    await expect(link(page)).toHaveAttribute("href", "#there");
    await expect(card(page)).toBeHidden();
    await link(page).hover();
    await expect(card(page)).toBeVisible();
    const box = (await card(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(100);
    await expect(card(page)).toBeVisible();
    await page.mouse.move(1000, 650);
    await expect(card(page)).toBeHidden();
  });

  test("a pointer on its way to the card may cross the gap, and one that turns away or stops closes it", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    const paths = await page.evaluate(async () => {
      const link = document.querySelector<HTMLElement>("[data-slot=hover-card-trigger]")!;
      const popup = document.querySelector<HTMLElement>("[data-slot=hover-card-content]")!;
      const send = (to: Element, type: string, clientX: number, clientY: number) => to.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: "mouse", clientX, clientY }));
      const open = () => popup.matches(":popover-open");
      const from = link.getBoundingClientRect();
      const x = from.left + from.width / 2;
      const start = () => {
        send(link, "pointerover", x, from.bottom - 2);
        send(link, "pointermove", x, from.bottom - 2);
      };
      start();
      send(document.body, "pointermove", x + 1, from.bottom + 1);
      const crossing = open();
      send(popup, "pointermove", x + 1, from.bottom + 10);
      await new Promise((done) => setTimeout(done, 80));
      const landed = open();
      send(document.body, "pointermove", x + 600, from.bottom + 300);
      const left = open();
      start();
      send(document.body, "pointermove", x, from.top - 20);
      const away = open();
      start();
      send(document.body, "pointermove", x + 1, from.bottom + 1);
      await new Promise((done) => setTimeout(done, 80));
      return { crossing, landed, left, away, stopped: open() };
    });
    expect(paths).toEqual({ crossing: true, landed: true, left: false, away: false, stopped: false });
  });

  test("opens on focus, keeps it while the focus is inside and closes after", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    await page.keyboard.press("Tab");
    await expect(link(page)).toBeFocused();
    await expect(card(page)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Inside" })).toBeFocused();
    await expect(card(page)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(card(page)).toBeHidden();
  });

  test("waits 600 ms to open and 300 ms to close", async ({ page, visit }) => {
    await visit("hover-card/Default");
    expect(await wait(page, "[data-slot=hover-card-trigger]")).toBeGreaterThanOrEqual(595);
    await expect(card(page)).toBeVisible();
    expect(await wait(page, "body")).toBeGreaterThanOrEqual(295);
    await expect(card(page)).toBeHidden();
  });

  test("Escape and a press outside close it", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    await link(page).hover();
    await expect(card(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card(page)).toBeHidden();
    await visit("hover-card/Opened");
    await expect(card(page)).toBeVisible();
    await page.mouse.click(1000, 650);
    await expect(card(page)).toBeHidden();
  });

  test("stands at its side with the offsets", async ({ page, visit }) => {
    await visit("hover-card/Default");
    await link(page).hover();
    await expect(card(page)).toBeVisible();
    await settled(page);
    const [from, to] = [(await link(page).boundingBox())!, (await card(page).boundingBox())!];
    expect(to.x - from.x - from.width).toBeCloseTo(10, 0);
    expect(to.y).toBeCloseTo(from.y, 0);
  });
});
