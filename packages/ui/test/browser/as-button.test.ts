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
