import { checks } from "./check-suite.ts";
import { expect, test } from "./support.ts";

checks("Switch", "switch", "switch");

test.describe("Switch", () => {
  test("Base UI component API > forwards attributes, `style` and `class`", async ({ page, visit }) => {
    await visit("switch/Forwards");
    for (const id of ["root"]) {
      const part = page.getByTestId(id);
      await expect(part).toHaveAttribute("lang", "fr");
      await expect(part).toHaveAttribute("data-foobar", "given");
      await expect(part).toHaveAttribute("style", /color:\s*green/);
      await expect(part).toHaveClass(/(^| )test-class( |$)/);
    }
  });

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
