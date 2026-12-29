import type { Page } from "@playwright/test";
import { expect, restyle, settled, test } from "./support.ts";

const stand = async (page: Page, name: string, left: number, top: number, width: number, height: number) => {
  await restyle(
    page,
    `[data-under]{position:fixed!important;left:${left}px;top:${top}px;width:100px;height:30px;margin:0} [popover]{animation:none!important;box-sizing:border-box!important;width:${width}px!important;height:${height}px}`,
  );
  const trigger = page.getByRole("button", { name, exact: true });
  await trigger.evaluate((element) => element.setAttribute("data-under", ""));
  await trigger.click();
  await settled(page);
  const popup = page.locator("[popover]:popover-open");
  return { side: await popup.getAttribute("data-side"), box: (await popup.boundingBox())! };
};

test.describe("placing in a small window", () => {
  test.use({ viewport: { width: 800, height: 600 } });

  test("a side with less than 6 pixels to spare does not count as room", async ({ page, visit }) => {
    await visit("popover/Basic");
    const { side, box } = await stand(page, "Open Popover", 300, 400, 200, 161);
    expect(side).toBe("top");
    expect(box.y + box.height).toBeCloseTo(396, 0);
  });

  test("a side with 6 pixels to spare does", async ({ page, visit }) => {
    await visit("popover/Basic");
    const { side, box } = await stand(page, "Open Popover", 300, 400, 200, 160);
    expect(side).toBe("bottom");
    expect(box.y).toBeCloseTo(434, 0);
  });

  test("a popover goes to the right where neither above nor below has room, at the middle of its trigger", async ({ page, visit }) => {
    await visit("popover/Basic");
    const { side, box } = await stand(page, "Open Popover", 300, 285, 200, 400);
    expect(side).toBe("right");
    expect(box.x).toBeCloseTo(404, 0);
    expect(box.y + box.height / 2).toBeCloseTo(300, 0);
  });

  for (const [top, wanted] of [[287, "top"], [286, "right"]] as const)
    test(`the other side needs 7 pixels to spare: with ${top - 280} it goes to the ${wanted}`, async ({ page, visit }) => {
      await visit("popover/Basic");
      expect((await stand(page, "Open Popover", 300, top, 200, 276)).side).toBe(wanted);
    });

  for (const [top, wanted] of [[300, "top"], [240, "bottom"]] as const)
    test(`where no side has room it stays at its trigger, at the ${wanted}, which has more`, async ({ page, visit }) => {
      await visit("popover/Basic");
      const { side, box } = await stand(page, "Open Popover", 350, top, 500, 400);
      expect(side).toBe(wanted);
      if (wanted === "top") expect(box.y + box.height).toBeCloseTo(top - 4, 0);
      else expect(box.y).toBeCloseTo(top + 34, 0);
    });

  test("where both sides have the same room it stays at the side that was asked for", async ({ page, visit }) => {
    await visit("popover/Basic");
    const { side, box } = await stand(page, "Open Popover", 350, 285, 500, 400);
    expect(side).toBe("bottom");
    expect(box.y).toBeCloseTo(319, 0);
  });

  for (const [top, wanted] of [[330, 6], [240, 145]] as const)
    test(`beside a trigger at ${top} it moves along until all of it is in the window`, async ({ page, visit }) => {
      await visit("popover/OtherWay");
      const { side, box } = await stand(page, "Open start", 300, top, 200, 450);
      expect(side).toBe("right");
      expect(box.x).toBeCloseTo(404, 0);
      expect(box.y).toBeCloseTo(wanted, 0);
    });

  test("it stays open when the window changes its size", async ({ page, visit }) => {
    for (const align of ["start", "end"]) {
      await page.setViewportSize({ width: 1280, height: 420 });
      await visit("popover/OtherWay");
      await stand(page, `Open ${align}`, 578, 154, 320, 323);
      await page.setViewportSize({ width: 360, height: 720 });
      await settled(page);
      await expect(page.locator("[popover]:popover-open")).toHaveCount(1);
      await page.setViewportSize({ width: 1280, height: 420 });
      await settled(page);
      await expect(page.locator("[popover]:popover-open")).toHaveCount(1);
    }
  });

  for (const [align, left] of [["start", 300], ["end", 200]] as const)
    test(`\`dir\` on the content does not turn its ${align}`, async ({ page, visit }) => {
      await visit("popover/OtherWay");
      const { side, box } = await stand(page, `Open ${align}`, 300, 100, 200, 200);
      expect(side).toBe("bottom");
      expect(box.x).toBeCloseTo(left, 0);
    });

  test("every list of other places in the built CSS has five entries or more, or is none", async ({ page, visit }) => {
    await visit("popover/Places");
    const lists = await page.evaluate(() => {
      const found: string[] = [];
      const read = (rules: CSSRuleList): void => {
        for (const rule of rules as Iterable<CSSRule & { style?: CSSStyleDeclaration; cssRules?: CSSRuleList }>) {
          const list = rule.style?.getPropertyValue("position-try-fallbacks");
          if (list) found.push(list);
          if (rule.cssRules) read(rule.cssRules);
        }
      };
      for (const { cssRules } of document.styleSheets) read(cssRules);
      return found;
    });
    expect(lists.length).toBeGreaterThan(10);
    expect(lists.filter((list) => list !== "none" && list.split(/,(?![^(]*\))/).length < 5)).toEqual([]);
  });

  for (const align of ["start", "end"] as const) {
    test(`aligned to the ${align} it finds its place again when the page scrolls`, async ({ page, visit }) => {
      await visit("popover/OtherWay");
      await restyle(page, "body{height:3000px!important} html body [data-under]{position:absolute!important}");
      await page.evaluate(() => scrollTo(0, 500));
      const { box } = await stand(page, `Open ${align}`, 300, 600, 200, 300);
      expect(box.y).toBeCloseTo(134, 0);
      await page.evaluate(() => scrollTo(0, 100));
      await settled(page);
      const now = (await page.locator("[popover]:popover-open").boundingBox())!;
      expect(now.y + now.height).toBeCloseTo(496, 0);
      expect(now.x).toBeCloseTo(box.x, 0);
    });

    test(`aligned to the ${align} it stays whole when the window gets lower`, async ({ page, visit }) => {
      await visit("popover/OtherWay");
      const { side } = await stand(page, `Open ${align}`, 300, 200, 200, 300);
      expect(side).toBe("bottom");
      await page.setViewportSize({ width: 800, height: 420 });
      await settled(page);
      const now = (await page.locator("[popover]:popover-open").boundingBox())!;
      expect(now.x).toBeCloseTo(404, 0);
      expect(now.y).toBeGreaterThanOrEqual(5);
      expect(now.y + now.height).toBeLessThanOrEqual(415);
    });
  }

  test("the browser reads the other places of every side", async ({ page, visit }) => {
    for (const name of ["popover/Places", "popover/Basic", "dropdown-menu/Basic"]) {
      await visit(name);
      const read = await page.locator("[popover].anchored").evaluateAll((popups) => popups.map((popup) => getComputedStyle(popup).positionTryFallbacks));
      expect(read.length).toBeGreaterThan(0);
      expect(read).not.toContain("none");
    }
  });

  test("it goes to the left where the right has none, and stays in the window", async ({ page, visit }) => {
    await visit("popover/Basic");
    const { side, box } = await stand(page, "Open Popover", 650, 200, 200, 400);
    expect(side).toBe("left");
    expect(box.x + box.width).toBeCloseTo(646, 0);
    expect(box.y).toBeCloseTo(15, 0);
  });

  test("one that starts at its trigger keeps that on the other axis", async ({ page, visit }) => {
    await visit("popover/Places");
    const { side, box } = await stand(page, "Open bottom", 300, 280, 200, 300);
    expect(side).toBe("right");
    expect(box.x).toBeCloseTo(410, 0);
    expect(box.y).toBeCloseTo(285, 0);
  });

  test("one for the right goes below where neither left nor right has room", async ({ page, visit }) => {
    await visit("popover/Places");
    const { side, box } = await stand(page, "Open right", 200, 100, 500, 200);
    expect(side).toBe("bottom");
    expect(box.y).toBeCloseTo(140, 0);
    expect(box.x).toBeCloseTo(205, 0);
  });

  test("a menu stays above or below", async ({ page, visit }) => {
    await visit("dropdown-menu/Basic");
    const { side, box } = await stand(page, "Open", 300, 220, 200, 400);
    expect(side).toBe("bottom");
    expect(box.y).toBeGreaterThanOrEqual(250);
  });
});

test.describe("placing on a phone", () => {
  test.use({ viewport: { width: 375, height: 700 } });

  test("a popover that is too high for both sides stays level with its trigger", async ({ page, visit }) => {
    await visit("popover/OtherWay");
    const { side, box } = await stand(page, "Open start", 160, 400, 200, 500);
    expect(side).toBe("top");
    expect(box.x).toBeCloseTo(160, 0);
    expect(box.y + box.height).toBeCloseTo(396, 0);
  });

  test("a popover nearly as wide as the phone goes above where below has no room", async ({ page, visit }) => {
    await visit("popover/OtherWay");
    const { side, box } = await stand(page, "Open start", 180, 600, 340, 455);
    expect(side).toBe("top");
    expect(box.y + box.height).toBeCloseTo(596, 0);
    expect(box.x).toBeGreaterThanOrEqual(5);
    expect(box.x + box.width).toBeLessThanOrEqual(370);
  });

  test("a popover that fits from neither end of its trigger moves along to the edge of the window", async ({ page, visit }) => {
    await visit("popover/Places");
    const { side, box } = await stand(page, "Open bottom", 130, 100, 300, 200);
    expect(side).toBe("bottom");
    expect(box.x + box.width).toBeCloseTo(370, 0);
    expect(box.y).toBeCloseTo(140, 0);
  });
});

test.describe("in a block of the other direction", () => {
  for (const [whole, inner] of [["ltr", "rtl"], ["rtl", "ltr"]] as const)
    test(`a menu starts at its trigger in ${inner} on a page in ${whole}`, async ({ page, visit }) => {
      await visit("dropdown-menu/Basic");
      const trigger = page.getByRole("button", { name: "Open" });
      const menu = page.getByRole("menu");
      await trigger.evaluate((element, [whole, inner]) => {
        document.documentElement.dir = whole!;
        const main = element.closest("main")!;
        main.style.paddingInline = "300px";
        for (const child of main.children) (child as HTMLElement).dir = inner!;
        main.dir = inner!;
      }, [whole, inner]);
      await trigger.click();
      await settled(page);
      const from = (await trigger.boundingBox())!;
      const to = (await menu.boundingBox())!;
      if (whole === "ltr") expect(to.x).toBeCloseTo(from.x, 0);
      else expect(to.x + to.width).toBeCloseTo(from.x + from.width, 0);
    });

  test("a closed popup leaves no box in the page", async ({ page, visit, browserName }) => {
    test.skip(browserName === "firefox", "Firefox needs the box for the direction");
    await visit("dropdown-menu/Basic");
    expect(await page.locator(".anchoring").first().evaluate((element) => element.getClientRects().length)).toBe(0);
  });
});

test.describe("a menu higher than the window", () => {
  test.use({ viewport: { width: 800, height: 500 } });

  for (const y of [60, 250, 460])
    test(`keeps its distance to both edges with the pointer at ${y}`, async ({ page, visit }) => {
      await visit("placement/TallAtPointer");
      await page.mouse.click(100, y, { button: "right" });
      await expect(page.getByRole("menu")).toBeVisible();
      await settled(page);
      const box = (await page.getByRole("menu").boundingBox())!;
      expect(box.height).toBeCloseTo(490, 0);
      expect(box.y).toBeCloseTo(5, 0);
      await page.keyboard.press("End");
      await expect(page.getByRole("menuitem", { name: "Row 40", exact: true })).toBeInViewport({ ratio: 1 });
    });

  test("stays whole in the window as a submenu", async ({ page, visit }) => {
    await visit("placement/TallSub");
    await page.getByRole("button", { name: "Open" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "More", exact: true })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("menu")).toHaveCount(2);
    await settled(page);
    const box = (await page.getByRole("menu").last().boundingBox())!;
    expect(box.height).toBeCloseTo(490, 0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(500.5);
  });
});
