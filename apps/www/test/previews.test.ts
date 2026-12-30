import { expect, test } from "@playwright/test";

test("the calendar with days of its own writes a price under each day of the month, and takes a range", async ({ page }) => {
  await page.goto("/preview/calendar-example/");
  const calendar = page.locator("[data-slot=calendar]", { hasText: "$120" });
  await expect(calendar).toHaveCount(1);
  const day = (name: RegExp) => calendar.getByRole("button", { name });
  await expect(calendar.getByRole("button", { name: /December \d+/ }).filter({ hasText: /\$1[02]0/ })).toHaveCount(31);
  for (const [name, prices] of [["Saturday", "$120"], ["Sunday", "$120"], ["Wednesday", "$100"]] as const) await expect(day(new RegExp(`${name}, December`)).first()).toContainText(prices);
  await day(/December 20/).click();
  await expect(calendar.locator("[aria-selected=true]")).toHaveCount(13);
  await calendar.getByRole("button", { name: /previous month/i }).click();
  await expect(calendar.getByRole("button", { name: /November \d+/ }).filter({ hasText: /\$1[02]0/ })).toHaveCount(30);
});

test("Confirm in the dialog with a combobox says so and closes it", async ({ page }) => {
  await page.goto("/preview/combobox-example/");
  await page.getByRole("button", { name: "Open Dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Select Framework" });
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Framework selected.")).toHaveCount(0);
  await page.getByRole("button", { name: "Open Dialog" }).click();
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Framework selected.")).toBeVisible();
});

test("the chat settings have a select in place of the tabs on a small screen, and both show one choice", async ({ page }) => {
  await page.setViewportSize({ width: 500, height: 800 });
  await page.goto("/preview/dialog-example/");
  await page.getByRole("button", { name: "Chat Settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Chat Settings" });
  const select = dialog.locator("[data-slot=native-select]").first();
  await expect(dialog.getByRole("tablist")).toBeHidden();
  await select.selectOption("security");
  await expect(dialog.getByRole("tabpanel")).toHaveCount(1);
  await expect(dialog.getByRole("tabpanel")).toContainText("Multi-factor authentication");
  await page.setViewportSize({ width: 1000, height: 800 });
  await expect(select).toBeHidden();
  await expect(dialog.getByRole("tab", { name: "Security" })).toHaveAttribute("aria-selected", "true");
  await dialog.getByRole("tab", { name: "General" }).click();
  await expect(select).toHaveValue("general");
});

test("the dropdowns of the floating sidebar hold links", async ({ page }) => {
  await page.goto("/preview/sidebar-floating-example/");
  await expect(page.locator("a[data-slot=dropdown-menu-item][role=menuitem]").first()).toHaveAttribute("href", "#");
});
