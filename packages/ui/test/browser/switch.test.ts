import { checks } from "./check-suite.ts";
import { expect, test } from "./support.ts";

checks("Switch", "switch", "switch");

test.describe("Switch", () => {
  test("interactions > can be activated with Enter key", async ({ page, visit }) => {
    await visit("switch/Plain");
    const box = page.getByRole("switch");
    await page.keyboard.press("Tab");
    await expect(box).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(box).toBeChecked();
    await page.keyboard.press("Enter");
    await expect(box).not.toBeChecked();
  });

  test("Enter switches and does not submit the form", async ({ page, visit, calls }) => {
    await visit("switch/InForm");
    await page.getByRole("switch").press("Enter");
    await expect(page.getByRole("switch")).toBeChecked();
    expect(await calls("submit")).toEqual([]);
  });
});
