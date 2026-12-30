import { expect, test } from "./support.ts";

test.describe("a part that hands its attributes on", () => {
  for (const name of ["Handler", "HandlerOnRender"])
    test(`${name}: the handler of a trigger runs and the popup opens`, async ({ page, visit, calls }) => {
      await visit(`slots/${name}`);
      await page.getByRole("button", { name: "Open" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await calls("click")).toEqual([[]]);
    });

  test("a tooltip that becomes disabled closes", async ({ page, visit }) => {
    await visit("slots/TooltipDisabled");
    await expect(page.getByTestId("content")).toBeVisible();
    await page.getByRole("button", { name: "Disable" }).click();
    await expect(page.getByTestId("content")).toBeHidden();
  });

  test("a combobox follows `disabled` of the page", async ({ page, visit }) => {
    await visit("slots/ComboboxDisabled");
    const control = page.getByRole("combobox", { name: "Fruit" });
    await expect(control).toBeDisabled();
    await page.getByRole("button", { name: "Toggle" }).click();
    await expect(control).toBeEnabled();
    await control.click();
    await expect(page.getByRole("listbox")).toBeVisible();
  });

  test("a tooltip whose triggers stand elsewhere closes when it becomes disabled, and opens at none of them", async ({ page, visit }) => {
    await visit("slots/TooltipDisabledApart");
    const content = page.getByTestId("content");
    await expect(content).toBeVisible();
    await page.getByRole("button", { name: "Disable" }).evaluate((button: HTMLElement) => button.click());
    await expect(content).toBeHidden();
    for (const name of ["One", "Two"]) {
      await page.getByRole("button", { name }).hover();
      await page.waitForTimeout(100);
      await expect(content).toBeHidden();
    }
    await page.mouse.move(900, 600);
    await page.getByRole("button", { name: "Disable" }).evaluate((button: HTMLElement) => button.click());
    await page.getByRole("button", { name: "Two" }).hover();
    await expect(content).toBeVisible();
  });

  test("a tooltip stops following the pointer when the page says so while it is closed", async ({ page, visit }) => {
    await visit("slots/TooltipTracks");
    const content = page.getByTestId("content");
    const trigger = page.getByRole("button", { name: "Open" });
    await trigger.hover({ position: { x: 20, y: 5 } });
    await expect(content).toBeVisible();
    await expect.poll(() => content.evaluate((element) => element.style.translate)).toMatch(/^-\d/);
    await page.mouse.move(900, 600);
    await expect(content).toBeHidden();
    await page.getByRole("button", { name: "Stop" }).evaluate((button: HTMLElement) => button.click());
    await trigger.hover({ position: { x: 20, y: 5 } });
    await expect(content).toBeVisible();
    expect(await content.evaluate((element) => element.style.translate)).toBe("");
  });

  test("a tooltip takes the closeDelay that its provider has when the pointer leaves", async ({ page, visit }) => {
    await visit("slots/TooltipCloseDelay");
    const content = page.getByTestId("content");
    await page.getByRole("button", { name: "Open" }).hover();
    await expect(content).toBeVisible();
    await page.getByRole("button", { name: "Later" }).evaluate((button: HTMLElement) => button.click());
    await page.mouse.move(900, 600);
    await page.waitForTimeout(700);
    await expect(content).toBeVisible();
    await expect(content).toBeHidden();
  });

  test("a scroll area reads its edges again when the threshold changes", async ({ page, visit }) => {
    await visit("slots/ScrollThreshold");
    const viewport = page.locator("[data-slot=scroll-area-viewport]");
    await viewport.evaluate((element) => (element.scrollTop = 10));
    await expect(viewport).toHaveAttribute("data-overflow-y-start");
    await page.getByRole("button", { name: "Raise" }).click();
    await expect(viewport).not.toHaveAttribute("data-overflow-y-start");
    expect(await viewport.evaluate((element) => element.scrollTop)).toBe(10);
  });

  test("the trigger of a combobox points at the id that the page gives its popup", async ({ page, visit }) => {
    await visit("slots/ComboboxPopupId");
    await expect(page.getByRole("dialog")).toHaveAttribute("id", "custom-render-id");
    await expect(page.getByRole("combobox", { name: "Fruit" })).toHaveAttribute("aria-controls", "custom-render-id");
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});

for (const name of ["TipOnPopover", "TipOnMenu", "TipOnDialog"])
  test(`${name}: one button shows its tooltip under the pointer and opens its popup when it is pressed`, async ({ page, visit }) => {
    await visit(`slots/${name}`);
    const button = page.locator("[data-slot$=-trigger]");
    const [tip, content] = [page.getByTestId("tip"), page.getByTestId("content")];
    await expect(button).toHaveCount(1);
    for (let round = 0; round < 2; round += 1) {
      await button.hover();
      await expect(tip).toBeVisible();
      await expect(content).toBeHidden();
      await button.click();
      await expect(content).toBeVisible();
      await expect(tip).toBeHidden();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await page.keyboard.press("Escape");
      await expect(content).toBeHidden();
      await page.mouse.move(0, 0);
    }
  });
