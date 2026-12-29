import type { Page } from "@playwright/test";
import { expect, restyle, settled, test } from "./support.ts";

const stand = async (page: Page, name: string, left: number, top: number, width: number, height: number) => {
  await restyle(
    page,
    `[data-under]{position:fixed!important;left:${left}px;top:${top}px;width:100px;height:30px;margin:0} [popover]{animation:none!important;box-sizing:border-box!important;width:${width}px!important;height:${height}px;min-height:0!important}`,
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

  test("a side with less than 5 pixels to spare does not count as room", async ({ page, visit }) => {
    await visit("popover/Basic");
    const { side, box } = await stand(page, "Open Popover", 300, 400, 200, 163);
    expect(side).toBe("top");
    expect(box.y + box.height).toBeCloseTo(396, 0);
  });

  test("a side with 5 pixels to spare does", async ({ page, visit }) => {
    await visit("popover/Basic");
    const { side, box } = await stand(page, "Open Popover", 300, 400, 200, 161);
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

  test("a popover that fits from neither end of its trigger moves along to the edge of the window", async ({ page, visit }) => {
    await visit("popover/Places");
    const { side, box } = await stand(page, "Open bottom", 130, 100, 300, 200);
    expect(side).toBe("bottom");
    expect(box.x + box.width).toBeCloseTo(370, 0);
    expect(box.y).toBeCloseTo(140, 0);
  });
});
