import { expect, test } from "./support.ts";

test.describe("Toggle", () => {
  test("Base UI component API > forwards attributes, `style` and `class`", async ({ page, visit }) => {
    await visit("toggle/Forwards");
    for (const id of ["root"]) {
      const part = page.getByTestId(id);
      await expect(part).toHaveAttribute("lang", "fr");
      await expect(part).toHaveAttribute("data-foobar", "given");
      await expect(part).toHaveAttribute("style", /color:\s*green/);
      await expect(part).toHaveClass(/(^| )test-class( |$)/);
    }
  });

  test("pressed state > controlled", async ({ page, visit }) => {
    await visit("toggle/Controlled");
    const button = page.getByRole("button");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("checkbox").click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("checkbox").click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });

  test("pressed state > uncontrolled", async ({ page, visit }) => {
    await visit("toggle/Plain");
    const button = page.getByRole("button");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });

  test("prop: onPressedChange > is called when the pressed state changes", async ({ page, visit, calls }) => {
    await visit("toggle/Changes");
    await page.getByRole("button").click();
    expect(await calls("change")).toEqual([[true]]);
  });

  test("prop: onPressedChange > does not change the pressed state when the event is canceled", async ({ page, visit }) => {
    await visit("toggle/Cancels");
    await page.getByRole("button").click();
    await expect(page.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });

  test("prop: onPressedChange > canceling in a grouped Toggle prevents the group value from changing", async ({ page, visit, calls }) => {
    await visit("toggle-group/CancelsItem");
    await page.getByRole("button", { name: "one" }).click();
    await expect(page.getByRole("button", { name: "one" })).toHaveAttribute("aria-pressed", "false");
    expect(await calls("change")).toEqual([]);
    await page.getByRole("button", { name: "two" }).click();
    expect(await calls("change")).toEqual([[["two"]]]);
  });

  test("prop: disabled > disables the component", async ({ page, visit, calls }) => {
    await visit("toggle/Disabled");
    const button = page.getByRole("button");
    await expect(button).toHaveAttribute("disabled");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await button.evaluate((element: HTMLButtonElement) => element.click());
    await button.click({ force: true });
    expect(await calls("change")).toEqual([]);
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });

  test("a toggle in a group is in the tab order when it is the first", async ({ page, visit }) => {
    await visit("toggle-group/Plain");
    await expect(page.getByRole("button").first()).toHaveAttribute("tabindex", "0");
    await expect(page.getByRole("button").last()).toHaveAttribute("tabindex", "-1");
  });
});
