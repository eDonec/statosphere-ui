import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const press = async (page: Page, on: Locator): Promise<void> => {
  const at = await on.evaluate(async (element) => {
    await Promise.all(element.closest("[data-sonner-toast]")?.getAnimations().map((one) => one.finished) ?? []);
    const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT).nextNode()!;
    const range = document.createRange();
    range.selectNodeContents(text);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
};

test.describe("a press on the text of a trigger that is written again meanwhile is a click", () => {
  for (const name of ["ComboboxOpens", "ComboboxChanges", "ComboboxDrawn", "SelectChanges", "SelectDrawn"])
    test(name, async ({ page, visit, calls }) => {
      await visit(`pressed-text/${name}`);
      const trigger = page.locator("[data-slot$=-trigger]").first();
      await press(page, trigger);
      if (name === "ComboboxOpens") await expect(page.getByRole("option", { name: "Paris" })).toBeVisible();
      else await expect(trigger).toHaveText("Paris");
      if (name.endsWith("Drawn")) await expect(trigger.locator("b")).toHaveAttribute("title", "Paris");
      await page.mouse.up();
      await expect.poll(() => calls("click")).toHaveLength(1);
    });
});

test.describe("a press on the text of a toast that is written again meanwhile is a click", () => {
  for (const part of ["title", "description", "action", "cancel"])
    test(part, async ({ page, visit, calls }) => {
      await visit("pressed-text/Toasts");
      const text = page.locator(`[data-${part}]`);
      await expect(text).toContainText("before");
      await expect(page.locator("[data-sonner-toast]")).toHaveAttribute("data-mounted", "true");
      await press(page, text);
      await expect(text).toContainText("after");
      await page.mouse.up();
      await expect.poll(() => calls("click")).toHaveLength(1);
    });
});

test.describe("a press on the text of a Toast that is written again meanwhile is a click", () => {
  for (const part of ["title", "description", "action"])
    test(part, async ({ page, visit, calls }) => {
      await visit("toast/Untimed");
      await page.evaluate(() => {
        const said = (word: string) => ({ title: `Title ${word}`, description: `Description ${word}`, actionProps: { children: `Action ${word}` } });
        const id = window.toasts.toast!.add(said("before"));
        document.addEventListener("pointerdown", () => window.toasts.toast!.update(id, said("after")));
        document.addEventListener("click", () => (((globalThis as { calls?: Record<string, unknown[][]> }).calls ??= {}).click ??= []).push([]));
      });
      const text = page.locator(`[data-slot=toast-${part}]`);
      await expect(text).toContainText("before");
      await page.evaluate(() => Promise.all(document.getAnimations().map((one) => one.finished)));
      await press(page, text);
      await expect(text).toContainText("after");
      await page.mouse.up();
      await expect.poll(() => calls("click")).toHaveLength(1);
    });
});
