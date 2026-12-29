import { expect, settled, test } from "./support.ts";

test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test.describe("Page behind a modal", () => {
  for (const [path, name] of [["dialog/Tall", "a scrollbar"], ["sheet/Bare", "no scrollbar"]] as const)
    test(`keeps its width with ${name}`, async ({ page, visit }) => {
      await visit(path);
      const width = () => page.evaluate(() => document.body.getBoundingClientRect().width);
      const before = await width();
      await page.getByRole("button", { name: "Open" }).click();
      await settled(page);
      expect(await width()).toBe(before);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe("hidden");
    });
});
