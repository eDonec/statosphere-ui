import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const tab = (page: Page, value: number): Locator => page.getByRole("tab", { name: `Tab ${value}` });
const panel = (page: Page, value: number): Locator => page.getByRole("tabpanel", { name: `Tab ${value}` });

async function shows(page: Page, value: number | null): Promise<void> {
  for (const other of [1, 2, 3]) {
    await expect(tab(page, other)).toHaveAttribute("aria-selected", `${other === value}`);
    await expect(panel(page, other)).toBeVisible({ visible: other === value });
  }
}

test.describe("Tabs", () => {
  test("tabs and panels point at each other", async ({ page, visit }) => {
    await visit("tabs/Basic");
    await expect(page.getByRole("tablist", { name: "Pages" })).toBeVisible();
    for (const value of [1, 2, 3]) {
      const own = page.locator("[role=tabpanel]").nth(value - 1);
      await expect(own).toHaveAttribute("aria-labelledby", (await tab(page, value).getAttribute("id"))!);
      await expect(tab(page, value)).toHaveAttribute("aria-controls", (await own.getAttribute("id"))!);
    }
    await expect(panel(page, 1)).toHaveAttribute("tabindex", "0");
    await expect(page.getByRole("tablist")).not.toHaveAttribute("aria-orientation");
  });

  test("vertical says so", async ({ page, visit }) => {
    await visit("tabs/Vertical");
    await expect(page.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
  });

  test("forwards props, class and style to every part", async ({ page, visit }) => {
    await visit("tabs/Parts");
    for (const part of ["root", "list", "tab", "panel"]) {
      await expect(page.getByTestId(part)).toHaveAttribute("lang", "fr");
      await expect(page.getByTestId(part)).toHaveClass(new RegExp(`\\bmy-${part}\\b`));
      await expect(page.getByTestId(part)).toHaveCSS("color", "rgb(1, 2, 3)");
    }
    await expect(page.getByRole("tablist", { name: "Named" })).toBeVisible();
  });

  test("renders without children", async ({ page, visit }) => {
    await visit("tabs/Empty");
    await expect(page.getByTestId("empty")).toBeEmpty();
    await expect(page.getByTestId("null")).toBeEmpty();
  });

  for (const [name, button] of [["InDialog", "Open dialog"], ["InPopover", "Open popover"]] as const) {
    test(`works ${name}`, async ({ page, visit }) => {
      await visit(`tabs/${name}`);
      await page.getByRole("button", { name: button }).click();
      await shows(page, 1);
      await tab(page, 2).click();
      await shows(page, 2);
    });
  }

  test.describe("the first selection", () => {
    for (const [name, value] of [
      ["Basic", 1],
      ["Implicit", 1],
      ["None", null],
      ["FirstDisabled", 2],
      ["TwoDisabled", 3],
      ["AllDisabled", null],
      ["DisabledDefault", 1],
    ] as const) {
      test(`${name} shows ${value}`, async ({ page, visit, calls }) => {
        await visit(`tabs/${name}`);
        await shows(page, value);
        expect(await calls("change")).toEqual(name === "AllDisabled" ? [[null]] : []);
      });
    }

    test("is in the page without script", async ({ browser, baseURL }) => {
      const page = await browser.newPage({ javaScriptEnabled: false });
      await page.goto(`${baseURL}/tabs/FirstDisabled/`);
      await shows(page, 2);
      await page.close();
    });
  });

  test.describe("the pointer", () => {
    test("a click selects and reports once", async ({ page, visit, calls }) => {
      await visit("tabs/Basic");
      await tab(page, 2).click();
      await shows(page, 2);
      await tab(page, 2).click();
      await tab(page, 3).click({ button: "right" });
      await shows(page, 2);
      expect(await calls("change")).toEqual([[2]]);
    });

    test("leaves an implicit selection", async ({ page, visit, calls }) => {
      await visit("tabs/Implicit");
      await tab(page, 1).click();
      expect(await calls("change")).toEqual([]);
      await tab(page, 3).click();
      await shows(page, 3);
      await tab(page, 1).click();
      await shows(page, 1);
      expect(await calls("change")).toEqual([[3], [1]]);
    });

    test("another button of the mouse does nothing", async ({ page, visit, calls }) => {
      await visit("tabs/Basic");
      for (const button of ["right", "middle"] as const) await tab(page, 2).click({ button });
      await shows(page, 1);
      expect(await calls("change")).toEqual([]);
    });

    test("a disabled tab is not selected", async ({ page, visit, calls }) => {
      await visit("tabs/MiddleDisabled");
      await tab(page, 2).click({ force: true });
      await tab(page, 2).dispatchEvent("click");
      await shows(page, 1);
      await expect(tab(page, 2)).toHaveAttribute("aria-disabled", "true");
      expect(await calls("change")).toEqual([]);
    });

    test("a prevented change is not made", async ({ page, visit }) => {
      await visit("tabs/Refuses");
      await page.getByRole("tab", { name: "B" }).click();
      await expect(page.getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "true");
      await expect(page.getByText("Panel a")).toBeVisible();
    });
  });

  for (const [plain, active, back, forward] of [
    ["Basic", "Focus", "ArrowLeft", "ArrowRight"],
    ["Rtl", "RtlFocus", "ArrowRight", "ArrowLeft"],
    ["Vertical", "VerticalFocus", "ArrowUp", "ArrowDown"],
  ] as const) {
    test.describe(`keys in ${plain}`, () => {
      for (const [key, from, to] of [
        [back, 1, 3],
        [back, 2, 1],
        [forward, 3, 1],
        [forward, 1, 2],
        ["Home", 3, 1],
        ["End", 1, 3],
      ] as const) {
        test(`${key} goes from ${from} to ${to}`, async ({ page, visit, calls }) => {
          await visit(`tabs/${plain}`);
          await tab(page, from).click();
          const before = await calls("change");
          await page.keyboard.press("Shift");
          await tab(page, from).focus();
          await page.keyboard.press(key);
          await expect(tab(page, to)).toBeFocused();
          await shows(page, from);
          expect(await calls("change")).toEqual(before);
          await page.keyboard.press("Enter");
          await shows(page, to);
        });

        test(`${key} goes from ${from} to ${to} and selects with activateOnFocus`, async ({ page, visit, calls }) => {
          await visit(`tabs/${active}`);
          await tab(page, from).focus();
          await shows(page, from);
          await page.keyboard.press(key);
          await expect(tab(page, to)).toBeFocused();
          await shows(page, to);
          expect((await calls("change")).at(-1)).toEqual([to]);
        });
      }
    });
  }

  for (const [name, key, from] of [
    ["MiddleDisabled", "ArrowRight", 1],
    ["MiddleDisabled", "ArrowLeft", 3],
    ["FocusDisabled", "ArrowRight", 1],
    ["FocusDisabled", "ArrowLeft", 3],
    ["RtlDisabled", "ArrowLeft", 1],
    ["RtlDisabled", "ArrowRight", 3],
    ["RtlFocusDisabled", "ArrowLeft", 1],
    ["RtlFocusDisabled", "ArrowRight", 3],
    ["VerticalDisabled", "ArrowDown", 1],
    ["VerticalDisabled", "ArrowUp", 3],
    ["VerticalFocusDisabled", "ArrowDown", 1],
    ["VerticalFocusDisabled", "ArrowUp", 3],
  ] as const) {
    test(`${key} reaches a disabled tab without selecting it in ${name}`, async ({ page, visit }) => {
      await visit(`tabs/${name}`);
      await tab(page, from).focus();
      const shown = name.includes("Focus") ? from : 1;
      await page.keyboard.press(key);
      await expect(tab(page, 2)).toBeFocused();
      await shows(page, shown);
      await page.keyboard.press("Enter");
      await shows(page, shown);
    });
  }

  for (const name of ["EndsDisabled", "FocusEndsDisabled"] as const) {
    for (const [key, to] of [["Home", 1], ["End", 3]] as const) {
      test(`${key} reaches a disabled tab without selecting it in ${name}`, async ({ page, visit, calls }) => {
        await visit(`tabs/${name}`);
        await tab(page, 2).focus();
        await page.keyboard.press(key);
        await expect(tab(page, to)).toBeFocused();
        await shows(page, 2);
        expect(await calls("change")).toEqual([]);
      });
    }
  }

  test("loopFocus={false} stops at the ends", async ({ page, visit }) => {
    await visit("tabs/NoLoop");
    await tab(page, 1).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(tab(page, 1)).toBeFocused();
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, 3)).toBeFocused();
  });

  for (const [name, arrow] of [["Basic", "ArrowRight"], ["Rtl", "ArrowLeft"], ["Vertical", "ArrowDown"]] as const) {
    for (const key of ["Shift", "Control", "Alt", "Meta"]) {
      test(`${key} with an arrow does not move in ${name}`, async ({ page, visit }) => {
        await visit(`tabs/${name}`);
        await tab(page, 1).focus();
        await tab(page, 1).dispatchEvent("keydown", { key: arrow, bubbles: true, [`${key === "Control" ? "ctrl" : key.toLowerCase()}Key`]: true });
        await expect(tab(page, 1)).toBeFocused();
      });
    }
  }

  test("one tab is in the order of Tab: the selected one, the focused one while inside", async ({ page, visit }) => {
    await visit("tabs/Basic");
    await tab(page, 2).click();
    await tab(page, 2).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, 3)).toHaveAttribute("tabindex", "0");
    await expect(tab(page, 2)).toHaveAttribute("tabindex", "-1");
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, 1)).toBeFocused();
    await page.getByRole("button", { name: "Before" }).focus();
    await expect(tab(page, 2)).toHaveAttribute("tabindex", "0");
    await expect(tab(page, 1)).toHaveAttribute("tabindex", "-1");
  });

  test("the first tab takes focus when none is selected", async ({ page, visit, browserName }) => {
    await visit("tabs/None");
    await page.getByRole("button", { name: "Before" }).focus();
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(tab(page, 1)).toBeFocused();
  });

  for (const [name, to, back] of [
    ["Basic", "right", "left"],
    ["Vertical", "down", "up"],
  ] as const) {
    test(`data-activation-direction follows the way in ${name}`, async ({ page, visit }) => {
      await visit(`tabs/${name}`);
      const root = page.locator("[data-slot=tabs]");
      await expect(root).toHaveAttribute("data-activation-direction", "none");
      await tab(page, 2).click();
      await expect(root).toHaveAttribute("data-activation-direction", to);
      await tab(page, 1).click();
      await expect(root).toHaveAttribute("data-activation-direction", back);
    });
  }

  const press = (page: Page, name: string): Promise<void> => page.getByRole("button", { name, exact: true }).click();
  const root = (page: Page): Locator => page.locator("[data-slot=tabs]");
  const way = "data-activation-direction";

  test.describe("a value of the page", () => {
    test("decides what is selected, without a report", async ({ page, visit, calls }) => {
      await visit("tabs/Follows");
      await shows(page, 1);
      await press(page, "Third");
      await shows(page, 3);
      await press(page, "None");
      await shows(page, null);
      await press(page, "First");
      await shows(page, 1);
      expect(await calls("change")).toEqual([]);
    });

    test("stays when the page does not take the change, and the way is still right later", async ({ page, visit, calls }) => {
      await visit("tabs/Follows");
      await tab(page, 2).click();
      expect(await calls("change")).toEqual([[2]]);
      await shows(page, 1);
      await expect(root(page)).toHaveAttribute(way, "none");
      await press(page, "Third");
      await expect(root(page)).toHaveAttribute(way, "right");
    });

    test("stays when the change is prevented", async ({ page, visit, calls }) => {
      await visit("tabs/Holds");
      await page.getByRole("tab", { name: "B" }).click();
      expect(await calls("change")).toEqual([["b"]]);
      await expect(page.getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "true");
      await expect(root(page)).toHaveAttribute(way, "none");
      await press(page, "Second");
      await expect(page.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
      await expect(root(page)).toHaveAttribute(way, "right");
    });

    test("follows what the page takes", async ({ page, visit, calls }) => {
      await visit("tabs/Takes");
      await page.getByRole("tab", { name: "B" }).click();
      await expect(page.getByRole("status")).toHaveText("b");
      await expect(page.getByRole("tabpanel")).toHaveText("Panel b");
      expect(await calls("change")).toEqual([["b"]]);
    });

    for (const [name, to, back] of [
      ["Follows", "right", "left"],
      ["FollowsVertical", "down", "up"],
    ] as const)
      test(`sets data-activation-direction in ${name}`, async ({ page, visit }) => {
        await visit(`tabs/${name}`);
        await press(page, "Third");
        await expect(root(page)).toHaveAttribute(way, to);
        await press(page, "First");
        await expect(root(page)).toHaveAttribute(way, back);
      });

    test("may select a tab that comes with it", async ({ page, visit }) => {
      await visit("tabs/Grows");
      await expect(root(page)).toHaveAttribute(way, "none");
      await press(page, "Add");
      await expect(page.getByRole("tab", { name: "a" })).toHaveAttribute("aria-selected", "true");
      await expect(root(page)).toHaveAttribute(way, "right");
    });

    test("may be a disabled tab, which does not come into the order of Tab", async ({ page, visit }) => {
      await visit("tabs/FollowsDisabled");
      await expect(tab(page, 2)).toHaveAttribute("tabindex", "0");
      await press(page, "First");
      await shows(page, 1);
      await expect(tab(page, 1)).toHaveAttribute("tabindex", "-1");
      await expect(tab(page, 2)).toHaveAttribute("tabindex", "0");
    });

    test("moves the tab in the order of Tab while the focus is elsewhere", async ({ page, visit }) => {
      await visit("tabs/Follows");
      await press(page, "Third");
      for (const [value, order] of [[1, "-1"], [2, "-1"], [3, "0"]] as const) await expect(tab(page, value)).toHaveAttribute("tabindex", order);
    });

    test("leaves the focus where it is, and the arrows go on from there", async ({ page, visit }) => {
      await visit("tabs/Follows");
      await press(page, "Third soon");
      await tab(page, 1).focus();
      await shows(page, 3);
      for (const [value, order] of [[1, "0"], [2, "-1"], [3, "-1"]] as const) await expect(tab(page, value)).toHaveAttribute("tabindex", order);
      await page.keyboard.press("ArrowRight");
      await expect(tab(page, 2)).toBeFocused();
      await shows(page, 3);
    });
  });

  test.describe("a selected tab that goes", () => {
    const first = (page: Page): Locator => page.getByRole("tab", { name: "Tab 0" });
    const second = (page: Page): Locator => page.getByRole("tab", { name: "Tab 1" });

    for (const name of ["Falls", "FallsImplicit"])
      test(`gives way to the next one when it is disabled in ${name}`, async ({ page, visit, calls }) => {
        await visit(`tabs/${name}`);
        await press(page, "Switch");
        await expect(second(page)).toHaveAttribute("aria-selected", "true");
        await expect(first(page)).toHaveAttribute("aria-selected", "false");
        await expect(page.getByRole("tabpanel")).toHaveText("Panel 1");
        await expect(root(page)).toHaveAttribute(way, "none");
        expect(await calls("change")).toEqual([[1]]);
      });

    test("leaves none when all are disabled, and none comes back by itself", async ({ page, visit, calls }) => {
      await visit("tabs/FallsAll");
      await press(page, "Switch");
      await expect(first(page)).toHaveAttribute("aria-selected", "false");
      await press(page, "Switch");
      await expect(first(page)).not.toHaveAttribute("aria-disabled");
      await expect(first(page)).toHaveAttribute("aria-selected", "false");
      expect(await calls("change")).toEqual([[null]]);
    });

    test("is kept while it is a disabled default, until it was enabled once", async ({ page, visit, calls }) => {
      await visit("tabs/FallsAgain");
      await expect(first(page)).toHaveAttribute("aria-selected", "true");
      await press(page, "Switch");
      await expect(first(page)).not.toHaveAttribute("aria-disabled");
      await expect(first(page)).toHaveAttribute("aria-selected", "true");
      expect(await calls("change")).toEqual([]);
      await press(page, "Switch");
      await expect(second(page)).toHaveAttribute("aria-selected", "true");
      expect(await calls("change")).toEqual([[1]]);
    });

    test("is kept as a disabled default when the page changes defaultValue later", async ({ page, visit, calls }) => {
      await visit("tabs/DefaultChanges");
      await shows(page, 1);
      await press(page, "Change");
      await expect(page.getByRole("status")).toHaveText("2");
      await shows(page, 1);
      expect(await calls("change")).toEqual([]);
    });

    test("is selected still when the page holds the value", async ({ page, visit, calls }) => {
      await visit("tabs/FallsNever");
      await press(page, "Switch");
      await expect(first(page)).toHaveAttribute("aria-disabled", "true");
      await expect(first(page)).toHaveAttribute("aria-selected", "true");
      expect(await calls("change")).toEqual([]);
    });

    test("no tab is selected when one is enabled later", async ({ page, visit, calls }) => {
      await visit("tabs/Late");
      await press(page, "Switch");
      await expect(first(page)).not.toHaveAttribute("aria-disabled");
      await expect(first(page)).toHaveAttribute("aria-selected", "false");
      await expect(second(page)).toHaveAttribute("aria-selected", "false");
      expect(await calls("change")).toEqual([[null]]);
    });

    test("the first tab of a list that was empty is selected", async ({ page, visit, calls }) => {
      await visit("tabs/Comes");
      await expect(page.getByRole("tab")).toHaveCount(0);
      expect(await calls("change")).toEqual([]);
      await press(page, "Add");
      await expect(page.getByRole("tab", { name: "a" })).toHaveAttribute("aria-selected", "true");
      await expect(page.getByRole("tab", { name: "b" })).toHaveAttribute("aria-selected", "false");
      expect(await calls("change")).toEqual([["a"]]);
    });

    test("gives way when it is removed", async ({ page, visit, calls }) => {
      await visit("tabs/Removed");
      await press(page, "Remove");
      await expect(page.getByRole("tab")).toHaveCount(1);
      await expect(second(page)).toHaveAttribute("aria-selected", "true");
      expect(await calls("change")).toEqual([[1]]);
    });

    test("reports null when it was the last one", async ({ page, visit, calls }) => {
      await visit("tabs/RemovedAll");
      await expect(page.locator("[role=tabpanel]")).toBeVisible();
      await press(page, "Remove");
      await expect(page.locator("[role=tabpanel]")).toBeHidden();
      expect(await calls("change")).toEqual([[null]]);
    });

    test("is not replaced when the page holds the value", async ({ page, visit, calls }) => {
      await visit("tabs/RemovedHeld");
      await press(page, "Remove");
      await expect(page.getByRole("tab")).toHaveCount(1);
      await expect(second(page)).toHaveAttribute("aria-selected", "false");
      expect(await calls("change")).toEqual([]);
    });

    test("a default that no tab has gives way to the first", async ({ page, visit, calls }) => {
      await visit("tabs/Missing");
      await shows(page, 1);
      expect(await calls("change")).toEqual([[1]]);
    });
  });
});

test.describe("panels that the page animates", () => {
  const each = (page: Page, value: number): Locator => page.getByTestId(`panel-${value}`);

  test("triggers enter animation via data-starting-style when mounting", async ({ page, visit, calls }) => {
    await visit("tabs/Entering");
    await expect(each(page, 2)).toBeHidden();
    expect(await calls("transition")).toEqual([]);
    await tab(page, 2).click();
    await expect.poll(() => calls("transition")).toEqual([[2]]);
    await expect(each(page, 2)).toBeVisible();
    await expect(each(page, 2)).not.toHaveAttribute("data-starting-style");
    await expect(each(page, 1)).toBeHidden();
  });

  test("applies data-ending-style before unmount", async ({ page, visit }) => {
    await visit("tabs/Leaving");
    await expect(each(page, 1)).toBeVisible();
    await tab(page, 2).click();
    await expect(each(page, 1)).toHaveAttribute("data-ending-style");
    await expect(each(page, 1)).toBeVisible();
    await expect(each(page, 1)).toHaveJSProperty("inert", true);
    await expect(each(page, 1)).toBeHidden();
    await expect(each(page, 1)).not.toHaveAttribute("data-ending-style");
    await expect(each(page, 1)).toHaveJSProperty("inert", false);
  });

  test("ends with the last tab that was picked, also when it is picked back at once", async ({ page, visit }) => {
    await visit("tabs/Fading");
    for (const value of [2, 1, 3, 1]) await tab(page, value).click();
    for (const value of [2, 3]) await expect(each(page, value)).toBeHidden();
    await expect(each(page, 1)).toBeVisible();
    await expect(each(page, 1)).toHaveCSS("opacity", "1");
    for (const value of [1, 2, 3]) {
      await expect(each(page, value)).toHaveJSProperty("inert", false);
      await expect(each(page, value)).not.toHaveAttribute("data-ending-style");
      await expect(each(page, value)).not.toHaveAttribute("data-starting-style");
    }
  });

  test("does not animate when the page opens, and panels without a style of their own change at once", async ({ page, visit }) => {
    await visit("tabs/Fading");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await visit("tabs/Basic");
    await page.evaluate(() => (document.querySelectorAll<HTMLElement>("[role=tab]")[1]!.click(), Promise.resolve()));
    expect(await page.locator("[role=tabpanel]").evaluateAll((all) => all.map((element) => (element as HTMLElement).hidden))).toEqual([true, false, true]);
  });
});

test.describe("Space on a tab", () => {
  for (const type of ["button", "submit", "reset"]) {
    test(`presses a ${type} once`, async ({ page, visit, calls }) => {
      await visit("tabs/Presses");
      await page.getByRole("tab", { name: type }).focus();
      await page.keyboard.press("Space");
      await expect(page.getByRole("tab", { name: type })).toHaveAttribute("aria-selected", "true");
      expect(await calls("click")).toEqual([[type]]);
      expect(await calls("submit")).toHaveLength(type === "submit" ? 1 : 0);
      expect(await calls("reset")).toHaveLength(type === "reset" ? 1 : 0);
    });
  }
});
