import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const popup = (page: Page) => page.getByTestId("content");
const trigger = (page: Page, name = "Open") => page.locator("[data-slot$=-trigger]", { hasText: name });

const press = async (page: Page): Promise<void> => {
  await trigger(page).click();
};
const hover = async (page: Page): Promise<void> => {
  await trigger(page).hover();
};
const escape = (page: Page): Promise<void> => page.keyboard.press("Escape");
const away = async (page: Page): Promise<void> => {
  await page.mouse.move(900, 600, { steps: 4 });
};

const kinds = [
  { kind: "Alert", name: "Alert Dialog", open: press, close: escape, modal: true },
  { kind: "Plain", name: "Dialog", open: press, close: escape, modal: true },
  { kind: "Side", name: "Sheet", open: press, close: escape, modal: true },
  { kind: "Drawn", name: "Drawer", open: press, close: escape, modal: true },
  { kind: "Pop", name: "Popover", open: press, close: escape, modal: false },
  { kind: "Tip", name: "Tooltip", open: hover, close: away, modal: false },
  { kind: "Card", name: "Hover Card", open: hover, close: away, modal: false },
];

for (const { kind, name, open, close, modal } of kinds) {
  test.describe(`${name} open state`, () => {
    const states = async (calls: (name: string) => Promise<unknown[][]>) => (await calls("open")).map(([call]) => (call as { open: boolean }).open);

    test("follows `open` and reports what the reader asks for", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Controlled`);
      await expect(popup(page)).toBeHidden();
      expect(await states(calls)).toEqual([]);
      await open(page);
      await expect(popup(page)).toBeVisible();
      expect(await states(calls)).toEqual([true]);
      await settled(page);
      await close(page);
      await expect(popup(page)).toBeHidden();
      expect(await states(calls)).toEqual([true, false]);
    });

    test("does not report what the page changes itself", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Controlled`);
      await page.getByRole("button", { name: "Outside" }).click();
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => calls("done")).toEqual([[true]]);
      expect(await states(calls)).toEqual([]);
    });

    test("stays open while `open` is true", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Stays`);
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await page.keyboard.press("Escape");
      await expect.poll(() => states(calls)).toEqual([false]);
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });

    test("stays closed while `open` is false, with `defaultOpen` too", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Shut`);
      await expect(popup(page)).toBeHidden();
      await open(page);
      await expect.poll(() => states(calls)).toEqual([true]);
      await settled(page);
      await expect(popup(page)).toBeHidden();
      await expect(trigger(page)).not.toHaveAttribute("data-popup-open");
    });

    test("without `open` it reports each change once and its end", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Changes`);
      expect(await calls("done")).toEqual([]);
      await open(page);
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => calls("done")).toEqual([[true]]);
      await close(page);
      await expect.poll(() => calls("done")).toEqual([[true], [false]]);
      expect(await states(calls)).toEqual([true, false]);
    });

    test("the end is reported after the animation", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Changes`);
      await page.addStyleTag({ content: "@keyframes slow { from { opacity: 0.2 } } [data-testid=content] { animation: slow 700ms !important; transition: none !important }" });
      await open(page);
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.getAnimations().some((one) => (one as CSSAnimation).animationName === "slow"))).toBe(true);
      expect(await calls("done")).toEqual([]);
      await expect.poll(() => calls("done")).toEqual([[true]]);
    });

    test("`defaultOpen` opens it once and says nothing", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Begins`);
      await expect(popup(page)).toBeVisible();
      expect(await states(calls)).toEqual([]);
      await settled(page);
      await page.keyboard.press("Escape");
      await expect(popup(page)).toBeHidden();
      expect(await states(calls)).toEqual([false]);
    });

    test("preventDefault() keeps it closed", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}RefusesOpen`);
      await open(page);
      await expect.poll(() => states(calls)).toEqual([true]);
      await settled(page);
      await expect(popup(page)).toBeHidden();
      await expect(trigger(page)).not.toHaveAttribute("data-popup-open");
    });

    test("preventDefault() keeps it open", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}RefusesClose`);
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await page.keyboard.press("Escape");
      await expect.poll(() => states(calls)).toEqual([false]);
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });

    if (!modal) return;

    test("a button that closes it asks first", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Stays`);
      await expect(popup(page)).toBeVisible();
      await popup(page).locator("[data-slot$=-close],[data-slot$=-cancel]", { hasText: /Shut|Close/ }).last().click();
      await expect.poll(() => states(calls)).toEqual([false]);
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });
  });
}

test.describe("Popover open state by hand", () => {
  test("a press beside it is refused", async ({ page, visit, calls }) => {
    await visit("opening/PopStays");
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await page.mouse.click(900, 600);
    await expect.poll(async () => (await calls("open")).length).toBe(1);
    await settled(page);
    await expect(popup(page)).toBeVisible();
  });
});

for (const [kind, name] of [["Tip", "Tooltip"], ["Card", "Hover Card"]] as const) {
  test(`${name} opened by the page is at its trigger and stays when the pointer goes over it and away`, async ({ page, visit }) => {
    await visit(`opening/${kind}Controlled`);
    await page.getByRole("button", { name: "Outside" }).click();
    await expect(popup(page)).toBeVisible();
    await expect(trigger(page)).toHaveAttribute("data-popup-open");
    await settled(page);
    await popup(page).hover();
    await away(page);
    await settled(page);
    await expect(popup(page)).toBeVisible();
  });
}
