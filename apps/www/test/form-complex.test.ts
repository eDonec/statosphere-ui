import { expect, test } from "@playwright/test";

test("the complex form says what is missing, follows its fields and starts again", async ({ page }) => {
  await page.goto("/docs/forms/state/");
  const form = page.locator('[data-preview="form-state-complex"]').first();
  const period = form.getByRole("combobox");
  await form.getByRole("button", { name: "Save Preferences" }).click();
  await expect(period).toHaveAttribute("aria-invalid", "true");
  await period.click();
  await page.getByRole("option", { name: "Yearly" }).click();
  await expect(period).toContainText("Yearly");
  await expect(period).not.toHaveAttribute("aria-invalid", "true");
  await form.getByRole("button", { name: "Reset" }).click();
  await expect(period).toContainText("Select");
});
