import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const list = (page: Page) => page.getByRole("listbox");

for (const kind of ["Select", "Combobox"])
  test.describe(`${kind} whose open state the page holds`, () => {
    const control = (page: Page) => page.getByRole("combobox", { name: kind === "Select" ? "Font" : "Fruit" });
    const listen = (page: Page, refuse: boolean) =>
      page.locator("select").evaluate((store, no) => {
        const told: boolean[] = ((window as unknown as { told: boolean[] }).told = []);
        store.addEventListener("beforetoggle", (event) => {
          told.push((event as CustomEvent<boolean>).detail);
          if (no) event.preventDefault();
        });
      }, refuse);
    const told = (page: Page) => page.evaluate(() => (window as unknown as { told: boolean[] }).told);

    test("`open` opens it, and a press outside does not close it", async ({ page, visit }) => {
      await visit(`held/${kind}Open`);
      await expect(list(page)).toBeVisible();
      await settled(page);
      await listen(page, false);
      await page.mouse.click(900, 600);
      await expect.poll(() => told(page)).toEqual([false]);
      await settled(page);
      await expect(list(page)).toBeVisible();
      await expect(control(page)).toHaveAttribute("aria-expanded", "true");
    });

    test("`open` stays after Escape and after a choice", async ({ page, visit }) => {
      await visit(`held/${kind}Open`);
      await expect(list(page)).toBeVisible();
      await settled(page);
      await page.keyboard.press("Escape");
      await settled(page);
      await expect(list(page)).toBeVisible();
      await page.getByRole("option").last().click();
      await settled(page);
      await expect(list(page)).toBeVisible();
    });

    test("`defaultOpen` opens it and a press outside closes it", async ({ page, visit }) => {
      await visit(`held/${kind}Free`);
      await expect(list(page)).toBeVisible();
      await page.mouse.click(900, 600);
      await expect(list(page)).toBeHidden();
    });

    test("`open={false}` wins over `defaultOpen` and stays closed", async ({ page, visit }) => {
      await visit(`held/${kind}Closed`);
      await listen(page, false);
      await expect(list(page)).toBeHidden();
      await control(page).click();
      await expect.poll(async () => (await told(page)).length).toBeGreaterThan(0);
      await settled(page);
      await expect(list(page)).toBeHidden();
      await expect(control(page)).toHaveAttribute("aria-expanded", "false");
    });

    test("opens and closes when the page says so, and does not ask the page", async ({ page, visit }) => {
      await visit(`held/${kind}Closed`);
      await control(page).focus();
      await listen(page, false);
      for (const open of [true, false]) {
        await page.locator("select").evaluate((store: HTMLElement, value) => (store.dataset.open = `${value}`), open);
        await expect(list(page)).toBeVisible({ visible: open });
        await settled(page);
      }
      expect(await told(page)).toEqual([]);
    });

    test("a refused close by a press outside is not made", async ({ page, visit }) => {
      await visit(`held/${kind}Free`);
      await expect(list(page)).toBeVisible();
      await settled(page);
      await listen(page, true);
      await page.mouse.click(900, 600);
      await expect.poll(() => told(page)).toEqual([false]);
      await settled(page);
      await expect(list(page)).toBeVisible();
    });
  });
