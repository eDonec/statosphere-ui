import { expect, type Locator } from "@playwright/test";

export const choose = async (item: Locator) => {
  await expect(item).toBeVisible();
  await item.evaluate(async (element) => {
    const popup = element.closest("[popover]") ?? element;
    await Promise.allSettled(popup.getAnimations({ subtree: true }).map(({ finished }) => finished));
  });
  await item.click();
};
