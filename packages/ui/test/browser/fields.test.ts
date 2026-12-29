import { expect, test } from "./support.ts";

for (const name of ["select", "combobox", "popover", "dropdown-menu", "tooltip", "hover-card"])
  test(`the popup of a ${name} in a field has a width of its own`, async ({ page, visit }) => {
    await visit("fields/Popups");
    const popup = page.getByTestId(name).locator("[popover]");
    if (name === "select") await page.getByRole("combobox", { name: "Select" }).click();
    else await popup.evaluate((element: HTMLElement) => element.showPopover());
    await expect(popup).toBeVisible();
    expect((await popup.boundingBox())!.width).toBeLessThan(330);
    expect(await popup.evaluate((element) => element.parentElement!.offsetHeight)).toBe(0);
  });
