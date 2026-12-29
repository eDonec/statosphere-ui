import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

interface Seen {
  name: string;
  ph: string;
  ts: number;
  dur?: number;
  tid: number;
  args: { elementCount?: number };
}

const watched = async (page: Page, act: () => Promise<void>): Promise<{ most: number; forced: number }> => {
  const browser = page.context().browser()!;
  await browser.startTracing(page, { categories: ["-*", "devtools.timeline", "disabled-by-default-devtools.timeline"] });
  await act();
  await settled(page);
  const { traceEvents } = JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: Seen[] };
  const spans = traceEvents.filter(({ ph }) => ph === "X");
  const handlers = spans.filter(({ name }) => name === "EventDispatch");
  const inHandler = ({ ts, tid }: Seen): boolean => handlers.some((handler) => handler.tid === tid && ts > handler.ts && ts < handler.ts + (handler.dur ?? 0));
  return {
    most: Math.max(0, ...spans.filter(({ name }) => name === "UpdateLayoutTree").map(({ args }) => args.elementCount ?? 0)),
    forced: spans.filter((span) => span.name === "Layout" && inHandler(span)).length,
  };
};

test.describe("a page of hundreds of rows", () => {
  test("is not styled again when a scroll area scrolls", async ({ page, visit, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium counts the elements that it styles");
    await visit("restyle/Scrolled");
    await page.locator("[data-slot=scroll-area]").hover();
    await settled(page);
    const { most } = await watched(page, async () => {
      for (let step = 0; step < 10; step += 1) await page.mouse.wheel(0, 40);
    });
    expect(await page.locator("[data-slot=scroll-area-viewport]").evaluate((viewport) => viewport.scrollTop)).toBeGreaterThan(0);
    expect(most).toBeLessThan(30);
  });

  test("is not styled again when the pointer takes and drags a separator", async ({ page, visit, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium counts the elements that it styles");
    await visit("restyle/Panels");
    const { x, y } = (await page.getByRole("separator").boundingBox())!;
    await page.mouse.move(x - 60, y + 50);
    await settled(page);
    const { most, forced } = await watched(page, async () => {
      await page.mouse.move(x, y + 50);
      await page.mouse.down();
      for (let step = 1; step <= 10; step += 1) await page.mouse.move(x + step * 8, y + 50);
      await page.mouse.up();
      await page.mouse.move(x - 60, y + 50);
    });
    await expect(page.getByRole("separator")).not.toHaveAttribute("aria-valuenow", "50");
    expect(most).toBeLessThan(30);
    expect(forced).toBe(0);
  });
});
