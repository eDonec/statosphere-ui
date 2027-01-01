import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const card = (page: Page): Locator => page.locator("[data-slot=hover-card-content]");
const link = (page: Page): Locator => page.locator("[data-slot=hover-card-trigger]");
const wait = (page: Page, from: string): Promise<number> =>
  page.evaluate(async (from) => {
    const popup = document.querySelector<HTMLElement>("[data-slot=hover-card-content]")!;
    const start = performance.now();
    const done = new Promise((resolve) => popup.addEventListener("beforetoggle", resolve, { once: true }));
    (document.querySelector(from) ?? document.body).dispatchEvent(new PointerEvent(from === "body" ? "pointermove" : "pointerover", { bubbles: true, pointerType: "mouse", clientX: 1000, clientY: 650 }));
    await done;
    return performance.now() - start;
  }, from);

test.describe("Hover Card", () => {
  test("opens on hover, stays while the pointer is on it and closes when it leaves", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    await expect(link(page)).toHaveAttribute("href", "#there");
    await expect(card(page)).toBeHidden();
    await link(page).hover();
    await expect(card(page)).toBeVisible();
    const box = (await card(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(100);
    await expect(card(page)).toBeVisible();
    await page.mouse.move(1000, 650);
    await expect(card(page)).toBeHidden();
  });

  for (const silent of [false, true])
    test(`stays closed when a pointer that came to its link before the script leaves before the delay is over${silent ? ", also when only its move is told, as in Firefox" : ""}`, async ({ page }) => {
      let arrive = (): void => {};
      const here = new Promise<void>((done) => (arrive = done));
      await page.route("**/*.js", async (route) => {
        await here;
        await route.continue();
      });
      await page.addInitScript(() => {
        const real = window.setTimeout;
        Object.assign(window, { waits: [], setTimeout: (run: () => void, wait = 0) => ((window as unknown as { waits: number[] }).waits.push(wait), real(run, wait)) });
      });
      if (silent)
        await page.addInitScript(() => {
          for (const type of ["pointerover", "pointerenter", "pointerout", "pointerleave"]) addEventListener(type, (event) => event.stopImmediatePropagation(), true);
        });
      await page.goto("/hover-card/Default/", { waitUntil: "commit" });
      await link(page).hover();
      arrive();
      await page.waitForFunction(() => (window as unknown as { waits: number[] }).waits.includes(600));
      await page.mouse.move(1000, 650);
      const opened = await page.evaluate(() => new Promise((done) => {
        addEventListener("toggle", () => done(true), true);
        setTimeout(() => done(false), 900);
      }));
      expect(opened).toBe(false);
      await expect(card(page)).toBeHidden();
    });

  test("opens under a pointer that came to its link before the script", async ({ page }) => {
    let arrive = (): void => {};
    const here = new Promise<void>((done) => (arrive = done));
    await page.route("**/*.js", async (route) => {
      await here;
      await route.continue();
    });
    await page.goto("/hover-card/Basic/", { waitUntil: "commit" });
    await link(page).hover();
    arrive();
    await expect(card(page)).toBeVisible();
    await page.mouse.move(1000, 650);
    await expect(card(page)).toBeHidden();
  });

  test("a pointer on its way to the card may cross the gap, and one that turns away or stops closes it", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    const paths = await page.evaluate(async () => {
      const link = document.querySelector<HTMLElement>("[data-slot=hover-card-trigger]")!;
      const popup = document.querySelector<HTMLElement>("[data-slot=hover-card-content]")!;
      const send = (to: Element, type: string, clientX: number, clientY: number) => to.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: "mouse", clientX, clientY }));
      const open = () => popup.matches(":popover-open");
      const from = link.getBoundingClientRect();
      const x = from.left + from.width / 2;
      const start = () => {
        send(link, "pointerover", x, from.bottom - 2);
        send(link, "pointermove", x, from.bottom - 2);
      };
      start();
      send(document.body, "pointermove", x + 1, from.bottom + 1);
      const crossing = open();
      send(popup, "pointermove", x + 1, from.bottom + 10);
      await new Promise((done) => setTimeout(done, 80));
      const landed = open();
      send(document.body, "pointermove", x + 600, from.bottom + 300);
      const left = open();
      start();
      send(document.body, "pointermove", x, from.top - 20);
      const away = open();
      start();
      send(document.body, "pointermove", x + 1, from.bottom + 1);
      await new Promise((done) => setTimeout(done, 80));
      return { crossing, landed, left, away, stopped: open() };
    });
    expect(paths).toEqual({ crossing: true, landed: true, left: false, away: false, stopped: false });
  });

  test("opens on focus, keeps it while the focus is inside and closes after", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    await link(page).focus();
    await expect(card(page)).toBeVisible();
    await page.getByRole("link", { name: "Inside" }).focus();
    await expect(card(page)).toBeVisible();
    await page.getByRole("button", { name: "Else" }).focus();
    await expect(card(page)).toBeHidden();
  });

  test("waits 600 ms to open and 300 ms to close", async ({ page, visit }) => {
    await visit("hover-card/Default");
    expect(await wait(page, "[data-slot=hover-card-trigger]")).toBeGreaterThanOrEqual(595);
    await expect(card(page)).toBeVisible();
    expect(await wait(page, "body")).toBeGreaterThanOrEqual(295);
    await expect(card(page)).toBeHidden();
  });

  test("Escape and a press outside close it", async ({ page, visit }) => {
    await visit("hover-card/Basic");
    await link(page).hover();
    await expect(card(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card(page)).toBeHidden();
    await link(page).hover({ position: { x: 5, y: 5 } });
    await page.mouse.move(1000, 650);
    await link(page).hover();
    await expect(card(page)).toBeVisible();
    await visit("hover-card/Opened");
    await expect(card(page)).toBeVisible();
    await page.mouse.move(900, 600);
    await page.waitForTimeout(400);
    await expect(card(page)).toBeVisible();
    await page.mouse.click(1000, 650);
    await expect(card(page)).toBeHidden();
  });

  test("stands at the line of a wrapped link that is hovered, and at the last one on focus", async ({ page, visit }) => {
    await visit("hover-card/Lines");
    const lines = await link(page).evaluate((element) => [...element.getClientRects()].map(({ x, y, width, height }) => ({ x, y, width, height })));
    expect(lines.length).toBeGreaterThan(2);
    for (const line of [lines[1]!, lines[0]!, undefined]) {
      if (line) await page.mouse.move(line.x + line.width / 2, line.y + line.height / 2);
      else await link(page).focus();
      await expect(card(page)).toBeVisible();
      const [at, to] = [line ?? lines.at(-1)!, (await card(page).boundingBox())!];
      expect(Math.abs(to.y - at.y - at.height - 5)).toBeLessThan(1);
      expect(Math.abs(to.x + to.width / 2 - at.x - at.width / 2)).toBeLessThan(1);
      await page.mouse.move(1000, 650);
      if (line) await expect(card(page)).toBeHidden();
    }
  });

  test("a card in a card keeps the outer one open, and leaving both closes both", async ({ page, visit }) => {
    await visit("hover-card/Nested");
    const [outer, inner] = [card(page).first(), card(page).last()];
    await page.getByRole("link", { name: "Outer" }).hover();
    await expect(outer).toBeVisible();
    await page.getByRole("link", { name: "Inner" }).hover();
    await expect(inner).toBeVisible();
    await page.getByText("Deep").hover();
    await page.waitForTimeout(100);
    await expect(inner).toBeVisible();
    await expect(outer).toBeVisible();
    await page.mouse.click((await inner.boundingBox())!.x + 5, (await inner.boundingBox())!.y + 5);
    await expect(outer).toBeVisible();
    await page.mouse.move(1000, 650);
    await expect(inner).toBeHidden();
    await expect(outer).toBeHidden();
  });

  test("a second trigger takes the open card over at once", async ({ page, visit }) => {
    await visit("hover-card/Several");
    const [one, two] = [page.getByRole("link", { name: "One" }), page.getByRole("link", { name: "Two" })];
    await one.focus();
    await expect(card(page)).toBeVisible();
    await two.focus();
    await expect(card(page)).toBeVisible();
    await expect(two).toHaveAttribute("data-popup-open", "");
    await expect(one).not.toHaveAttribute("data-popup-open");
    await page.keyboard.press("Escape");
    await expect(card(page)).toBeHidden();
    await one.focus();
    await expect(card(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(card(page)).toBeHidden();
    await one.hover();
    await expect(card(page)).toBeVisible();
    const open = await two.evaluate((element) => {
      element.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }));
      return [...document.querySelectorAll("[data-popup-open]")].map((trigger) => trigger.textContent);
    });
    expect(open).toEqual(["Two"]);
  });

  test("stands at its side with the offsets", async ({ page, visit }) => {
    await visit("hover-card/Default");
    await link(page).hover();
    await expect(card(page)).toBeVisible();
    await settled(page);
    const [from, to] = [(await link(page).boundingBox())!, (await card(page).boundingBox())!];
    expect(to.x - from.x - from.width).toBeCloseTo(10, 0);
    expect(to.y).toBeCloseTo(from.y, 0);
  });
});

test("forwards props, class and style to every part", async ({ page, visit }) => {
  await visit("hover-card/Forwarded");
  for (const id of ["trigger", "content"]) {
    await expect(page.getByTestId(id)).toHaveAttribute("lang", "fr");
    await expect(page.getByTestId(id)).toHaveCSS("color", "rgb(0, 128, 0)");
    await expect(page.getByTestId(id)).toHaveClass(/\bauthor\b/);
  }
  await expect(page.getByTestId("content")).toHaveAttribute("id", "own");
  await page.getByTestId("trigger").hover();
  await expect(page.getByTestId("content")).toBeVisible();
});
