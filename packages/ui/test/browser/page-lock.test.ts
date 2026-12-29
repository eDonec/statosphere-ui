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

  for (const [path, role, name] of [["dropdown-menu/Basic", "button", "Open"], ["select/Basic", "combobox", ""], ["popover/Modal", "button", "Open Popover"], ["combobox/Narrow", "combobox", ""]] as const)
    test(`gets no click from the press that closes ${path}`, async ({ page, visit }) => {
      await visit(path);
      await page.evaluate(() => {
        const button = document.body.appendChild(document.createElement("button"));
        button.textContent = "Under";
        button.style = "position:fixed;right:0;bottom:0;width:100px;height:100px";
        button.onclick = () => (button.dataset.clicks = `${Number(button.dataset.clicks ?? 0) + 1}`);
      });
      const { width, height } = page.viewportSize()!;
      const under = page.getByText("Under", { exact: true });
      await page.locator("main").getByRole(role, { name }).click();
      await expect(page.locator("[popover]:popover-open")).toHaveCount(1);
      await page.mouse.click(width - 50, height - 50);
      await expect(page.locator("[popover]:popover-open")).toHaveCount(0);
      await expect(under).not.toHaveAttribute("data-clicks");
      await page.mouse.click(width - 50, height - 50);
      await expect(under).toHaveAttribute("data-clicks", "1");
    });
});
