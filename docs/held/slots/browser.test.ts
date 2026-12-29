import { expect, test } from "./support.ts";

test.describe("a part that hands its attributes on", () => {
  test("a tooltip that becomes disabled closes", async ({ page, visit }) => {
    await visit("slots/TooltipDisabled");
    await expect(page.getByTestId("content")).toBeVisible();
    await page.getByRole("button", { name: "Disable" }).click();
    await expect(page.getByTestId("content")).toBeHidden();
  });

  test("a combobox follows `disabled` of the page", async ({ page, visit }) => {
    await visit("slots/ComboboxDisabled");
    const control = page.getByRole("combobox");
    await expect(control).toBeDisabled();
    await page.getByRole("button", { name: "Toggle" }).click();
    await expect(control).toBeEnabled();
    await control.click();
    await expect(page.getByRole("listbox")).toBeVisible();
  });
});
