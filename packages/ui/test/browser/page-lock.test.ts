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

  test("stays locked until the last of the modals has closed", async ({ page, visit }) => {
    await visit("dialog/Nested");
    const html = page.locator("html");
    for (const level of [1, 2, 3]) {
      await page.getByRole("button", { name: `Open ${level}` }).click();
      await expect(page.getByTestId(`level-${level}`)).toBeVisible();
      await expect(html).toHaveCSS("overflow-y", "hidden");
    }
    for (const level of [3, 2, 1]) {
      await expect(html).toHaveCSS("overflow-y", "hidden");
      await page.keyboard.press("Escape");
      await expect(page.getByTestId(`level-${level}`)).toBeHidden();
    }
    await expect(html).toHaveCSS("overflow-y", "visible");
  });

  test("is locked by a dialog without script", async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL: baseURL!, javaScriptEnabled: false });
    await page.goto("/dialog/Tall/");
    test.skip(!(await page.evaluate(() => "commandForElement" in HTMLButtonElement.prototype)), "the browser has no invoker commands");
    await page.getByRole("button", { name: "Open" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
    await page.close();
  });

  test("is not searched by a rule on the root or the body", async ({ page, visit }) => {
    await visit("dialog/Tall");
    const searching = await page.evaluate(() => {
      const found: string[] = [];
      const read = (rules: CSSRuleList): void => {
        for (const rule of rules) {
          if (rule instanceof CSSMediaRule && rule.conditionText.includes("scripting: none")) continue;
          if (rule instanceof CSSStyleRule && /(^|[\s,(])(html|body|:root)[^\s,>+~]*:has\(/.test(rule.selectorText)) found.push(rule.selectorText);
          if ("cssRules" in rule) read(rule.cssRules as CSSRuleList);
        }
      };
      for (const sheet of document.styleSheets) read(sheet.cssRules);
      return found;
    });
    expect(searching).toEqual([]);
  });
});
