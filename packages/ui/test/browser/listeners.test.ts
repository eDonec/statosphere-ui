import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const watch = (page: Page): Promise<void> =>
  page.addInitScript(() => {
    const live = new Map<string, number>();
    const counted = new WeakMap<EventTarget, Map<unknown, Set<string>>>();
    Object.assign(globalThis, { listening: () => Object.fromEntries([...live].filter(([, count]) => count).sort()) });
    const { addEventListener: add, removeEventListener: remove } = EventTarget.prototype;
    const place = (target: unknown): string | undefined =>
      target === document ? "document" : target === document.documentElement ? "root" : target === undefined || target === null || target === window ? "window" : undefined;
    const count = (name: string, by: number): Map<string, number> => live.set(name, (live.get(name) ?? 0) + by);
    EventTarget.prototype.addEventListener = function (this: EventTarget | undefined, type: string, run, options) {
      const at = place(this);
      const { signal, once, capture = options === true } = typeof options === "object" ? options : {};
      if (!at || !run || signal?.aborted) return add.call(this ?? window, type, run, options);
      const target = this ?? window;
      const key = `${type} ${capture}`;
      const all = counted.get(target) ?? new Map<unknown, Set<string>>();
      counted.set(target, all);
      const keys = all.get(run) ?? new Set<string>();
      all.set(run, keys);
      if (!keys.has(key)) {
        keys.add(key);
        count(`${at} ${type}`, 1);
        const gone = (): void => void (keys.delete(key) && count(`${at} ${type}`, -1));
        if (signal) add.call(signal, "abort", gone, { once: true });
        if (once) add.call(target, type, gone, { once: true, capture });
      }
      add.call(target, type, run, options);
    };
    EventTarget.prototype.removeEventListener = function (this: EventTarget | undefined, type: string, run, options) {
      const at = place(this);
      const target = this ?? window;
      const capture = typeof options === "object" ? !!options.capture : !!options;
      if (at && counted.get(target)?.get(run)?.delete(`${type} ${capture}`)) count(`${at} ${type}`, -1);
      remove.call(target, type, run, options);
    };
  });

const listening = (page: Page): Promise<Record<string, number>> => page.evaluate(() => (globalThis as unknown as { listening: () => Record<string, number> }).listening());

const kinds: Record<string, string> = {
  Comboboxes: "input",
  ContextMenus: "[data-slot=context-menu-trigger]",
  Dialogs: "button",
  Drawers: "button",
  HoverCards: "a",
  Menubars: "button",
  Menus: "button",
  NavigationMenus: "button",
  Popovers: "button",
  Selects: "button",
  Sheets: "button",
  Submenus: "button",
  Tooltips: "button",
};

test.describe("fifty closed popups listen to the page as much as one", () => {
  for (const [kind, part] of Object.entries(kinds))
    test(kind, async ({ page, visit }) => {
      const measure = async (size: "One" | "Fifty"): Promise<Record<string, Record<string, number>>> => {
        await visit(`many/${kind}`);
        await page.getByRole("button", { name: size, exact: true }).click();
        await expect(page.locator("p + ul > li")).toHaveCount(size === "One" ? 1 : 50);
        await expect(page.locator("[data-c]:not([data-enhanced])")).toHaveCount(0);
        await settled(page);
        const start = await listening(page);
        const first = page.locator("p + ul > li").first().locator(part).first();
        await first.hover();
        await first.click({ button: kind === "ContextMenus" ? "right" : "left" });
        await settled(page);
        await page.keyboard.press("Escape");
        await settled(page);
        await page.mouse.move(5, 5);
        await page.mouse.move(6, 6);
        await page.mouse.click(6, 6);
        await settled(page);
        return { start, closed: await listening(page) };
      };
      await watch(page);
      const one = await measure("One");
      expect(one.closed, "one popup, opened and closed").toEqual(one.start);
      expect(await measure("Fifty")).toEqual(one);
    });
});
