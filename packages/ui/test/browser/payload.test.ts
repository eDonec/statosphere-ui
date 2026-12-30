import type { Locator } from "@playwright/test";
import { expect, test } from "./support.ts";

const clicked = ["Popover", "DropdownMenu"];
const hovered = ["Tooltip", "HoverCard"];
const modal = ["Dialog", "AlertDialog", "Sheet", "Drawer"];

for (const form of ["Inside", "Apart"]) {
  for (const name of [...modal, ...clicked])
    test(`${name}${form}: shows the payload of the trigger that opened it`, async ({ page, visit }) => {
      await visit(`payload/${name}${form}`);
      const content = page.getByTestId("content");
      for (const [trigger, payload] of [["First", "1"], ["Second", "2"], ["First", "1"]] as const) {
        await page.locator("[data-slot$=-trigger]", { hasText: trigger }).click();
        await expect(content).toBeVisible();
        await expect(content).toHaveText(payload);
        await page.keyboard.press("Escape");
        await expect(content).toBeHidden();
      }
    });

  for (const name of hovered)
    test(`${name}${form}: shows the payload of the trigger under the pointer`, async ({ page, visit }) => {
      await visit(`payload/${name}${form}`);
      const content = page.getByTestId("content");
      for (const [trigger, payload] of [["First", "1"], ["Second", "2"], ["First", "1"]] as const) {
        await page.locator("[data-slot$=-trigger]", { hasText: trigger }).hover();
        await expect(content).toHaveText(payload);
        await expect(content).toBeVisible();
      }
    });
}

for (const form of ["Inside", "Apart"])
  test(`Popover${form}: takes the payload of another trigger while it is open`, async ({ page, visit }) => {
    await visit(`payload/Popover${form}`);
    const [first, second] = ["First", "Second"].map((hasText) => page.locator("[data-slot$=-trigger]", { hasText })) as [Locator, Locator];
    const popup = page.getByRole("dialog");
    await first.click();
    await expect(page.getByTestId("content")).toHaveText("1");
    await second.click();
    await expect(page.getByTestId("content")).toBeVisible();
    await expect(page.getByTestId("content")).toHaveText("2");
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await expect(first).not.toHaveAttribute("data-popup-open");
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await expect(second).toHaveAttribute("data-popup-open");
    const middle = async (part: Locator): Promise<number> => part.boundingBox().then((box) => box!.x + box!.width / 2);
    await expect.poll(async () => Math.abs((await middle(second)) - (await middle(popup)))).toBeLessThan(2);
    await second.click();
    await expect(popup).toBeHidden();
    await first.click();
    await second.click();
    await popup.focus();
    await page.keyboard.press("Escape");
    await expect(popup).toBeHidden();
    await expect(second).toBeFocused();
  });

test("Dialog: shows the payload of the trigger that the page names", async ({ page, visit }) => {
  await visit("payload/DialogControlled");
  const button = page.getByRole("button", { name: "Open programmatically" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("content")).toBeVisible();
  await expect(page.getByTestId("content")).toHaveText("2");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("content")).toBeHidden();
  await expect(button).toBeFocused();
});

for (const name of [...clicked, ...hovered])
  test(`${name}: shows the payload of the trigger that the page names`, async ({ page, visit }) => {
    await visit(`payload/${name}Controlled`);
    await page.getByRole("button", { name: "Open programmatically" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("content")).toBeVisible();
    await expect(page.getByTestId("content")).toHaveText("2");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("content")).toBeHidden();
  });

for (const name of ["DialogReactive", "DialogReactiveApart"])
  test(`${name}: follows a payload that changes while it is open`, async ({ page, visit }) => {
    await visit(`payload/${name}`);
    await page.locator("[data-slot$=-trigger]", { hasText: "First" }).click();
    await expect(page.getByTestId("content")).toHaveText("1");
    await page.getByRole("button", { name: "Update payloads" }).click();
    await expect(page.getByTestId("content")).toBeVisible();
    await expect(page.getByTestId("content")).toHaveText("8");
  });
