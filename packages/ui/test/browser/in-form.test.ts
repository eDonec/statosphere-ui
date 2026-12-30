import { expect, test } from "./support.ts";

test.describe("a button given to a part inside a form", () => {
  for (const name of ["InDialog", "InAlertDialog", "InSheet", "InDrawer", "InPopover", "InDropdownMenu", "InCollapsible", "TooltipOnDialog"])
    test(`${name}: opens, and does not send the form`, async ({ page, visit, calls }) => {
      await visit(`in-form/${name}`);
      await expect(page.getByText("Inside")).toBeHidden();
      await page.getByRole("button", { name: "Open" }).click();
      await expect(page.getByText("Inside")).toBeVisible();
      expect(await calls("event")).toEqual([]);
    });

  test("only the one of type submit sends the form", async ({ page, visit, calls }) => {
    await visit("in-form/Pressed");
    for (const name of ["Button", "Toggle", "Item"]) await page.getByRole("button", { name }).click();
    expect(await calls("event")).toEqual([]);
    await page.getByRole("button", { name: "Save" }).click();
    expect(await calls("event")).toEqual([["submit"]]);
  });

  test("a close button in a form of a dialog closes it and sends nothing", async ({ page, visit, calls }) => {
    await visit("in-form/CloseSends");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    expect(await calls("event")).toEqual([]);
  });
});
