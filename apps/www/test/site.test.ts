import { expect, type Page, test } from "@playwright/test";

const classes = (page: Page) => page.locator("html").getAttribute("class");

test("the mode is switched by the button and by the key, and is kept", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  expect(await classes(page)).toMatch(/dark/);
  await page.keyboard.press("d");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("the key does nothing while the visitor types", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const field = page.getByPlaceholder("e.g. New Car, Home Downpayment");
  await field.press("d");
  await expect(field).toHaveValue("d");
  expect(await classes(page)).not.toMatch(/dark/);
});

test("the mode follows the system and another tab", async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: "dark" });
  await other.goto("/colors/");
  await other.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("the layout switches its width on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 2000, height: 1000 });
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle layout" }).click();
  await expect(page.locator("html")).toHaveClass(/layout-fixed/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/layout-fixed/);
});

test("the mobile menu opens and closes without script", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#menu")).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#menu")).toBeHidden();
  await page.close();
});

test("a swatch copies its colour in the chosen format, and both are kept", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/colors/");
  const values = { className: "red-500", hex: "#ef4444", rgb: "239 68 68", hsl: "0 84.2% 60.2%", oklch: "oklch(0.64 0.21 25)", var: "--color-red-500" };
  for (const [format, value] of Object.entries(values)) {
    await page.locator("#red").getByRole("combobox", { name: "Format" }).click();
    await page.getByRole("option", { name: new RegExp(`^${format} `) }).click();
    await page.getByRole("button", { name: "Copy red-500" }).click();
    await expect(page.getByRole("status")).toHaveText(`Copied ${value} to clipboard.`);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(value);
  }
  await page.reload();
  await expect(page.locator("#neutral").getByRole("combobox", { name: "Format" })).toHaveText(/var/);
  await page.locator("#neutral").getByRole("combobox", { name: "Format" }).click();
  await expect(page.getByRole("option", { name: /^var / })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("[data-color=red-500]")).toHaveAttribute("data-last-copied", "true");
});

test("the palette of the examples follows the visitor to the next example", async ({ page }) => {
  await page.goto("/examples/authentication/");
  await page.getByRole("combobox", { name: "Theme" }).click();
  await page.getByRole("option", { name: "Blue" }).click();
  await expect(page.locator("html")).toHaveClass(/theme-blue/);
  await page.goto("/examples/rtl/");
  await expect(page.locator("html")).toHaveClass(/theme-blue/);
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText("Blue");
  await page.getByRole("combobox", { name: "Theme" }).click();
  await expect(page.getByRole("option", { name: "Blue" })).toHaveAttribute("aria-selected", "true");
});

test("the authentication form waits and comes back", async ({ page }) => {
  await page.goto("/examples/authentication/");
  await page.getByLabel("Email").fill("a@b.co");
  await page.getByRole("button", { name: "Sign In with Email" }).click();
  await expect(page.getByLabel("Email")).toBeDisabled();
  await expect(page.getByLabel("Email")).toBeEnabled({ timeout: 5_000 });
});

test("the RTL example shows one language at a time", async ({ page }) => {
  await page.goto("/examples/rtl/");
  await expect(page.locator("[data-lang=ar]").first()).toBeVisible();
  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: /Hebrew/ }).click();
  await expect(page.locator("[data-lang=he]").first()).toBeVisible();
  await expect(page.locator("[data-lang=ar]").first()).toBeHidden();
});

test("the code of the chosen theme opens and is copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/examples/dashboard/");
  await page.getByRole("combobox", { name: "Theme" }).click();
  await page.getByRole("option", { name: "Rose" }).click();
  await page.getByRole("button", { name: "Copy Code" }).click();
  const dialog = page.getByRole("dialog", { name: "rose" });
  await expect(dialog).toContainText("--primary: oklch(");
  await dialog.getByRole("tab", { name: "Tailwind v3" }).click();
  await expect(dialog).toContainText("@layer base {");
  await dialog.getByRole("tab", { name: "HSL" }).click();
  await dialog.getByRole("button", { name: "Copy" }).filter({ visible: true }).click();
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r\n", "\n");
  expect(copied).toMatch(/^:root \{\n {2}--radius: 0\.65rem;\n {2}--background: hsl\(0 0% 100%\);/);
  expect(copied).toContain("\n.dark {\n");
});

test("the dashboard hides a column, turns a tab and opens a section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/examples/dashboard/");
  await page.getByRole("button", { name: "Customize Columns" }).click();
  await page.getByRole("menuitemcheckbox", { name: "limit" }).click();
  await expect(page.getByRole("columnheader", { name: "Limit" })).toBeHidden();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Cover page" }).click();
  const section = page.getByRole("dialog", { name: "Cover page" });
  await expect(section.getByLabel("Target")).toHaveValue("18");
  await section.getByRole("button", { name: "Done" }).click();
  await expect(section).toBeHidden();
  await page.getByRole("tab", { name: "Key Personnel" }).click();
  await expect(page.getByRole("table")).toBeHidden();
});

for (const path of ["/", "/colors/", "/examples/authentication/", "/examples/dashboard/", "/examples/rtl/", "/404.html"]) {
  for (const width of [360, 768, 1440]) {
    test(`${path} at ${width} has no error and fits the window`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", ({ message }) => errors.push(message));
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      await page.route(/github/, (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      expect(errors).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
}
