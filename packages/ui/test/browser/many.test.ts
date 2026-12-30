import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

interface Searches {
  searched: number;
}

const watch = (page: Page): Promise<void> =>
  page.addInitScript(() => {
    const seen: Searches = { searched: 0 };
    Object.assign(globalThis, seen);
    const sizes = [Document.prototype.getElementsByTagName, Element.prototype.getElementsByTagName] as const;
    const note = (root: Document | Element): void => {
      (globalThis as unknown as Searches).searched += (root === document ? sizes[0] : sizes[1]).call(root, "*").length;
    };
    for (const kind of [Document.prototype, Element.prototype])
      for (const name of ["querySelector", "querySelectorAll"] as const) {
        const search = kind[name] as (this: Document | Element, selector: string) => unknown;
        Object.assign(kind, {
          [name](this: Document | Element, selector: string) {
            note(this);
            return search.call(this, selector);
          },
        });
      }
    for (const { prototype } of [HTMLInputElement, HTMLButtonElement, HTMLSelectElement, HTMLTextAreaElement]) {
      const { get } = Object.getOwnPropertyDescriptor(prototype, "labels")!;
      Object.defineProperty(prototype, "labels", {
        get() {
          note(document);
          return get!.call(this);
        },
      });
    }
  });

const searched = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const seen = globalThis as unknown as Searches;
    const { searched } = seen;
    seen.searched = 0;
    return searched;
  });

const kinds = {
  Accordions: "summary",
  Checkboxes: "input",
  Collapsibles: "button",
  Comboboxes: "input",
  ContextMenus: "[data-slot=context-menu-trigger]",
  Dialogs: "button",
  Drawers: "button",
  Fields: "input",
  HoverCards: "a",
  Menus: "button",
  Popovers: "button",
  Radios: "input",
  Selects: "button",
  Sheets: "button",
  Submenus: "button",
  Switches: "input",
  Tabbed: "button",
  Tooltips: "button",
};

test.describe("twice as many in a page search at most two and a half times as many elements", () => {
  for (const [kind, part] of Object.entries(kinds))
    test(kind, async ({ page, visit }) => {
      const measure = async (size: "Fifty" | "Hundred"): Promise<Record<string, number>> => {
        await visit(`many/${kind}`);
        await searched(page);
        await page.getByRole("button", { name: size }).click();
        await expect(page.getByRole("list").last().locator(":scope > li")).toHaveCount(size === "Fifty" ? 50 : 100);
        await expect(page.locator("[data-c]:not([data-enhanced])")).toHaveCount(0);
        await settled(page);
        const attach = await searched(page);
        await page.mouse.click(5, 5);
        await settled(page);
        const beside = await searched(page);
        const first = page.locator("li").first().locator(part).first();
        await first.hover();
        await first.click({ button: kind === "ContextMenus" ? "right" : "left" });
        if (kind === "HoverCards") await expect(page.locator("[data-slot=hover-card-content]:popover-open")).toHaveCount(1);
        await settled(page);
        const press = await searched(page);
        await page.keyboard.press("Escape");
        await settled(page);
        return { attach, beside, press, close: await searched(page) };
      };
      await watch(page);
      const few = await measure("Fifty");
      const many = await measure("Hundred");
      for (const [step, count] of Object.entries(many)) expect(count, `${step}, ${few[step]} elements searched with 50`).toBeLessThanOrEqual(Math.max(few[step]!, 100) * 2.5);
    });
});

test("parts that one press shows in several places find each its own trigger", async ({ page, visit }) => {
  await visit("many/ShownTogether");
  const turn = page.getByRole("button", { name: "Turn" });
  for (let round = 0; round < 3; round++) {
    await turn.click();
    await expect(page.getByTestId("four")).toBeVisible();
    await expect(page.locator("[data-c]:not([data-enhanced])")).toHaveCount(0);
    for (const name of ["One", "Two", "Three"]) {
      const control = page.getByRole("combobox", { name, exact: true });
      await control.click();
      await expect(control).toHaveAttribute("aria-expanded", "true");
      await expect(page.getByRole("option", { name: "Banana" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(control).toHaveAttribute("aria-expanded", "false");
    }
    await page.getByRole("button", { name: "Four" }).hover();
    await expect(page.locator("[data-slot=tooltip-content]")).toBeVisible();
    await turn.click();
    await expect(page.getByTestId("four")).toHaveCount(0);
  }
});

test("no rule restyles every element of a kind when a neighbour comes or goes", async ({ page, visit }) => {
  await visit("many/Menus");
  const { read, wide } = await page.evaluate(() => {
    const wide: string[] = [];
    let read = 0;
    const walk = (rules: CSSRuleList): void => {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule) {
          read++;
          let bare = rule.selectorText.replace(/\\./g, "").replace(/"[^"]*"/g, "");
          while (/\([^()]*\)/.test(bare)) bare = bare.replace(/\([^()]*\)/g, "");
          if (/:(first|last|only|nth)[\w-]*[^\s>~+,]*\s+[a-z][\w-]*(?=$|[\s,:>~+])/.test(bare)) wide.push(rule.selectorText);
        }
        if ("cssRules" in rule) walk(rule.cssRules as CSSRuleList);
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules);
    return { read, wide };
  });
  expect(read).toBeGreaterThan(1000);
  expect(wide).toEqual([]);
});
