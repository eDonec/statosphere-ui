import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, type Page, test } from "@playwright/test";

const dist = join(import.meta.dirname, "../dist");
const pages = readdirSync(join(dist, "docs"), { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith("index.html") && readFileSync(join(dist, "docs", file), "utf8").includes('data-slot="component-preview"'))
  .map((file) => `/docs/${dirname(file)}/`)
  .sort();

const cut = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    for (const slot of document.querySelectorAll<HTMLElement>("[data-slot=component-preview] [data-slot=preview]")) {
      const hidden = slot.hidden;
      slot.hidden = false;
      for (const stage of slot.querySelectorAll<HTMLElement>(".preview")) {
        const canvas = stage.getBoundingClientRect();
        const past = (element: Element): boolean =>
          [...element.children].some((child) => {
            const style = getComputedStyle(child);
            if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0" || style.position === "fixed") return false;
            const box = child.getBoundingClientRect();
            const shown = style.display !== "contents" && box.width > 1 && box.height > 1 && style.clip === "auto" && style.clipPath === "none";
            if (shown && (box.top < canvas.top - 1 || box.bottom > canvas.bottom + 1 || box.left < canvas.left - 1 || box.right > canvas.right + 1)) return true;
            return child.tagName !== "svg" && style.overflowX === "visible" && style.overflowY === "visible" && past(child);
          });
        if (past(stage)) found.push(`${location.pathname} ${stage.dataset.preview}`);
      }
      slot.hidden = hidden;
    }
    return found;
  });

for (const width of [375, 768, 1280]) {
  test(`no canvas of the docs cuts its example at ${width} pixels`, async ({ page }) => {
    test.setTimeout(180_000);
    expect(pages.length).toBeGreaterThan(60);
    await page.setViewportSize({ width, height: 900 });
    const found: string[] = [];
    for (const path of pages) {
      await page.goto(path);
      found.push(...(await cut(page)));
    }
    expect(found).toEqual([]);
  });
}

test("a canvas grows with a form that shows its errors", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/docs/forms/state/");
  const canvas = page.locator("[data-preview=form-state-demo]");
  const before = (await canvas.boundingBox())!.height;
  await canvas.getByRole("button", { name: "Submit" }).click();
  await expect(canvas.locator("[data-slot=field-error]").first()).toBeVisible();
  expect((await canvas.boundingBox())!.height).toBeGreaterThan(before);
  expect(await cut(page)).toEqual([]);
});
