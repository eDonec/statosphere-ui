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
});
