import { expect, test } from "./support.ts";

test.describe("a press on the text of a trigger that is written again meanwhile is a click", () => {
  for (const name of ["ComboboxOpens", "ComboboxChanges", "SelectChanges"])
    test(name, async ({ page, visit, calls }) => {
      await visit(`pressed-text/${name}`);
      const trigger = page.locator("[data-slot$=-trigger]").first();
      const at = await trigger.evaluate((element) => {
        const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT).nextNode()!;
        const range = document.createRange();
        range.selectNodeContents(text);
        const { x, y, width, height } = range.getBoundingClientRect();
        return { x: x + width / 2, y: y + height / 2 };
      });
      await page.mouse.move(at.x, at.y);
      await page.mouse.down();
      if (name === "ComboboxOpens") await expect(page.getByRole("option", { name: "Paris" })).toBeVisible();
      else await expect(trigger).toHaveText("Paris");
      await page.mouse.up();
      await expect.poll(() => calls("click")).toHaveLength(1);
    });
});
