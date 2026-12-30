import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

interface Counted {
  gone: number;
}

const watch = (page: Page): Promise<void> =>
  page.addInitScript(() => {
    const count = globalThis as unknown as Counted;
    count.gone = 0;
    const search = Element.prototype.querySelectorAll;
    Element.prototype.querySelectorAll = function (this: Element, selector: string) {
      const found = search.call(this, selector);
      if (selector.includes("[role=option]")) count.gone += found.length;
      return found;
    } as typeof search;
    const { get } = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "options")!;
    Object.defineProperty(HTMLSelectElement.prototype, "options", {
      get(this: HTMLSelectElement) {
        const all = get!.call(this) as HTMLOptionsCollection;
        count.gone += all.length;
        return all;
      },
    });
  });

const taken = (page: Page): Promise<{ looked: number; read: number }> =>
  page.evaluate(() => {
    const scope = globalThis as unknown as Counted & { calls?: Record<string, unknown[]> };
    const all = { looked: scope.gone, read: scope.calls?.read?.length ?? 0 };
    scope.gone = 0;
    if (scope.calls) scope.calls.read = [];
    return all;
  });

test.describe("ten times as many items cost at most twelve times as many looks at them", () => {
  for (const kind of ["Select", "Combobox", "Chips"])
    test(`${kind} in a row`, async ({ page, visit }) => {
      const measure = async (size: "Few" | "Many"): Promise<Record<string, { looked: number; read: number }>> => {
        await visit(`counted-rows/${kind}${size}`);
        await taken(page);
        await page.getByRole("button", { name: "Add" }).click();
        await settled(page);
        const add = await taken(page);
        const box = page.getByRole("combobox", { name: "Pick" });
        await box.click();
        await expect(page.getByRole("option")).toHaveCount(size === "Few" ? 20 : 200);
        await settled(page);
        const open = await taken(page);
        if (kind === "Select") await page.keyboard.press("i");
        else await box.fill("item");
        await settled(page);
        return { add, open, type: await taken(page) };
      };
      await watch(page);
      const few = await measure("Few");
      const many = await measure("Many");
      console.log(kind, JSON.stringify({ few, many }));
      for (const [step, { looked, read }] of Object.entries(many)) {
        expect.soft(looked, `${step}, ${few[step]!.looked} looks with 20 items`).toBeLessThanOrEqual(few[step]!.looked * 12);
        expect.soft(read, `${step}, ${few[step]!.read} labels with 20 items`).toBeLessThanOrEqual(few[step]!.read * 12);
      }
    });
});
