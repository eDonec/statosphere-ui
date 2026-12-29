import { expect, type Page, test } from "@playwright/test";

test.use({ viewport: { width: 1400, height: 1000 }, timezoneId: "Europe/Paris" });

const preview = (page: Page, name: string) => page.locator(`[data-preview="${name}"]`).first();

test.describe("the payments of the data table", () => {
  test("are complete in the HTML", async ({ request }) => {
    const html = await (await request.get("/docs/components/data-table/")).text();
    for (const email of ["ken99@example.com", "Abe45@example.com", "Monserrat44@example.com", "Silas22@example.com", "carmella@example.com"]) expect(html).toContain(email);
  });

  test("sort, filter, hide a column and select", async ({ page }) => {
    await page.goto("/docs/components/data-table/");
    const table = preview(page, "data-table-demo");
    const emails = table.locator("tbody .lowercase:visible");
    await expect(emails).toHaveCount(5);
    const line = (row: number) => table.locator("tbody tr:visible").nth(row);
    await expect(line(3)).toHaveCSS("border-bottom-width", "1px");
    await expect(line(4)).toHaveCSS("border-bottom-width", "0px");

    await table.getByRole("button", { name: "Email" }).click();
    await expect(emails).toHaveText(["Abe45@example.com", "carmella@example.com", "ken99@example.com", "Monserrat44@example.com", "Silas22@example.com"]);
    await table.getByRole("button", { name: "Email" }).click();
    await expect(emails.first()).toHaveText("Silas22@example.com");

    await table.getByRole("checkbox", { name: "Select row" }).first().click();
    await expect(table.getByText("1 of 5 row(s) selected.")).toBeVisible();
    await expect(table.getByRole("checkbox", { name: "Select all" })).toBeChecked({ indeterminate: true });
    await table.getByRole("checkbox", { name: "Select all" }).click();
    await expect(table.getByText("5 of 5 row(s) selected.")).toBeVisible();

    await table.getByPlaceholder("Filter emails...").fill("ken");
    await expect(emails).toHaveText(["ken99@example.com"]);
    await expect(table.getByText("1 of 1 row(s) selected.")).toBeVisible();
    await table.getByPlaceholder("Filter emails...").fill("nobody");
    await expect(table.getByText("No results.")).toBeVisible();
    await expect(line(0)).toHaveCSS("border-bottom-width", "0px");
    await table.getByPlaceholder("Filter emails...").fill("");
    await expect(emails).toHaveCount(5);

    await table.getByRole("button", { name: "Columns" }).click();
    await page.getByRole("menuitemcheckbox", { name: "email" }).click();
    await expect(emails).toHaveCount(0);
  });

  test("have a menu for each row", async ({ page }) => {
    await page.goto("/docs/components/data-table/");
    await preview(page, "data-table-demo").getByRole("button", { name: "Open menu" }).nth(2).click();
    await expect(page.getByRole("menuitem", { name: "Copy payment ID" })).toBeVisible();
  });
});

test("a preset of the calendar moves the selection and the month", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-03-25T12:00:00"));
  await page.goto("/docs/components/calendar/");
  const calendar = preview(page, "calendar-presets");
  await calendar.getByRole("button", { name: "In 2 weeks" }).click();
  await expect(calendar.getByRole("grid", { name: "April 2026" })).toBeVisible();
  await expect(calendar.locator('[data-day="2026-04-08"][aria-selected="true"]:not([data-outside])')).toHaveCount(1);
});
