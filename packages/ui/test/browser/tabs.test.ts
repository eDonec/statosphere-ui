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
        expect(await calls("change")).toEqual([]);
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
});
