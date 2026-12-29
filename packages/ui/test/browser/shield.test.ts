import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const faults = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const trigger = document.querySelector("[popovertarget]")!;
    const popup = document.querySelector(":popover-open")!;
    const { clientWidth, clientHeight } = document.documentElement;
    const shown = ([x, y]: readonly [number, number]) => x >= 0 && y >= 0 && x < clientWidth && y < clientHeight;
    const at = ([x, y]: readonly [number, number]) => document.elementFromPoint(x, y);
    const inner = [...trigger.getClientRects()].flatMap(({ x, y, width, height }) => [0.1, 0.5, 0.9].flatMap((across) => [0.2, 0.5, 0.8].map((down) => [x + width * across, y + height * down] as const))).filter(shown);
    const { left, right, top, bottom } = trigger.getBoundingClientRect();
    const within = ([x, y]: readonly [number, number]) => x >= left && x <= right && y >= top && y <= bottom;
    const [x, y] = [(Math.max(left, 0) + right) / 2, (top + bottom) / 2];
    const outer = ([[left - 3, y], [right + 3, y], [x, top - 3], [x, bottom + 3], [20, clientHeight - 20], [clientWidth - 20, clientHeight - 20], [20, 20], [clientWidth - 20, 20]] as const).filter((point) => shown(point) && !within(point));
    return [
      ...(inner.length ? [] : ["the trigger is not on the screen"]),
      ...inner.filter((point) => !trigger.contains(at(point))).map((point) => `covered at ${point}`),
      ...outer.filter((point) => !at(point)?.hasAttribute("data-shield") && !popup.contains(at(point))).map((point) => `open at ${point}`),
    ];
  });

const change = (page: Page, style: string) => page.locator("[popovertarget]").evaluate((trigger, text) => trigger.setAttribute("style", `${trigger.getAttribute("style") ?? ""};${text}`), style);
const text = "A trigger with a long name that goes on in the next line of its narrow box";
const wrap = async (page: Page) => {
  await page.locator("[popovertarget]").evaluate((trigger, name) => {
    trigger.textContent = name;
  }, text);
  await change(page, "white-space:normal;height:auto;width:160px");
};

for (const [name, prepare] of [
  ["in its place", async () => {}],
  ["partly outside the screen", (page: Page) => change(page, "position:fixed;left:-30px;top:-8px")],
  ["partly outside the other corner", (page: Page) => change(page, "position:fixed;right:-30px;bottom:-8px")],
  ["over two lines", wrap],
] as const)
  for (const dir of ["ltr", "rtl"])
    test(`the shield leaves a trigger open that is ${name}, ${dir}`, async ({ page, visit }) => {
      await visit("popover/Modal");
      await page.evaluate((value) => (document.documentElement.dir = value), dir);
      await prepare(page);
      if (name === "over two lines") expect(await page.locator("[popovertarget]").evaluate((trigger) => trigger.getBoundingClientRect().height)).toBeGreaterThan(50);
      await page.locator("[popovertarget]").focus();
      await page.keyboard.press("Enter");
      await expect(page.locator(":popover-open")).toBeVisible();
      await expect.poll(() => faults(page)).toEqual([]);
    });

test("the shield follows a trigger that moves or changes its size while the popup is open", async ({ page, visit }) => {
  await visit("popover/Modal");
  await page.locator("[popovertarget]").click();
  await expect(page.locator(":popover-open")).toBeVisible();
  for (const style of ["position:relative;top:120px", "left:90px", "left:91px", "width:300px", "width:90px", "height:70px", "top:10px;left:400px", "top:11px"]) {
    await change(page, style);
    await expect.poll(() => faults(page), { message: style }).toEqual([]);
  }
  await page.setViewportSize({ width: 900, height: 500 });
  await expect.poll(() => faults(page)).toEqual([]);
});

test("a trigger hears nothing of the shield when the pointer rests on it", async ({ page, visit }) => {
  await visit("popover/Modal");
  const trigger = page.locator("[popovertarget]");
  await trigger.hover();
  await trigger.evaluate((element) => element.addEventListener("pointerleave", () => element.setAttribute("data-left", "")));
  await trigger.click();
  await expect(page.locator(":popover-open")).toBeVisible();
  await expect(page.locator("[data-shield]").first()).toBeAttached();
  await page.waitForTimeout(100);
  await expect(trigger).not.toHaveAttribute("data-left");
});
