import type { Locator } from "@playwright/test";
import { expect, test } from "./support.ts";

const code = 'const a = "<b>" & 1\n\nexport default a';

const clipboard = `
  globalThis.written = [];
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => {
    if (globalThis.refuse) throw new Error("refused");
    globalThis.written.push(text);
  } } });
`;

test.describe("CodeBlock", () => {
  test.beforeEach(({ page }) => page.addInitScript(clipboard));

  test("copies its value, says so for two seconds and starts again on a second press", async ({ page, visit }) => {
    await page.clock.install();
    await visit("code-block/Copying");
    const button = page.locator("[data-slot=code-block-copy-button]");
    const status = page.locator("[aria-live=polite]");
    await expect(button).toHaveAccessibleName("Copy");
    await expect(status).toHaveText("");
    await button.click();
    expect(await page.evaluate("written")).toEqual([code]);
    await expect(button).toHaveAccessibleName("Copied");
    await expect(button).toHaveAttribute("data-copied");
    await expect(button.locator("svg:visible")).toHaveCount(1);
    await expect(status).toHaveText("Copied");
    await page.clock.runFor(1500);
    await button.click();
    await page.clock.runFor(1500);
    await expect(button).toHaveAccessibleName("Copied");
    await page.clock.runFor(600);
    await expect(button).toHaveAccessibleName("Copy");
    await expect(button).not.toHaveAttribute("data-copied");
    await expect(status).toHaveText("");
  });

  test("says nothing when the clipboard refuses", async ({ page, visit }) => {
    await visit("code-block/Copying");
    await page.evaluate("globalThis.refuse = true");
    const button = page.locator("[data-slot=code-block-copy-button]");
    await button.click();
    await page.waitForTimeout(100);
    await expect(button).toHaveAccessibleName("Copy");
  });

  test("calls the handler of the author before it copies", async ({ page, visit, calls }) => {
    await visit("code-block/Handler");
    const button = page.locator("[data-slot=code-block-copy-button]");
    await button.click();
    await expect(button).toHaveAccessibleName("Copied");
    expect(await calls("click")).toEqual([[false]]);
    expect(await page.evaluate("written")).toEqual([code]);
  });

  test("the copy button is the element of render, and copies with the pointer and each key", async ({ page, visit, calls }) => {
    await visit("code-block/Rendered");
    const [link, own, off] = [0, 1, 2].map((index) => page.locator("[data-slot=code-block-copy-button]").nth(index)) as [Locator, Locator, Locator];
    await expect(link).toHaveJSProperty("localName", "a");
    await expect(link).toHaveRole("button");
    await expect(link).not.toHaveAttribute("value");
    await expect(link).not.toHaveAttribute("type");
    await link.click();
    await expect(link).toHaveAccessibleName("Copied");
    await link.press("Space");
    expect(await page.evaluate("written")).toEqual([code, code]);
    expect(await calls("click")).toHaveLength(2);
    await expect(own).toHaveAttribute("data-mine", "");
    await expect(own).toHaveAttribute("type", "button");
    await own.press("Enter");
    await expect(own).toHaveAccessibleName("Copied");
    expect(await page.evaluate("written")).toEqual([code, code, code]);
    await expect(off).toHaveAttribute("aria-disabled", "true");
    await off.dispatchEvent("click");
    await page.waitForTimeout(100);
    await expect(off).toHaveAccessibleName("Copy");
    expect(await page.evaluate("written")).toHaveLength(3);
  });

  test("the copy button follows a disabled state", async ({ page, visit }) => {
    await visit("code-block/Disabled");
    const button = page.locator("[data-slot=code-block-copy-button]");
    await expect(button).toBeDisabled();
    await page.getByRole("button", { name: "Toggle" }).click();
    await expect(button).toBeEnabled();
    await button.click();
    await expect(button).toHaveAccessibleName("Copied");
  });

  test("wraps and scrolls as state says", async ({ page, visit }) => {
    await visit("code-block/Wrap");
    const content = page.locator("[data-slot=code-block-content]");
    const overflows = () => content.evaluate((element) => element.scrollWidth > element.clientWidth);
    expect(await overflows()).toBe(true);
    await expect(content).not.toHaveAttribute("data-wrap");
    await page.getByRole("button", { name: "Wrap" }).click();
    await expect(content).toHaveAttribute("data-wrap", "");
    expect(await overflows()).toBe(false);
    await page.getByRole("button", { name: "Wrap" }).click();
    expect(await overflows()).toBe(true);
  });

  test("floating actions show on focus and on hover", async ({ page, visit }) => {
    await visit("code-block/Floating");
    const actions = page.locator("[data-slot=code-block-actions]");
    await expect(actions).toHaveCSS("opacity", "0");
    await page.locator("[data-slot=code-block-copy-button]").focus();
    await expect(actions).toHaveCSS("opacity", "1");
    await page.locator("[data-slot=code-block-copy-button]").blur();
    await expect(actions).toHaveCSS("opacity", "0");
    await page.locator("[data-slot=code-block]").hover();
    await expect(actions).toHaveCSS("opacity", "1");
  });

  test("numbers lines from the start line", async ({ page, visit }) => {
    await visit("code-block/Numbered");
    const lines = page.locator("[data-slot=code-block-line]");
    await expect(lines).toHaveCount(3);
    await expect(page.locator("[data-slot=code-block-content]")).toHaveAttribute("data-numbered", "");
    expect(await lines.first().evaluate((element) => getComputedStyle(element, "::before").content)).toContain("counter(line)");
    expect(await page.locator("[data-slot=code-block-code]").evaluate((element) => getComputedStyle(element).counterReset)).toBe("line 98");
  });

  test("a selection keeps empty lines and leaves the numbers out", async ({ page, visit }) => {
    await visit("code-block/Numbered");
    const copied = await page.locator("[data-slot=code-block-code]").evaluate((element) => {
      getSelection()?.selectAllChildren(element);
      return String(getSelection()).replaceAll("\r\n", "\n");
    });
    expect(copied.trimEnd()).toBe(code);
  });

  test("splits a text into numbered lines, without the last line break", async ({ page, visit }) => {
    await visit("code-block/NumberedText");
    await expect(page.locator("[data-slot=code-block-line-content]")).toHaveText(['const a = "<b>" & 1', "", "export default a"]);
  });

  test("reads left to right in a page that does not, and takes what the author gives", async ({ page, visit }) => {
    await visit("code-block/Parts");
    const block = page.locator("[data-slot=code-block]");
    await expect(block).toHaveAttribute("data-variant", "destructive");
    await expect(block).toHaveAttribute("data-size", "sm");
    await expect(block).toHaveClass(/(?=.*cn-code-block-variant-destructive)(?=.*gap-9)/);
    const content = page.locator("[data-slot=code-block-content]");
    await expect(content).toHaveCSS("direction", "ltr");
    await expect(content).toHaveAttribute("tabindex", "-1");
    await expect(content).toHaveCSS("max-height", "80px");
    for (const variant of ["added", "removed", "highlighted"])
      await expect(page.locator(`[data-variant=${variant}]`)).toHaveClass(new RegExp(`cn-code-block-line-variant-${variant}`));
  });

  test("the content takes focus", async ({ page, visit }) => {
    await visit("code-block/Wrap");
    await page.getByRole("button", { name: "Wrap" }).focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("[data-slot=code-block-content]")).toBeFocused();
  });

  test("highlights in the build, by name, alias and ansi, and leaves other languages plain", async ({ page, visit }) => {
    await visit("code-block/Highlighted");
    const spans = (name: string) => page.getByTestId(name).locator("[data-slot=code-block-line-content] span");
    await expect(page.getByTestId("ts").locator("[data-slot=code-block-line]")).toHaveCount(2);
    await expect(spans("ts").first()).toHaveText("const");
    expect(await spans("ts").count()).toBeGreaterThan(2);
    expect(await spans("TypeScript").count()).toBeGreaterThan(2);
    await expect(page.getByTestId("ansi")).not.toContainText("[31m");
    await expect(page.getByTestId("ansi").locator("[data-slot=code-block-line]")).toHaveCount(2);
    await expect(spans("text")).toHaveCount(0);
    await expect(page.getByTestId("text").locator("[data-slot=code-block-line]")).toHaveCount(2);
    await expect(page.locator("script[src]")).toHaveCount(0);
  });

  test("highlights a growing text like the whole and keeps the lines that are done", async ({ page, visit, calls }) => {
    await visit("code-block/Streamed");
    await expect(page.locator("pre[data-done]")).toBeAttached();
    expect(await calls("streamed")).toEqual([[true, true, ["const a = `", "const b", "`", "// done", "let c = 1"]]]);
    expect(await calls("replaced")).toEqual([[1]]);
    expect(await calls("unknown")).toEqual([[null]]);
  });
});
