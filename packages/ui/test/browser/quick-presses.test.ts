import { expect, test } from "./support.ts";

for (const [path, slot, popup] of [
  ["combobox/Popup", "combobox-trigger", "combobox-content"],
  ["select/Basic", "select-trigger", "select-content"],
  ["dropdown-menu/Basic", "dropdown-menu-trigger", "dropdown-menu-content"],
] as const)
  test(`${path}: a press right after another one still ends with its release outside`, async ({ page, visit }) => {
    await visit(path);
    const content = page.locator(`[data-slot=${popup}]`);
    await page.locator(`[data-slot=${slot}]`).evaluate((trigger, name) => {
      const { x, y } = trigger.getBoundingClientRect();
      const send = (target: Element, type: string, clientX: number, clientY: number) =>
        target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType: "mouse", clientX, clientY, buttons: type === "pointerdown" ? 1 : 0 }));
      send(trigger, "pointerdown", x + 5, y + 5);
      send(trigger, "pointerup", x + 5, y + 5);
      document.querySelector<HTMLElement>(`[data-slot=${name}]`)!.hidePopover();
      for (const from = performance.now(); performance.now() - from < 5; );
      send(trigger, "pointerdown", x + 5, y + 5);
    }, popup);
    await expect(content).toBeVisible();
    await page.waitForTimeout(300);
    await page.evaluate(() => document.body.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse", clientX: 1200, clientY: 700 })));
    await expect(content).toBeHidden();
  });
