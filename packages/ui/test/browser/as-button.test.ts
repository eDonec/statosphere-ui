import type { Locator } from "@playwright/test";
import { expect, test } from "./support.ts";

const press = async (button: Locator): Promise<void> => {
  const box = (await button.boundingBox())!;
  await button.page().mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

test.describe("a Button that is no <button>", () => {
  for (const [name, tabindex] of [["Disabled", "-1"], ["FocusableWhenDisabled", "0"]] as const)
    test(`${name}: says that it is disabled and refuses every press`, async ({ page, visit, calls, browserName }) => {
      await visit(`as-button/${name}`);
      const button = page.getByRole("button", { name: "Save" });
      await expect(button).not.toHaveAttribute("disabled");
      await expect(button).toHaveAttribute("data-disabled");
      await expect(button).toHaveAttribute("aria-disabled", "true");
      await expect(button).toHaveAttribute("tabindex", tabindex);
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      if (name === "Disabled") await expect(button).not.toBeFocused();
      else await expect(button).toBeFocused();
      await press(button);
      await page.keyboard.press("Space");
      await page.keyboard.press("Enter");
      expect(await calls("event")).toEqual([]);
    });

  test("is pressed with the pointer, Enter and Space, once each, also when the page cancels the keyup", async ({ page, visit, calls }) => {
    await visit("as-button/Span");
    const button = page.getByRole("button", { name: "Save" });
    await expect(button).not.toHaveAttribute("type");
    await button.click();
    await button.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    expect(await calls("event")).toEqual([["click"], ["keydown Enter"], ["click"], ["keydown  "], ["click"]]);
  });

  test("goes where its link leads with Enter, and not with Space", async ({ page, visit, calls }) => {
    await visit("as-button/Link");
    const button = page.getByRole("button", { name: "Save" });
    await button.focus();
    await page.keyboard.press("Space");
    await expect.poll(() => calls("event")).toEqual([["click"]]);
    expect(new URL(page.url()).hash).toBe("");
    await page.keyboard.press("Enter");
    await expect.poll(() => new URL(page.url()).hash).toBe("#there");
    expect(await calls("event")).toEqual([["click"], ["click"]]);
  });
});

test.describe("a trigger that is no <button>", () => {
  test("opens and closes a popover with the pointer and each key", async ({ page, visit }) => {
    await visit("as-button/Parts");
    const trigger = page.getByRole("button", { name: "Popover" });
    const popup = page.getByRole("dialog", { name: "Popover title" });
    for (const act of [() => press(trigger), () => trigger.press("Enter"), () => trigger.press("Space")]) {
      await act();
      await expect(popup).toBeVisible();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await act();
      await expect(popup).toBeHidden();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
  });

  test("a disabled one opens no popover and is no stop of the Tab key", async ({ page, visit, browserName }) => {
    await visit("as-button/PopoverDisabled");
    const trigger = page.getByRole("button", { name: "Popover" });
    await expect(trigger).not.toHaveAttribute("disabled");
    await expect(trigger).toHaveAttribute("data-disabled");
    await expect(trigger).toHaveAttribute("aria-disabled", "true");
    await press(trigger);
    await expect(page.getByText("Content", { exact: true })).toBeHidden();
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(trigger).not.toBeFocused();
  });

  test("closes a popover with Enter and Space once Shift and Tab have brought the focus back to it", async ({ page, visit, browserName }) => {
    await visit("as-button/Parts");
    const trigger = page.getByRole("button", { name: "Popover" });
    const popup = page.getByRole("dialog", { name: "Popover title" });
    await trigger.focus();
    for (const key of ["Enter", "Space"]) {
      await page.keyboard.press(key);
      await expect(popup).toBeVisible();
      await expect(popup).toBeFocused();
      await page.keyboard.press(browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab");
      await expect(trigger).toBeFocused();
      await page.keyboard.press(key);
      await expect(popup).toBeHidden();
    }
  });

  test("opens a dialog, and its close part closes it", async ({ page, visit }) => {
    await visit("as-button/Parts");
    const trigger = page.getByRole("button", { name: "Dialog" });
    const popup = page.getByRole("dialog", { name: "Dialog title" });
    for (const act of [(button: Locator) => press(button), (button: Locator) => button.press("Enter"), (button: Locator) => button.press("Space")]) {
      await act(trigger);
      await expect(popup).toBeVisible();
      await act(page.getByRole("button", { name: "Leave" }));
      await expect(popup).toBeHidden();
      await expect(trigger).toBeFocused();
    }
  });

  test("opens and closes a collapsible in an element of the page", async ({ page, visit }) => {
    await visit("as-button/Parts");
    const trigger = page.getByRole("button", { name: "Collapsible" });
    await expect(page.locator("section[data-slot=collapsible]")).toHaveCount(1);
    for (const act of [() => press(trigger), () => trigger.press("Enter"), () => trigger.press("Space")]) {
      await act();
      await expect(page.getByText("Panel")).toBeVisible();
      await act();
      await expect(page.getByText("Panel")).toBeHidden();
    }
  });
});

test("a tooltip and a popover on one button each stand at it", async ({ page, visit }) => {
  await visit("as-button/Shared");
  const button = page.getByRole("button", { name: "Both" });
  await expect(page.getByRole("button")).toHaveCount(1);
  const middle = (target: Locator) => target.evaluate((element) => element.getBoundingClientRect().left + element.getBoundingClientRect().width / 2);
  await button.hover();
  await expect(page.getByTestId("tip")).toBeVisible();
  await expect.poll(async () => Math.abs((await middle(page.getByTestId("tip"))) - (await middle(button)))).toBeLessThan(2);
  await button.click();
  await expect(page.getByTestId("content")).toBeVisible();
  await expect.poll(async () => Math.abs((await middle(page.getByTestId("content"))) - (await middle(button)))).toBeLessThan(2);
});

test.describe("a trigger of a list or a menu that is no <button>", () => {
  for (const [name, popup] of [["Menu", "[role=menu]"], ["Select", "[data-slot=select-content]"], ["Combobox", "[data-slot=combobox-content]"], ["Navigation", "[data-slot=navigation-menu-content]"]] as const) {
    test(`${name}: opens with the pointer and each key`, async ({ page, visit }) => {
      for (const act of ["pointer", "Enter", "Space"]) {
        await visit("as-button/Popups");
        const trigger = page.locator(`[data-slot$=-trigger][aria-label=${name}], [data-slot$=-trigger]:text-is("${name}")`).first();
        await expect(trigger).toHaveJSProperty("tagName", "DIV");
        await expect(trigger).toHaveAttribute("tabindex", "0");
        if (act === "pointer") await press(trigger);
        else await trigger.press(act);
        await expect(page.locator(popup)).toBeVisible();
        await page.waitForTimeout(100);
        await expect(page.locator(popup)).toBeVisible();
      }
    });

    test(`${name}: stays closed when it is disabled`, async ({ page, visit }) => {
      await visit("as-button/PopupsDisabled");
      const trigger = page.locator(`[data-slot$=-trigger][aria-label=${name}], [data-slot$=-trigger]:text-is("${name}")`).first();
      await expect(trigger).toHaveAttribute("aria-disabled", "true");
      await press(trigger);
      for (const key of ["Enter", "Space", "ArrowDown"]) await trigger.press(key);
      await page.waitForTimeout(100);
      await expect(page.locator(popup)).toBeHidden();
    });
  }

  test("a tab that is a link is chosen", async ({ page, visit }) => {
    await visit("as-button/LinkTabs");
    const tab = (name: string) => page.getByRole("tab", { name });
    await expect(tab("Overview")).toHaveJSProperty("tagName", "A");
    await expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
    await tab("Details").click();
    await expect(tab("Overview")).toHaveAttribute("aria-selected", "false");
    await expect(tab("Details")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Second")).toBeVisible();
    await tab("Overview").press("Space");
    await expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
  });
});

test("a page that prevents the click of a trigger keeps its menu closed for Enter", async ({ page, visit }) => {
  await visit("as-button/Prevented");
  await page.getByRole("button", { name: "Menu" }).press("Enter");
  await page.waitForTimeout(100);
  await expect(page.getByRole("menu")).toHaveCount(0);
});

test("a page that prevents the pointerdown of a trigger keeps its menu closed for the mouse", async ({ page, visit }) => {
  await visit("as-button/Prevented");
  await page.getByRole("button", { name: "Pressed" }).click();
  await page.waitForTimeout(100);
  await expect(page.getByRole("menu")).toHaveCount(0);
});
