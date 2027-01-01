import { type Locator, type Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const SIZE = 200;
const CONTENT = 1000;
const RANGE = CONTENT - SIZE;
const SCROLLING = 500;

const root = (page: Page) => page.getByTestId("root");
const viewport = (page: Page) => page.locator("[data-slot=scroll-area-viewport]").first();
const bar = (page: Page, orientation: "vertical" | "horizontal") => page.locator(`[data-slot=scroll-area-scrollbar][data-orientation=${orientation}]`);
const thumb = (page: Page, orientation: "vertical" | "horizontal") => bar(page, orientation).locator("[data-slot=scroll-area-thumb]");

const scroll = (page: Page, to: { scrollTop?: number; scrollLeft?: number }) =>
  viewport(page).evaluate(async (element, position) => {
    Object.assign(element, position);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, to);
const position = (page: Page) => viewport(page).evaluate(({ scrollTop, scrollLeft }) => ({ scrollTop, scrollLeft }));
const variable = (locator: Locator, name: string) => locator.evaluate((element, property) => getComputedStyle(element).getPropertyValue(property), name);

const expectEdges = async (locator: Locator, edges: Record<string, boolean>) => {
  for (const [name, on] of Object.entries(edges)) await expect(locator, name).toHaveAttribute(`data-${name}`, on ? "" : /never/, { timeout: on ? 2_000 : 1 }).catch(async (error) => {
    if (on || (await locator.getAttribute(`data-${name}`)) !== null) throw error;
  });
};

const wheel = (page: Page, orientation: "vertical" | "horizontal", delta: { deltaX?: number; deltaY?: number }) =>
  bar(page, orientation).evaluate((element, init) => {
    const event = new WheelEvent("wheel", { bubbles: true, cancelable: true, ...init });
    element.dispatchEvent(event);
    return event.defaultPrevented;
  }, delta);

test.describe("data-scrolling attribute", () => {
  test("marks the root, the viewport, and the bar and thumb of the direction, for half a second", async ({ page, visit }) => {
    await page.clock.install();
    await visit("scroll-area/Both");
    const parts = [root(page), viewport(page), bar(page, "vertical"), thumb(page, "vertical"), bar(page, "horizontal"), thumb(page, "horizontal")];
    const expectScrolling = async (on: boolean[]) => {
      for (const [index, part] of parts.entries()) expect(await part.getAttribute("data-scrolling"), `${index}`).toBe(on[index] ? "" : null);
    };
    const start = async (to: { scrollTop?: number; scrollLeft?: number }) => {
      await viewport(page).dispatchEvent("pointerenter");
      await viewport(page).evaluate((element, position) => {
        const done = new Promise((resolve) => element.addEventListener("scroll", resolve, { once: true }));
        Object.assign(element, position);
        return done;
      }, to);
    };
    await page.clock.pauseAt(Date.now() + 60_000);
    await expectScrolling([false, false, false, false, false, false]);
    await start({ scrollTop: 1 });
    await expectScrolling([true, true, true, true, false, false]);
    await page.clock.runFor(SCROLLING - 1);
    await expectScrolling([true, true, true, true, false, false]);
    await start({ scrollLeft: 1 });
    await page.clock.runFor(1);
    await expectScrolling([true, true, false, false, true, true]);
    await page.clock.runFor(SCROLLING - 2);
    await expectScrolling([true, true, false, false, true, true]);
    await page.clock.runFor(1);
    await expectScrolling([false, false, false, false, false, false]);
  });

  test("a scroll that the user did not start marks nothing", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    await scroll(page, { scrollTop: 100 });
    expect(await root(page).getAttribute("data-scrolling")).toBeNull();
  });
});

test.describe("sizing", () => {
  test("recomputes thumb size when becoming visible without requiring scroll", async ({ page, visit }) => {
    await visit("scroll-area/Hidden");
    await page.getByRole("button", { name: "Show" }).click();
    await expect.poll(() => thumb(page, "vertical").evaluate((element) => element.getBoundingClientRect().height)).toBeCloseTo((198 * SIZE) / CONTENT, 1);
  });

  test("shows scrollbars once they are measured", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    for (const name of ["vertical", "horizontal"] as const) {
      await expect(bar(page, name)).toBeVisible();
      await expect(thumb(page, name)).toBeVisible();
    }
  });

  test("keepMounted shows a scrollbar that has nothing to scroll", async ({ page, visit }) => {
    await visit("scroll-area/Kept");
    await expect(bar(page, "horizontal")).toBeVisible();
    await expect(thumb(page, "horizontal")).toBeVisible();
    await expect(bar(page, "vertical")).toBeHidden();
  });

  test("recomputes corner size when content starts overflowing", async ({ page, visit }) => {
    await visit("scroll-area/Late");
    const corner = page.locator("[data-scroll-corner]");
    await expect(corner).toBeHidden();
    await page.getByRole("button", { name: "Show" }).click();
    await expect(corner).toHaveCSS("width", "11px");
    await expect(corner).toHaveCSS("height", "13px");
  });

  for (const [name, file, room] of [
    ["should correctly set thumb height and width based on scrollable content", "Both", SIZE - 2],
    ["accounts for scrollbar padding", "Padding", SIZE - 16],
    ["accounts for scrollbar margin", "Margin", SIZE - 2],
    ["accounts for thumb margin", "ThumbMargin", SIZE - 2 - 16],
  ] as const) {
    test(name, async ({ page, visit }) => {
      await visit(`scroll-area/${file}`);
      for (const [orientation, property] of [["vertical", "--scroll-area-thumb-height"], ["horizontal", "--scroll-area-thumb-width"]] as const) {
        const track = await bar(page, orientation).evaluate((element: HTMLElement, name) => (name === "vertical" ? element.offsetHeight : element.offsetWidth), orientation);
        expect(parseFloat(await variable(thumb(page, orientation), property))).toBeCloseTo((Math.min(room, track) * SIZE) / CONTENT, 3);
      }
    });
  }

  test("should not add padding for overlay scrollbars", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    for (const property of ["padding-left", "padding-right", "padding-bottom"]) await expect(page.getByTestId("content")).toHaveCSS(property, "0px");
    expect(await viewport(page).evaluate((element) => [element.clientWidth, element.clientHeight])).toEqual([SIZE, SIZE]);
  });

  test("should apply correct corner size when both scrollbars are present", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    const corner = page.locator("[data-scroll-corner]");
    expect(await variable(corner, "--scroll-area-corner-width")).toBe("10px");
    expect(await variable(corner, "--scroll-area-corner-height")).toBe("10px");
  });
});

test.describe("overflow data attributes", () => {
  const all = { "has-overflow-x": true, "has-overflow-y": true };

  test("applies data attributes on root, viewport and scrollbars based on overflow and edges", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    const parts = [root(page), viewport(page), bar(page, "vertical"), bar(page, "horizontal")];
    for (const part of parts) await expectEdges(part, { ...all, "overflow-x-start": false, "overflow-x-end": true, "overflow-y-start": false, "overflow-y-end": true });
    await scroll(page, { scrollTop: RANGE / 2, scrollLeft: RANGE / 2 });
    for (const part of parts) await expectEdges(part, { ...all, "overflow-x-start": true, "overflow-x-end": true, "overflow-y-start": true, "overflow-y-end": true });
    await scroll(page, { scrollTop: RANGE, scrollLeft: RANGE });
    for (const part of parts) await expectEdges(part, { ...all, "overflow-x-start": true, "overflow-x-end": false, "overflow-y-start": true, "overflow-y-end": false });
  });

  test("treats near-edge scroll offsets as fully scrolled", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    await scroll(page, { scrollTop: RANGE - 0.5, scrollLeft: RANGE - 0.5 });
    await expectEdges(root(page), { "overflow-x-start": true, "overflow-x-end": false, "overflow-y-start": true, "overflow-y-end": false });
  });

  test("respects overflowEdgeThreshold and exposes scroll metrics", async ({ page, visit }) => {
    await visit("scroll-area/Edges");
    await scroll(page, { scrollLeft: 15, scrollTop: 7 });
    await expectEdges(viewport(page), { "overflow-x-start": false, "overflow-y-start": true });
    await scroll(page, { scrollLeft: 35 });
    await expectEdges(viewport(page), { "overflow-x-start": true });
    expect(await variable(viewport(page), "--scroll-area-overflow-x-start")).toBe("35px");
    expect(await variable(viewport(page), "--scroll-area-overflow-x-end")).toBe(`${RANGE - 35}px`);
  });

  test("applies numeric overflowEdgeThreshold to every edge", async ({ page, visit }) => {
    await visit("scroll-area/EveryEdge");
    await scroll(page, { scrollLeft: 15, scrollTop: 15 });
    await expectEdges(viewport(page), { "overflow-x-start": false, "overflow-y-start": false, "overflow-x-end": true, "overflow-y-end": true });
    await scroll(page, { scrollLeft: RANGE - 15, scrollTop: RANGE - 15 });
    await expectEdges(viewport(page), { "overflow-x-start": true, "overflow-y-start": true, "overflow-x-end": false, "overflow-y-end": false });
  });

  test("does not add state attributes when content does not overflow", async ({ page, visit }) => {
    await visit("scroll-area/Kept");
    for (const part of [root(page), viewport(page), bar(page, "vertical"), bar(page, "horizontal")]) {
      await expectEdges(part, { "has-overflow-x": false, "has-overflow-y": false, "overflow-x-start": false, "overflow-x-end": false, "overflow-y-start": false, "overflow-y-end": false });
    }
    await expect(viewport(page)).toHaveAttribute("tabindex", "-1");
  });

  test("measures content mounted after the viewport initial measurement", async ({ page, visit }) => {
    await visit("scroll-area/Late");
    await expectEdges(root(page), { "has-overflow-x": false, "has-overflow-y": false });
    await expect(viewport(page)).toHaveAttribute("tabindex", "-1");
    await page.getByRole("button", { name: "Show" }).click();
    await expect(viewport(page)).toHaveAttribute("tabindex", "0");
    await expectEdges(root(page), all);
  });

  test("correctly handles RTL", async ({ page, visit }) => {
    await visit("scroll-area/Rtl");
    await expectEdges(root(page), { "has-overflow-x": true, "overflow-x-start": false, "overflow-x-end": true });
    const box = async () => ({ bar: (await bar(page, "horizontal").boundingBox())!, thumb: (await thumb(page, "horizontal").boundingBox())! });
    const first = await box();
    expect(first.thumb.x + first.thumb.width).toBeCloseTo(first.bar.x + first.bar.width - 1, 0);
    await scroll(page, { scrollLeft: -RANGE / 2 });
    await expectEdges(root(page), { "overflow-x-start": true, "overflow-x-end": true });
    await scroll(page, { scrollLeft: -RANGE });
    await expectEdges(root(page), { "overflow-x-start": true, "overflow-x-end": false });
    const last = await box();
    expect(last.thumb.x).toBeCloseTo(last.bar.x + 1, 0);
  });

  test("recomputes horizontal overflow edges when direction changes", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    await scroll(page, { scrollLeft: RANGE / 2 });
    await expectEdges(root(page), { "overflow-x-start": true, "overflow-x-end": true });
    await root(page).evaluate((element) => element.setAttribute("dir", "rtl"));
    await scroll(page, { scrollLeft: -RANGE });
    await expectEdges(root(page), { "overflow-x-start": true, "overflow-x-end": false });
  });

  test("a scroll area in another one keeps its own bars", async ({ page, visit }) => {
    await visit("scroll-area/Nested");
    await scroll(page, { scrollTop: RANGE });
    await expectEdges(root(page), { "overflow-y-start": true, "overflow-y-end": false });
    await expectEdges(page.getByTestId("inner"), { "overflow-y-start": false, "overflow-y-end": true });
  });
});

test.describe("the pointer", () => {
  const middle = async (locator: Locator) => {
    const { x, y, width, height } = (await locator.boundingBox())!;
    return { x: x + width / 2, y: y + height / 2 };
  };

  test("drops [data-hovering] when a mouse that was there before the script leaves and only mouseleave is told, as in Firefox", async ({ page }) => {
    let arrive = (): void => {};
    const here = new Promise<void>((done) => (arrive = done));
    await page.route("**/*.js", async (route) => {
      await here;
      await route.continue();
    });
    await page.addInitScript(() => {
      for (const type of ["pointerover", "pointerenter", "pointerout", "pointerleave", "pointermove"]) addEventListener(type, (event) => event.stopImmediatePropagation(), true);
    });
    await page.goto("/scroll-area/Both/", { waitUntil: "commit" });
    await viewport(page).hover();
    arrive();
    await expect(bar(page, "vertical")).toHaveAttribute("data-hovering", "");
    await page.mouse.move(900, 700);
    await expect.poll(() => bar(page, "vertical").getAttribute("data-hovering")).toBeNull();
  });

  test("adds [data-hovering] to the bars while a mouse is over the area", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    await page.mouse.move(900, 700);
    expect(await bar(page, "vertical").getAttribute("data-hovering")).toBeNull();
    await viewport(page).hover();
    await expect(bar(page, "vertical")).toHaveAttribute("data-hovering", "");
    await expect(bar(page, "horizontal")).toHaveAttribute("data-hovering", "");
    await page.mouse.move(900, 700);
    await expect.poll(() => bar(page, "vertical").getAttribute("data-hovering")).toBeNull();
    await root(page).dispatchEvent("pointerover", { pointerType: "touch" });
    expect(await bar(page, "vertical").getAttribute("data-hovering")).toBeNull();
  });

  test("a press on the thumb does not move it, and a drag does", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    const { x, y } = await middle(thumb(page, "vertical"));
    await page.mouse.move(x, y);
    await page.mouse.down();
    expect((await position(page)).scrollTop).toBe(0);
    await page.mouse.move(x, y + 79.2);
    await expect(bar(page, "vertical")).toHaveAttribute("data-scrolling", "");
    expect((await position(page)).scrollTop).toBeCloseTo((RANGE * 79) / 158.4, -1);
    await page.mouse.up();
    await expect.poll(() => bar(page, "vertical").getAttribute("data-scrolling")).toBeNull();
  });

  test("a press on the track moves the thumb there, marks the area as scrolling and starts a drag", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    const box = (await bar(page, "vertical").boundingBox())!;
    await page.mouse.move(box.x + 5, box.y + 100);
    await page.mouse.down();
    await expect(bar(page, "vertical")).toHaveAttribute("data-scrolling", "");
    expect((await position(page)).scrollTop).toBeCloseTo(RANGE / 2, -1);
    await expect.poll(async () => (await middle(thumb(page, "vertical"))).y).toBeCloseTo(box.y + 100, 0);
    await page.mouse.move(box.x + 5, box.y + 400);
    expect((await position(page)).scrollTop).toBe(RANGE);
    await page.mouse.up();
  });

  test("a press on the track of a right-to-left area", async ({ page, visit }) => {
    await visit("scroll-area/Rtl");
    const box = (await bar(page, "horizontal").boundingBox())!;
    await page.mouse.click(box.x + 50, box.y + 5);
    await expect.poll(async () => (await middle(thumb(page, "horizontal"))).x).toBeCloseTo(box.x + 50, 0);
    expect((await position(page)).scrollLeft).toBeLessThan(-RANGE / 2);
  });

  test("a cancelled pointer ends the drag of the track", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    const box = (await bar(page, "vertical").boundingBox())!;
    await page.mouse.move(box.x + 5, box.y + 100);
    await page.mouse.down();
    const { scrollTop } = await position(page);
    await bar(page, "vertical").dispatchEvent("pointercancel");
    await page.mouse.move(box.x + 5, box.y + 160);
    expect((await position(page)).scrollTop).toBe(scrollTop);
    await page.mouse.up();
  });

  test("the scroll event of a cancelled drag does not mark the area again", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    const { x, y } = await middle(viewport(page));
    await page.mouse.move(x, y);
    const at = await middle(thumb(page, "vertical"));
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    const marks = await thumb(page, "vertical").evaluate(async (element, { x, y }) => {
      const area = element.closest("[data-testid=root]")!;
      const view = area.querySelector("[data-slot=scroll-area-viewport]")!;
      const scrolled = new Promise((done) => view.addEventListener("scroll", done, { once: true }));
      element.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, cancelable: true, clientX: x, clientY: y + 20 }));
      const during = area.hasAttribute("data-scrolling");
      element.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
      const cancelled = area.hasAttribute("data-scrolling");
      await scrolled;
      return [during, cancelled, area.hasAttribute("data-scrolling")];
    }, at);
    expect(marks).toEqual([true, false, false]);
    await page.mouse.up();
  });

  for (const orientation of ["vertical", "horizontal"] as const) {
    test(`clears ${orientation} scrolling state on pointer cancel`, async ({ page, visit }) => {
      await visit("scroll-area/Both");
      const { x, y } = await middle(thumb(page, orientation));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(orientation === "vertical" ? x : x + 20, orientation === "vertical" ? y + 20 : y);
      await expect(bar(page, orientation)).toHaveAttribute("data-scrolling", "");
      await thumb(page, orientation).dispatchEvent("pointercancel", { bubbles: true });
      expect(await bar(page, orientation).getAttribute("data-scrolling")).toBeNull();
      await page.mouse.up();
    });
  }
});

test.describe("wheel", () => {
  test("allows horizontal scrolling away from the RTL start edge", async ({ page, visit }) => {
    await visit("scroll-area/Rtl");
    await wheel(page, "horizontal", { deltaX: -50 });
    expect((await position(page)).scrollLeft).toBe(-50);
  });

  for (const [name, file, orientation, axis, steps] of [
    ["clamps horizontal LTR wheel scrolling at both edges", "Both", "horizontal", "X", [[0, -50, 0], [790, 50, 800], [800, 50, 800]]],
    ["clamps horizontal RTL wheel scrolling at both edges", "Rtl", "horizontal", "X", [[0, 50, 0], [-100, 50, -50], [-790, -50, -800], [-800, -50, -800], [-10, 50, 0]]],
    ["clamps vertical wheel scrolling at both edges", "Both", "vertical", "Y", [[0, -50, 0], [790, 50, 800], [800, 50, 800]]],
  ] as const) {
    test(name, async ({ page, visit }) => {
      await visit(`scroll-area/${file}`);
      const property = axis === "X" ? "scrollLeft" : "scrollTop";
      for (const [from, delta, to] of steps) {
        await scroll(page, { [property]: from });
        await wheel(page, orientation, { [`delta${axis}`]: delta });
        expect((await position(page))[property]).toBe(to);
      }
    });
  }

  test("preventDefaults only when it consumes the scroll, allowing chaining at edges", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    for (const [scrollTop, deltaY, consumed] of [[400, 50, true], [800, 50, false], [0, -50, false]] as const) {
      await scroll(page, { scrollTop });
      expect(await wheel(page, "vertical", { deltaY })).toBe(consumed);
    }
  });

  test("ignores zero-delta wheel events", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    await scroll(page, { scrollTop: 400 });
    expect(await wheel(page, "vertical", { deltaY: 0 })).toBe(false);
    expect((await position(page)).scrollTop).toBe(400);
    expect(await bar(page, "vertical").getAttribute("data-scrolling")).toBeNull();
  });

  for (const [orientation, delta] of [["vertical", { deltaY: 50 }], ["horizontal", { deltaX: 50 }]] as const) {
    test(`marks the scroll area as scrolling when wheeling over the ${orientation} scrollbar`, async ({ page, visit }) => {
      await visit("scroll-area/Both");
      await wheel(page, orientation, delta);
      await expect(bar(page, orientation)).toHaveAttribute("data-scrolling", "");
    });
  }

  test("does not mark the scroll area as scrolling when chaining at an edge", async ({ page, visit }) => {
    await visit("scroll-area/Both");
    await scroll(page, { scrollTop: RANGE });
    await wheel(page, "vertical", { deltaY: 50 });
    expect(await bar(page, "vertical").getAttribute("data-scrolling")).toBeNull();
  });

  test("works after the scrollbar becomes visible", async ({ page, visit }) => {
    await visit("scroll-area/Late");
    await page.getByRole("button", { name: "Show" }).click();
    await expect(bar(page, "horizontal")).toBeVisible();
    await wheel(page, "horizontal", { deltaX: 50 });
    expect((await position(page)).scrollLeft).toBe(50);
  });
});

test.describe("API", () => {
  test("forwards props, class and style to the area and the bar", async ({ page, visit }) => {
    await visit("scroll-area/Forwarded");
    for (const part of [root(page), page.getByTestId("bar")]) {
      await expect(part).toHaveAttribute("lang", "fr");
      await expect(part).toHaveCSS("color", "rgb(0, 128, 0)");
      await expect(part).toHaveClass(/\bauthor\b/);
    }
  });

  for (const file of ["RenderFunction", "RenderElement"]) {
    test(`${file}: render gives the area and the bar another element, and they work`, async ({ page, visit }) => {
      await visit(`scroll-area/${file}`);
      for (const part of [root(page), page.getByTestId("bar")]) {
        expect(await part.evaluate((element) => element.tagName)).toBe("SECTION");
        await expect(part).toHaveAttribute("data-custom", "");
        await expect(part).toHaveAttribute("lang", "fr");
        await expect(part).toHaveClass(/\bauthor\b/);
        if (file === "RenderElement") await expect(part).toHaveClass(/\bbox\b/);
      }
      await expect(root(page)).toHaveCSS("width", "200px");
      await expect(thumb(page, "horizontal")).toBeVisible();
      await wheel(page, "vertical", { deltaY: 50 });
      expect((await position(page)).scrollTop).toBe(50);
    });
  }
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("the area scrolls with the bars of the browser", async ({ page, browserName }) => {
    await page.goto("/scroll-area/Both/");
    const hidden = await viewport(page).evaluate((element) => {
      const hides = (rules: CSSRuleList): boolean =>
        [...rules].some((rule) => {
          if (rule instanceof CSSStyleRule && element.matches(rule.selectorText) && rule.style.getPropertyValue("scrollbar-width") === "none") return true;
          if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) return false;
          return "cssRules" in rule && hides(rule.cssRules as CSSRuleList);
        });
      return [...document.styleSheets].some((sheet) => hides(sheet.cssRules));
    });
    expect(hidden).toBe(false);
    if (browserName !== "firefox") await expect(viewport(page)).toHaveCSS("scrollbar-width", "auto");
    await expect(viewport(page)).toHaveCSS("overflow", "auto");
    await expect(bar(page, "vertical")).toBeHidden();
  });
});
