import { expect, test } from "./support.ts";

test.describe("Button", () => {
  test("is a native disabled button that takes no focus and hears nothing", async ({ page, visit, calls }) => {
    await visit("button/Disabled");
    const button = page.getByRole("button", { name: "Save" });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("disabled");
    await expect(button).not.toHaveAttribute("aria-disabled");
    await page.keyboard.press("Tab");
    await expect(button).not.toBeFocused();
    const box = (await button.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    expect(await calls("event")).toEqual([]);
  });

  test("focusableWhenDisabled takes the focus and refuses every press", async ({ page, visit, calls }) => {
    await visit("button/FocusableWhenDisabled");
    const button = page.getByRole("button", { name: "Save" });
    await expect(button).not.toHaveAttribute("disabled");
    await expect(button).toHaveAttribute("data-disabled");
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAttribute("tabindex", "0");
    await button.focus();
    await expect(button).toBeFocused();
    const box = (await button.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    expect(await calls("event")).toEqual([]);
  });

  test("focusableWhenDisabled is a stop of the Tab key, and lets it go on", async ({ page, visit, browserName }) => {
    await visit("button/FocusableWhenDisabled");
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    await page.keyboard.press(tab);
    await expect(page.getByRole("button", { name: "Save" })).toBeFocused();
    await page.keyboard.press(tab);
    await expect(page.getByRole("button", { name: "Allow" })).toBeFocused();
  });

  test("focusableWhenDisabled hears the pointer move, and no press", async ({ page, visit, calls }) => {
    await visit("button/FocusableWhenDisabled");
    const button = page.getByRole("button", { name: "Save" });
    await expect(button).not.toHaveAttribute("disabled");
    await expect(button).toHaveAttribute("data-disabled");
    await expect(button).toHaveAttribute("aria-disabled", "true");
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(async () => (await calls("move")).length).toBeGreaterThan(0);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    expect(await calls("event")).toEqual([]);
  });

  test("focusableWhenDisabled is pressed again once it is not disabled", async ({ page, visit, calls }) => {
    await visit("button/FocusableWhenDisabled");
    const button = page.getByRole("button", { name: "Save" });
    await page.getByRole("button", { name: "Allow" }).click();
    await expect(button).not.toHaveAttribute("aria-disabled");
    await expect(button).not.toHaveAttribute("data-disabled");
    await button.click();
    expect(await calls("event")).toEqual([["pointerdown"], ["mousedown"], ["click"]]);
  });
});
