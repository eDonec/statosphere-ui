import { expect, test } from "./support.ts";

test.describe("a part that hands its attributes on", () => {
  for (const name of ["Handler", "HandlerOnRender"])
    test(`${name}: the handler of a trigger runs and the popup opens`, async ({ page, visit, calls }) => {
      await visit(`slots/${name}`);
      await page.getByRole("button", { name: "Open" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await calls("click")).toEqual([[]]);
    });
});
