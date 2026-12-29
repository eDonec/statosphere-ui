import { expect, settled, test } from "./support.ts";

for (const [kind, role] of [["Menu", "menu"], ["Select", "listbox"], ["Combobox", "listbox"]] as const)
  test(`a long press on a ${kind} released on a pseudo element of its trigger leaves it open, and further out closes it`, async ({ page, visit }) => {
    await visit(`edges/Wide${kind}`);
    const trigger = page.locator("[aria-haspopup]").first();
    const box = (await trigger.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    for (const [left, open] of [[20, true], [80, false]] as const) {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await expect(page.getByRole(role)).toBeVisible();
      await page.mouse.move(box.x - left, y, { steps: 4 });
      await page.waitForTimeout(500);
      await page.mouse.up();
      await settled(page);
      await expect(page.getByRole(role)).toBeVisible({ visible: open });
      if (open) await page.keyboard.press("Escape");
      await expect(page.getByRole(role)).toBeHidden();
    }
  });
