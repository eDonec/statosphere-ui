import { expect, test } from "./support.ts";

test.describe("Dialog", () => {
  test("opens from its trigger, focuses inside and is named by its title and description", async ({ page, visit }) => {
    await visit("dialog/Basic");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Open" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName("Title");
    await expect(dialog).toHaveAccessibleDescription("Description");
    await expect(page.getByLabel("Name")).toBeFocused();
  });

  test("closes with Escape and returns focus to the trigger", async ({ page, visit }) => {
    await visit("dialog/Basic");
    await page.getByRole("button", { name: "Open" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open" })).toBeFocused();
  });

  test("closes from the close button and from a DialogClose", async ({ page, visit }) => {
    await visit("dialog/Basic");
    for (const name of ["Close", "Cancel"]) {
      await page.getByRole("button", { name: "Open" }).click();
      await page.getByRole("button", { name }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  });

  test("closes on a press outside and not on a press inside", async ({ page, visit }) => {
    await visit("dialog/Basic");
    await page.getByRole("button", { name: "Open" }).click();
    await page.getByText("Description").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("a non-modal dialog leaves the page usable", async ({ page, visit, browserName }) => {
    await visit("dialog/NonModal");
    await page.getByRole("button", { name: "Open" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Open" }).click();
    await page.getByRole("button", { name: "After" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    if (browserName !== "webkit") await expect(page.getByRole("button", { name: "After" })).toBeFocused();
  });

  test("the page does not scroll while a modal dialog is open", async ({ page, visit }) => {
    await visit("dialog/Tall");
    await page.getByRole("button", { name: "Open" }).click();
    for (const [x, y] of [[10, 10], [640, 360]] as const) {
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(200);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(200);
    }
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.keyboard.press("Escape");
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });
});
