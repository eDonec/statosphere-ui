import type { Page } from "@playwright/test";
import { expect, finish, restyle, settled, test } from "./support.ts";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const content = (page: Page) => page.locator("dialog[open] [data-slot=sheet-content], dialog:popover-open [data-slot=sheet-content]");

test.describe("Sheet", () => {
  for (const side of ["top", "right", "bottom", "left"] as const)
    test(`lies along the ${side} edge`, async ({ page, visit }) => {
      await visit("sheet/Sides");
      await button(page, side).click();
      await settled(page);
      await expect(page.getByRole("dialog", { name: `Sheet ${side}` })).toHaveAccessibleDescription("Description");
      const box = (await content(page).boundingBox())!;
      const { width, height } = page.viewportSize()!;
      const edges = { top: box.y, left: box.x, right: width - box.x - box.width, bottom: height - box.y - box.height };
      const touching = side === "top" || side === "bottom" ? [side, "left", "right"] : [side, "top", "bottom"];
      for (const [edge, gap] of Object.entries(edges)) expect(Math.round(gap) === 0, edge).toBe(touching.includes(edge));
    });

  test("focuses inside, closes with Escape and returns focus", async ({ page, visit }) => {
    await visit("sheet/Sides");
    await button(page, "right").click();
    await expect(page.getByLabel("Name").locator("visible=true")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(button(page, "right")).toBeFocused();
  });

  test("closes from the close button, from a SheetClose and on a press outside", async ({ page, visit }) => {
    await visit("sheet/Sides");
    for (const close of [() => button(page, "Close").click(), () => button(page, "Cancel").click(), () => page.mouse.click(5, 300)]) {
      await button(page, "right").click();
      await settled(page);
      await close();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  });

  test("has no close button with showCloseButton={false}", async ({ page, visit }) => {
    await visit("sheet/Bare");
    await button(page, "Open").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("dialog").getByRole("button")).toHaveCount(0);
  });

  test("stays open on a press outside with disablePointerDismissal", async ({ page, visit }) => {
    await visit("sheet/Kept");
    await button(page, "Open").click();
    await settled(page);
    await page.mouse.click(5, 300);
    await settled(page);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("leaves the page usable with modal={false}", async ({ page, visit }) => {
    await visit("sheet/NonModal");
    await button(page, "Open").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await button(page, "After").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test.describe("Sheet animation", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("slides in from its side, and out except in WebKit", async ({ page, visit, browserName }) => {
    await visit("sheet/Sides");
    await restyle(page, "[data-slot^=sheet-]{transition-duration:5s!important} dialog{--tw-duration:5s}");
    const shift = () => page.locator("dialog").nth(1).locator("[data-slot=sheet-content]").evaluate((element) => [Number.parseFloat(getComputedStyle(element).translate) || 0, Number(getComputedStyle(element).opacity)] as const);
    await button(page, "right").click();
    const [from, faint] = await shift();
    expect(from).toBeGreaterThan(0);
    expect(faint).toBeLessThan(1);
    await finish(page);
    expect(await shift()).toEqual([0, 1]);
    await page.keyboard.press("Escape");
    if (browserName !== "webkit") {
      await expect.poll(async () => (await shift())[0]).toBeGreaterThan(0);
      await expect(page.locator("dialog").nth(1)).toBeVisible();
    }
    await finish(page);
    await expect(page.locator("dialog").nth(1)).toBeHidden();
  });
});
