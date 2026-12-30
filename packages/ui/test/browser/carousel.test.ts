import { type Page } from "@playwright/test";
import type { CarouselApi } from "../../src/lib/carousel.ts";
import { expect, test } from "./support.ts";

const next = (page: Page) => page.getByRole("button", { name: "Next slide" });
const previous = (page: Page) => page.getByRole("button", { name: "Previous slide" });
const content = (page: Page) => page.locator("[data-slot=carousel-content]");

const shown = (page: Page) =>
  content(page).evaluate((view) => {
    const frame = view.getBoundingClientRect();
    return [...view.querySelectorAll("[data-slot=carousel-item] > div")].flatMap((slide, index) => {
      const box = slide.getBoundingClientRect();
      const inside = (from: number, to: number, start: number, end: number) => from >= start - 1 && to <= end + 1;
      return inside(box.left, box.right, frame.left, frame.right) && inside(box.top, box.bottom, frame.top, frame.bottom) ? [index + 1] : [];
    });
  });
const expectSlide = (page: Page, number: number) => expect.poll(() => shown(page), { intervals: [100], timeout: 4_000 }).toEqual([number]);

const drag = async (page: Page, x: number, y = 0) => {
  const { x: left, y: top, width, height } = (await content(page).boundingBox())!;
  const [startX, startY] = [left + (width - x) / 2, top + (height - y) / 2];
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  for (let step = 1; step <= 5; step++) await page.mouse.move(startX + (x * step) / 5, startY + (y * step) / 5);
  await page.mouse.up();
};

test("the buttons move by one slide and are disabled at the ends", async ({ page, visit }) => {
  await visit("carousel/Basic");
  await expectSlide(page, 1);
  await expect(previous(page)).toBeDisabled();
  for (const number of [2, 3, 4, 5]) {
    await next(page).click();
    await expectSlide(page, number);
  }
  await expect(next(page)).toBeDisabled();
  await previous(page).click();
  await expectSlide(page, 4);
  await expect(next(page)).toBeEnabled();
});

test("the arrow keys move it", async ({ page, visit }) => {
  await visit("carousel/Basic");
  await next(page).focus();
  await page.keyboard.press("ArrowRight");
  await expectSlide(page, 2);
  await page.keyboard.press("ArrowLeft");
  await expectSlide(page, 1);
});

test("a drag moves it by one slide, and does not follow the link under the pointer", async ({ page, visit }) => {
  await visit("carousel/Basic");
  await drag(page, -200);
  await expectSlide(page, 2);
  await drag(page, 200);
  await expectSlide(page, 1);
  expect(new URL(page.url()).hash).toBe("");
});

test("a drag past the start comes back", async ({ page, visit }) => {
  await visit("carousel/Basic");
  await drag(page, 200);
  await expectSlide(page, 1);
});

test("a loop goes from the last slide to the first and back", async ({ page, visit }) => {
  await visit("carousel/Loop");
  await expect(previous(page)).toBeEnabled();
  await previous(page).click();
  await expectSlide(page, 5);
  await next(page).click();
  await expectSlide(page, 1);
  await drag(page, 200);
  await expectSlide(page, 5);
});

test("a vertical carousel moves and is dragged up and down", async ({ page, visit }) => {
  await visit("carousel/Vertical");
  await expectSlide(page, 1);
  await next(page).click();
  await expectSlide(page, 2);
  await drag(page, 0, -90);
  await expectSlide(page, 3);
});

test("it swings past its slide and comes back when a frame falls right on it", async ({ page, visit }) => {
  await visit("carousel/Held");
  const [landed, off] = await content(page).evaluate((view) => {
    const api = (globalThis as unknown as { calls: { api: [CarouselApi][] } }).calls.api[0]![0];
    const { scrollBody: body, location, target, offsetLocation } = api.internalEngine();
    const pace = 1000 / 60;
    let frames: FrameRequestCallback[] = [];
    let [now, rest, landed] = [1000, 0, false];
    window.requestAnimationFrame = (run) => frames.push(run);
    window.cancelAnimationFrame = () => void (frames = []);
    api.scrollTo(2);
    body.useDuration(15).useFriction(0.7);
    for (let at = 0; at < 2000 && frames.length; at += 1) {
      const gap = target.get() - location.get();
      const step = (body.velocity() + gap / 15) * 0.7;
      const share: number = at && !landed && gap / step > 0 && gap / step < 1 ? gap / step : 0;
      if (at) now += pace * (1 + share) - rest + 1e-6;
      rest = pace * share;
      frames.shift()!(now);
      landed ||= share > 0 && Math.abs(offsetLocation.get() - target.get()) < 0.001;
    }
    return [landed, new DOMMatrix((view.firstElementChild as HTMLElement).style.transform).e - target.get(), frames.length] as const;
  });
  expect(landed).toBe(true);
  expect(Math.abs(off)).toBeLessThan(0.01);
});

test("right to left", async ({ page, visit }) => {
  await visit("carousel/Rtl");
  await expectSlide(page, 1);
  const [view, back, on] = [await content(page).boundingBox(), await previous(page).boundingBox(), await next(page).boundingBox()];
  expect(back!.x).toBeGreaterThan(view!.x + view!.width);
  expect(on!.x + on!.width).toBeLessThan(view!.x);
  await next(page).click();
  await expectSlide(page, 2);
  await drag(page, 200);
  await expectSlide(page, 3);
});

test("it measures again when its width changes", async ({ page, visit }) => {
  await visit("carousel/Basic");
  await next(page).click();
  await expectSlide(page, 2);
  await page.locator("[data-slot=carousel]").evaluate((element: HTMLElement) => (element.style.width = "200px"));
  await expectSlide(page, 2);
  await next(page).click();
  await expectSlide(page, 3);
});

test("the page follows and moves it through the api", async ({ page, visit, calls }) => {
  await visit("carousel/Api");
  await expect(page.getByRole("status")).toHaveText("1");
  await page.getByRole("button", { name: "Fourth" }).click();
  await expectSlide(page, 4);
  await expect(page.getByRole("status")).toHaveText("4");
  expect(await calls("select")).toEqual([[4]]);
});

test("autoplay moves it until somebody takes hold of it", async ({ page, visit, calls }) => {
  await visit("carousel/Autoplay");
  await expect.poll(async () => (await calls("select")).slice(0, 2), { timeout: 5_000 }).toEqual([[2], [3]]);
  await drag(page, 100);
  const moves = await calls("select");
  await page.waitForTimeout(2500);
  expect(await calls("select")).toEqual(moves);
});

test("autoplay goes on after a drag when it is told to", async ({ page, visit, calls }) => {
  await visit("carousel/AutoplayGoesOn");
  await expect.poll(async () => (await calls("select")).length, { timeout: 5_000 }).toBeGreaterThan(0);
  await drag(page, 100);
  const moves = (await calls("select")).length;
  await expect.poll(async () => (await calls("select")).length, { timeout: 5_000 }).toBeGreaterThan(moves);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true });

  test("a swipe moves it, and a swipe along the page does not", async ({ page, visit, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium can be told to touch");
    await visit("carousel/Basic");
    const client = await page.context().newCDPSession(page);
    const { x, y, width, height } = (await content(page).boundingBox())!;
    const [startX, startY] = [x + width * 0.8, y + height / 2];
    const swipe = async (byX: number, byY: number) => {
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: startX, y: startY }] });
      for (let step = 1; step <= 5; step++) await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: startX + (byX * step) / 5, y: startY + (byY * step) / 5 }] });
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await swipe(-200, 0);
    await expectSlide(page, 2);
    await swipe(-20, -100);
    await page.waitForTimeout(300);
    expect(await shown(page)).toEqual([2]);
  });
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("the slides scroll and snap", async ({ page }) => {
    await page.goto("/carousel/Basic/");
    await expect(content(page)).toHaveCSS("overflow-x", "auto");
    await expect(content(page)).toHaveCSS("scroll-snap-type", "both mandatory");
  });
});
