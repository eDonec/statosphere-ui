import type { Page } from "@playwright/test";
import { expect, test as base } from "./support.ts";

const test = base.extend({ contextOptions: async ({ contextOptions }, use) => use({ ...contextOptions, reducedMotion: "no-preference" }) });

const ease = (time: number): number => {
  const bezier = (a: number, b: number, t: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  let [low, high] = [0, 1];
  for (let turn = 0; turn < 40; turn += 1) {
    const middle = (low + high) / 2;
    if (bezier(0.25, 0.25, middle) < time) low = middle;
    else high = middle;
  }
  return bezier(0.1, 1, low);
};

const hold = (page: Page, time: number): Promise<void> =>
  page.evaluate((at) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = at;
    }
  }, time);

const finish = (page: Page): Promise<void> => page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));

const inBox = (page: Page, id: string, selector: string) => page.getByTestId(id).locator(selector);

test.describe("Chart animation", () => {
  test("the line and the area are uncovered from left to right, and their path stays", async ({ page, visit }) => {
    await visit("chart-geometry/Curves");
    for (const [id, curve, layer] of [
      ["line", ".recharts-line-curve", ".recharts-line"],
      ["area", ".recharts-area-curve", ".recharts-area"],
    ] as const) {
      const path = await inBox(page, id, curve).getAttribute("d");
      for (const share of [0, 0.1, 0.5, 0.9]) {
        await hold(page, 1500 * share);
        const right = await inBox(page, id, layer).evaluate((one) => parseFloat(getComputedStyle(one).clipPath.split(" ")[1]!));
        expect(100 - right).toBeCloseTo(100 * ease(share), 0);
        await expect(inBox(page, id, curve)).toHaveAttribute("d", path!);
      }
    }
    await finish(page);
    await expect(inBox(page, "line", ".recharts-line")).toHaveCSS("clip-path", "none");
  });

  test("dots of a line stand from the start, and its labels wait for the end", async ({ page, visit }) => {
    await visit("chart-geometry/Curves");
    await hold(page, 150);
    expect(await inBox(page, "labels", ".recharts-line-dot").evaluateAll((all) => all.every((one) => getComputedStyle(one).visibility === "visible"))).toBe(true);
    const labels = inBox(page, "labels", ".recharts-label");
    for (const time of [150, 1350]) {
      await hold(page, time);
      expect(await labels.evaluateAll((all) => all.map((one) => getComputedStyle(one).visibility))).toEqual(Array(6).fill("hidden"));
    }
    await finish(page);
    expect(await labels.evaluateAll((all) => all.map((one) => getComputedStyle(one).visibility))).toEqual(Array(6).fill("visible"));
  });

  test("bars grow from the line of zero", async ({ page, visit }) => {
    await visit("chart-geometry/Bars");
    const rects = (id: string) => inBox(page, id, ".recharts-rectangle").evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ top, bottom, left, right }) => ({ top, bottom, left, right })));
    await finish(page);
    const [up, across] = [await rects("negative"), await rects("upright")];
    await visit("chart-geometry/Bars");
    await hold(page, 0);
    for (const id of ["negative", "upright"]) for (const { top, bottom, left, right } of await rects(id)) expect(Math.min(bottom - top, right - left)).toBeCloseTo(0, 0);
    for (const share of [0.02, 0.2, 0.6]) {
      await hold(page, 400 * share);
      const [now, side] = [await rects("negative"), await rects("upright")];
      now.forEach((bar, at) => {
        expect(bar.bottom - bar.top).toBeCloseTo((up[at]!.bottom - up[at]!.top) * ease(share), 0);
        if (at === 1) expect(bar.top).toBeCloseTo(up[at]!.top, 0);
        else expect(bar.bottom).toBeCloseTo(up[at]!.bottom, 0);
      });
      side.forEach((bar, at) => {
        expect(bar.right - bar.left).toBeCloseTo((across[at]!.right - across[at]!.left) * ease(share), 0);
        expect(bar.left).toBeCloseTo(across[at]!.left, 0);
      });
    }
  });

  test("new values move the bars from where they are", async ({ page, visit }) => {
    await visit("chart-tooltip/Picked");
    await finish(page);
    const heights = () => page.locator(".recharts-rectangle").evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
    const before = await heights();
    await page.getByRole("button", { name: "Views" }).click();
    await hold(page, 0);
    (await heights()).forEach((height, at) => expect(height).toBeCloseTo(before[at]!, 0));
    await hold(page, 200);
    const middle = await heights();
    await finish(page);
    const after = await heights();
    middle.forEach((height, at) => expect(height).toBeCloseTo(before[at]! + (after[at]! - before[at]!) * ease(0.5), 0));
    expect(after[0]).toBeLessThan(before[0]! / 2);
  });

  test("labels of bars wait for the end, and new rows grow beside the old ones", async ({ page, visit }) => {
    await visit("chart-rest/More");
    const labels = page.locator(".recharts-label");
    const seen = () => labels.evaluateAll((all) => all.map((one) => getComputedStyle(one).visibility));
    const bars = () => page.locator(".recharts-rectangle").evaluateAll((all) => all.map((bar) => bar.getBoundingClientRect().height));
    await hold(page, 200);
    expect(await seen()).toEqual(["hidden", "hidden"]);
    await finish(page);
    expect(await seen()).toEqual(["visible", "visible"]);
    await page.getByRole("button", { name: "More" }).click();
    await hold(page, 200);
    const middle = await bars();
    await finish(page);
    const end = await bars();
    expect(end).toHaveLength(6);
    for (const at of [2, 3, 4, 5]) expect(middle[at]).toBeCloseTo(end[at]! * ease(0.5), 0);
    await expect(labels).toHaveText(["200", "100", "300", "250", "400", "280"]);
  });

  test("the tooltip glides to the next row and opens in its place", async ({ page, visit }) => {
    await visit("chart-rest/Kinds");
    await finish(page);
    const chart = page.locator("[data-slot=chart]").nth(1);
    const area = (await chart.getByRole("application").boundingBox())!;
    const pane = chart.getByRole("status", { includeHidden: true });
    const gliding = () => pane.evaluate((one) => one.getAnimations().filter((animation) => (animation as CSSTransition).transitionProperty === "translate").length);
    await page.mouse.move(area.x + area.width * 0.25, area.y + 20);
    await expect(pane).toBeVisible();
    expect(await gliding()).toBe(0);
    const from = (await pane.boundingBox())!.x;
    await page.mouse.move(area.x + area.width * 0.42, area.y + 20);
    await expect.poll(gliding).toBe(1);
    await hold(page, 0);
    expect((await pane.boundingBox())!.x).toBeCloseTo(from, 0);
    await finish(page);
    expect((await pane.boundingBox())!.x - from).toBeCloseTo(area.width / 6, 0);
  });

  test("nothing moves with reduced motion or on paper", async ({ page, visit }) => {
    const moving = () => page.evaluate(() => document.getAnimations().length);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit("chart-geometry/Bars");
    expect(await moving()).toBe(0);
    await visit("chart-geometry/Curves");
    expect(await moving()).toBe(0);
    await page.emulateMedia({ reducedMotion: "no-preference", media: "print" });
    await page.reload();
    expect(await moving()).toBe(0);
    await expect(inBox(page, "labels", ".recharts-label").first()).toBeVisible();
    await expect(inBox(page, "line", ".recharts-line")).toHaveCSS("clip-path", "none");
  });
});
