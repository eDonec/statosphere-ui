import { expect, type Locator, type Page, test } from "@playwright/test";

const show = async (page: Page, name: string): Promise<Locator> => {
  await page.goto("/docs/forms/state/");
  return page.locator("[data-slot=card]").filter({ has: page.locator(`#${name}`) });
};
const button = (form: Locator, name: string) => form.getByRole("button", { name, exact: true });
const errors = (form: Locator) => form.getByRole("alert").filter({ visible: true });
const sent = (form: Locator, field: string) => form.locator("form").evaluate((element, name) => new FormData(element as HTMLFormElement).getAll(name), field);

test.describe("forms with state", () => {
  test("two rules, live messages and a count", async ({ page }) => {
    const form = await show(page, "form-state-demo");
    await button(form, "Submit").click();
    await expect(errors(form)).toHaveText(["Bug title must be at least 5 characters.", "Description must be at least 20 characters."]);
    await expect(form.locator("[data-invalid=true]")).toHaveCount(2);
    await form.getByLabel("Bug Title").fill("Login broken");
    await form.getByLabel("Description").fill("x".repeat(25));
    await expect(errors(form)).toHaveCount(0);
    await expect(form.getByText("25/100 characters")).toBeVisible();
    await button(form, "Submit").click();
    await expect(button(form, "Submitted")).toBeVisible();
    await button(form, "Reset").click();
    await expect(form.getByLabel("Bug Title")).toHaveValue("");
    await expect(form.getByLabel("Description")).toHaveValue("");
    await expect(form.getByText("0/100 characters")).toBeVisible();
    await expect(button(form, "Submit")).toBeVisible();
  });

  test("a text field", async ({ page }) => {
    const form = await show(page, "form-state-input");
    const field = form.getByLabel("Username");
    await button(form, "Save").click();
    await expect(errors(form)).toHaveText("Username must be at least 3 characters.");
    await field.fill("a b c");
    await expect(errors(form)).toHaveText("Username can only contain letters, numbers, and underscores.");
    await field.fill("abcdefghijk");
    await expect(errors(form)).toHaveText("Username must be at most 10 characters.");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await button(form, "Reset").click();
    await expect(errors(form)).toHaveCount(0);
    await expect(field).toHaveValue("");
  });

  test("a text area", async ({ page }) => {
    const form = await show(page, "form-state-textarea");
    await button(form, "Save").click();
    await expect(errors(form)).toHaveText("Please provide at least 10 characters.");
    await form.getByLabel("More about you").fill("I am a person.");
    await expect(errors(form)).toHaveCount(0);
    await button(form, "Reset").click();
    await expect(form.getByLabel("More about you")).toHaveValue("");
  });

  test("a switch", async ({ page }) => {
    const form = await show(page, "form-state-switch");
    await button(form, "Save").click();
    await expect(errors(form)).toHaveText("It is highly recommended to enable two-factor authentication.");
    await form.getByText("Multi-factor authentication", { exact: true }).click();
    await expect(form.getByRole("switch")).toBeChecked();
    await expect(errors(form)).toHaveCount(0);
    await button(form, "Reset").click();
    await expect(form.getByRole("switch")).not.toBeChecked();
  });

  test("a group of checkboxes", async ({ page }) => {
    const form = await show(page, "form-state-checkbox");
    const boxes = form.getByRole("checkbox");
    await expect(boxes.nth(0)).toBeChecked();
    await expect(boxes.nth(0)).toBeDisabled();
    await button(form, "Save").click();
    await expect(errors(form)).toHaveText("Please select at least one notification type.");
    await boxes.nth(1).click();
    await boxes.nth(2).click();
    expect(await sent(form, "tasks")).toEqual(["push", "email"]);
    await expect(errors(form)).toHaveCount(0);
    await button(form, "Reset").click();
    await expect(boxes.nth(1)).not.toBeChecked();
    await expect(boxes.nth(0)).toBeChecked();
  });

  test("a radio group", async ({ page }) => {
    const form = await show(page, "form-state-radiogroup");
    await button(form, "Save").click();
    await expect(errors(form)).toHaveText("You must select a subscription plan to continue.");
    await form.getByText("Pro (1M tokens/month)").click();
    expect(await sent(form, "plan")).toEqual(["pro"]);
    await expect(errors(form)).toHaveCount(0);
    await button(form, "Reset").click();
    await expect(form.getByRole("radio", { checked: true })).toHaveCount(0);
  });

  test("a list of fields", async ({ page }) => {
    const form = await show(page, "form-state-array");
    const fields = form.getByRole("textbox");
    await button(form, "Save").click();
    await expect(errors(form)).toHaveText(["Enter a valid email address.", "Enter a valid email address."]);
    await fields.nth(0).pressSequentially("ann@example.com");
    await expect(fields.nth(0)).toBeFocused();
    await expect(errors(form)).toHaveCount(1);
    await fields.nth(1).fill("bob@example.com");
    await button(form, "Add Email Address").click();
    await expect(fields).toHaveCount(3);
    await button(form, "Remove email 1").click();
    await expect(fields).toHaveCount(2);
    await expect(fields.nth(0)).toHaveValue("bob@example.com");
    await button(form, "Remove email 2").click();
    await expect(button(form, "Remove email 1")).toBeHidden();
    await button(form, "Save").click();
    await expect(button(form, "Saved")).toBeVisible();
    for (let count = 2; count <= 5; count += 1) await button(form, "Add Email Address").click();
    await expect(button(form, "Add Email Address")).toBeDisabled();
    await expect(button(form, "Save")).toBeVisible();
    await button(form, "Reset").click();
    await expect(fields).toHaveCount(2);
    await expect(fields.nth(0)).toHaveValue("");
  });

  test("a password and its requirements", async ({ page }) => {
    const form = await show(page, "form-state-password");
    const field = form.getByLabel("Password", { exact: true });
    await button(form, "Create Password").click();
    await expect(errors(form)).toHaveText("Password must be at least 8 characters");
    await field.fill("abcdefgh1");
    await expect(form.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60");
    await expect(errors(form)).toHaveText("Password must contain at least one uppercase letter");
    await field.fill("Abcdefgh1!");
    await button(form, "Create Password").click();
    await expect(button(form, "Password Created")).toBeVisible();
    await field.fill("a");
    await expect(button(form, "Create Password")).toBeVisible();
  });
});

test("errors from a server leave what was written, and success empties the form", async ({ page }) => {
  const form = await show(page, "form-server-demo");
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 1000);
  const title = form.getByLabel("Bug Title");
  const description = form.getByLabel("Description");
  await title.fill("Login broken");
  await description.fill("short");
  await button(form, "Submit").click();
  await expect(description).toBeDisabled();
  await expect(form.getByRole("status")).toBeVisible();
  await page.clock.runFor(1000);
  await expect(errors(form)).toHaveText("Description must be at least 20 characters.");
  await expect(title).toHaveValue("Login broken");
  await expect(description).toHaveValue("short");
  await description.fill("y".repeat(30));
  await button(form, "Submit").click();
  await expect(description).toBeDisabled();
  await page.clock.runFor(1000);
  await expect(description).toHaveValue("");
  await expect(errors(form)).toHaveCount(0);
  await expect(form.getByText("0/100 characters")).toBeVisible();
});
