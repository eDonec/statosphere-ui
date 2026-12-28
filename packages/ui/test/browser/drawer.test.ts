import type { Locator, Page } from "@playwright/test";
import { expect, finish, restyle, settled, test } from "./support.ts";

const popup = (page: Page, name = "Drawer"): Locator => page.getByRole("dialog", { name, exact: true }).locator("> div > [data-slot=drawer-popup]");
const handle = (page: Page, name = "Drawer"): Locator => popup(page, name).locator("> [data-slot=drawer-swipe-handle]");
const open = async (page: Page, name = "Drawer"): Promise<void> => {
  await page.getByRole("button", { name: `Open ${name}`, exact: true }).click();
  await settled(page);
};
const gone = (page: Page, name = "Drawer"): Promise<void> => expect(page.getByRole("dialog", { name, exact: true })).toHaveCount(0);
const place = (at: Locator, name: string): Promise<string> => at.evaluate((element, key) => getComputedStyle(element).getPropertyValue(key), name);
const top = async (at: Locator): Promise<number> => Math.round((await at.boundingBox())!.y);

const middle = async (at: Locator): Promise<[number, number]> => {
  const box = (await at.boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const pull = async (page: Page, from: Locator, x: number, y: number): Promise<void> => {
  const [left, up] = await middle(from);
  await page.mouse.move(left, up);
  await page.mouse.down();
  for (let step = 1; step <= 5; step += 1) {
    await page.waitForTimeout(60);
    await page.mouse.move(left + (x * step) / 5, up + (y * step) / 5);
  }
  await page.waitForTimeout(100);
};
const drag = async (page: Page, from: Locator, x: number, y: number): Promise<void> => {
  await pull(page, from, x, y);
  await page.mouse.up();
};

const finger = (at: Locator, moves: readonly (readonly [number, number])[], pause = 40, hold = 100): Promise<boolean[]> =>
  at.evaluate(
    async (element, { moves, pause, hold }) => {
      const box = element.getBoundingClientRect();
      const [x, y] = [box.x + box.width / 2, box.y + Math.min(box.height / 2, 10)];
      const prevented: boolean[] = [];
      const send = (type: string, dx: number, dy: number): void => {
        const touch = { identifier: 1, target: element, clientX: x + dx, clientY: y + dy };
        const event = new Event(type, { bubbles: true, cancelable: true });
        Object.defineProperty(event, "touches", { value: type === "touchend" ? [] : [touch] });
        element.dispatchEvent(event);
        if (type === "touchmove") prevented.push(event.defaultPrevented);
      };
      send("touchstart", 0, 0);
      for (const [dx, dy] of moves) {
        await new Promise((done) => setTimeout(done, pause));
        send("touchmove", dx, dy);
      }
      await new Promise((done) => setTimeout(done, hold));
      send("touchend", 0, 0);
      return prevented;
    },
    { moves, pause, hold },
  );

const flick = (at: Locator, y: number): Promise<boolean[]> =>
  finger(
    at,
    [
      [0, 0],
      [0, y / 2],
      [0, y],
    ],
    10,
    0,
  );

test.describe("Drawer", () => {
  test("opens from its trigger, named and described, with the focus on the popup", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await gone(page);
    await open(page);
    await expect(page.getByRole("dialog", { name: "Drawer" })).toHaveAccessibleDescription("Description");
    await expect(popup(page)).toBeFocused();
    await expect(popup(page)).toHaveAttribute("data-swipe-direction", "down");
    expect((await popup(page).boundingBox())!.y + (await popup(page).boundingBox())!.height).toBeCloseTo(720, 0);
  });

  test("closes on a press outside, on DrawerClose and on Escape", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await open(page);
    await page.mouse.click(5, 5);
    await gone(page);
    await open(page);
    await page.getByRole("button", { name: "Close Drawer" }).click();
    await gone(page);
    await open(page);
    await page.keyboard.press("Escape");
    await gone(page);
    await expect(page.getByRole("button", { name: "Open Drawer" })).toBeFocused();
  });

  test("a press outside does not close it with disablePointerDismissal, a swipe does", async ({ page, visit }) => {
    await visit("drawer/NonDismissible");
    await open(page);
    await page.mouse.click(5, 5);
    await page.waitForTimeout(200);
    await expect(popup(page)).toBeVisible();
    await drag(page, handle(page), 0, 250);
    await gone(page);
  });

  for (const [name, x, y] of [
    ["up", 0, -1],
    ["down", 0, 1],
    ["left", -1, 0],
    ["right", 1, 0],
  ] as const)
    test(`with ${name} it stays at that side, closes there and not the other way`, async ({ page, visit }) => {
      await visit("drawer/Directions");
      await open(page, name);
      const box = (await popup(page, name).boundingBox())!;
      const edges = { up: box.y, left: box.x, down: 720 - box.y - box.height, right: 1280 - box.x - box.width };
      expect(edges[name]).toBeCloseTo(0, 0);
      await drag(page, handle(page, name), -x * 300, -y * 150);
      await expect(popup(page, name)).toBeVisible();
      await settled(page);
      await drag(page, handle(page, name), x * 300, y * 250);
      await gone(page, name);
    });

  test("follows the pointer, fades the overlay and returns after less than half its size", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await open(page);
    const overlay = page.locator("[data-slot=drawer-overlay]");
    const from = await top(popup(page));
    const height = (await popup(page).boundingBox())!.height;
    await pull(page, handle(page), 0, 100);
    await expect(popup(page)).toHaveAttribute("data-swiping", "");
    await expect(overlay).toHaveAttribute("data-swiping", "");
    expect(await top(popup(page))).toBe(from + 100);
    expect(Number(await overlay.evaluate((element) => getComputedStyle(element).opacity))).toBeCloseTo(1 - 100 / height, 1);
    await page.mouse.up();
    await expect(popup(page)).not.toHaveAttribute("data-swiping");
    await settled(page);
    expect(await top(popup(page))).toBe(from);
    expect(await place(overlay, "--drawer-swipe-progress")).toBe("0");
  });

  test("a pull against its direction is damped", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await open(page);
    const from = await top(popup(page));
    await pull(page, handle(page), 0, -100);
    expect(await top(popup(page))).toBe(from - 10);
    await page.mouse.up();
    await expect(popup(page)).toBeVisible();
  });

  test("a short fast swipe closes it, faster than a slow one", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await open(page);
    await flick(handle(page), 80);
    expect(Number(await place(page.locator("[data-slot=drawer-popup]"), "--drawer-swipe-strength"))).toBeLessThan(1);
    await gone(page);
    await open(page);
    expect(Number(await place(popup(page), "--drawer-swipe-strength"))).toBe(1);
  });

  test("another button ends the swipe, and the secondary button starts none", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await open(page);
    const from = await top(popup(page));
    const [x, y] = await middle(handle(page));
    await page.mouse.move(x, y);
    await page.mouse.down({ button: "right" });
    await page.mouse.move(x, y + 200, { steps: 3 });
    await page.mouse.up({ button: "right" });
    await expect(popup(page)).not.toHaveAttribute("data-swiping");
    expect(await top(popup(page))).toBe(from);
  });

  test("a mouse does not swipe the content, where it selects text", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await open(page);
    await drag(page, page.getByTestId("Drawer body"), 0, 300);
    await expect(popup(page)).toBeVisible();
    await expect(popup(page)).not.toHaveAttribute("data-swiping");
  });

  test("without modal the page stays in use", async ({ page, visit }) => {
    await visit("drawer/Plain");
    await open(page, "firm");
    await expect(page.locator("[data-slot=drawer-overlay]")).toHaveCount(0);
    await page.getByRole("button", { name: "Outside" }).click();
    await expect(popup(page, "firm")).toBeVisible();
    await drag(page, handle(page, "firm"), 300, 0);
    await gone(page, "firm");
    await open(page, "light");
    await page.getByRole("button", { name: "Outside" }).click();
    await gone(page, "light");
  });

  test("scales the page behind it with shouldScaleBackground", async ({ page, visit }) => {
    await visit("drawer/Basic");
    const page_ = page.locator("[data-vaul-drawer-wrapper]");
    await open(page);
    await expect(page_).toHaveCSS("transform", "none");
    await visit("drawer/Scaled");
    await expect(page_).toHaveCSS("transform", "none");
    await open(page);
    await expect(page_).toHaveCSS("transform", /^matrix/);
    await expect(page_).toHaveCSS("border-radius", "8px");
    await pull(page, handle(page), 0, 40);
    await expect(page_).toHaveCSS("transform", /^matrix/);
    await page.mouse.up();
    await page.keyboard.press("Escape");
    await expect(page_).toHaveCSS("transform", "none");
  });
});

test.describe("Drawer snap points", () => {
  test("opens at the first, moves with the drag to the nearest and closes below", async ({ page, visit }) => {
    await visit("drawer/Snaps");
    await open(page);
    expect(await top(popup(page))).toBe(520);
    await expect(popup(page)).not.toHaveAttribute("data-expanded");
    await drag(page, handle(page), 0, -140);
    await settled(page);
    expect(await top(popup(page))).toBe(360);
    await drag(page, handle(page), 0, -330);
    await settled(page);
    expect(await top(popup(page))).toBe(96);
    await expect(popup(page)).toHaveAttribute("data-expanded", "");
    await drag(page, handle(page), 0, 240);
    await settled(page);
    expect(await top(popup(page))).toBe(360);
    await drag(page, handle(page), 0, 320);
    await gone(page);
    await open(page);
    expect(await top(popup(page))).toBe(520);
  });

  test("a pull beyond the full height is damped", async ({ page, visit }) => {
    await visit("drawer/SnapsStep");
    await open(page);
    await pull(page, page.locator("[data-slot=drawer-swipe-handle]"), 0, -81);
    expect(await top(popup(page))).toBe(87);
    await page.mouse.up();
  });

  test("starts at defaultSnapPoint", async ({ page, visit }) => {
    await visit("drawer/SnapsStart");
    await open(page);
    expect(await top(popup(page))).toBe(360);
  });

  test("a fast swipe down closes it, a fast swipe up skips points", async ({ page, visit }) => {
    await visit("drawer/Snaps");
    await open(page);
    await flick(handle(page), -100);
    await settled(page);
    expect(await top(popup(page))).toBe(96);
    await flick(handle(page), 100);
    await gone(page);
  });

  test("snapToSequentialPoints goes one point at a time", async ({ page, visit }) => {
    await visit("drawer/SnapsStep");
    await open(page);
    expect(await top(popup(page))).toBe(96);
    await flick(handle(page), 100);
    await settled(page);
    expect(await top(popup(page))).toBe(360);
    await flick(handle(page), 80);
    await settled(page);
    expect(await top(popup(page))).toBe(520);
    await flick(handle(page), 60);
    await gone(page);
  });

  test("reads rem, drops what repeats and what is no length, and clamps to the height", async ({ page, visit }) => {
    await visit("drawer/SnapsTwins");
    await open(page);
    expect(await top(popup(page))).toBe(560);
    await drag(page, handle(page), 0, -540);
    await settled(page);
    expect(await top(popup(page))).toBe(96);
    await expect(popup(page)).toHaveAttribute("data-expanded", "");
  });

  test("works upwards, and with one point", async ({ page, visit }) => {
    await visit("drawer/SnapsUp");
    await open(page);
    const bottom = async (): Promise<number> => (await top(popup(page))) + Math.round((await popup(page).boundingBox())!.height);
    expect(await bottom()).toBe(200);
    await drag(page, handle(page), 0, 140);
    await settled(page);
    expect(await bottom()).toBe(360);
    await visit("drawer/SnapOne");
    await open(page);
    expect(await top(popup(page))).toBe(360);
    await drag(page, handle(page), 0, 250);
    await gone(page);
  });

  test("keeps half of the overlay and clears it towards the lowest point", async ({ page, visit }) => {
    await visit("drawer/Snaps");
    await open(page);
    const overlay = page.locator("[data-slot=drawer-overlay]");
    await expect(overlay).toHaveCSS("opacity", "0.5");
    expect(await place(overlay, "--drawer-swipe-progress")).toBe("1");
    await drag(page, handle(page), 0, -500);
    await settled(page);
    expect(await place(overlay, "--drawer-swipe-progress")).toBe("0");
    await expect(overlay).toHaveCSS("opacity", "1");
  });

  test("follows the height of the window", async ({ page, visit }) => {
    await visit("drawer/SnapsStart");
    await open(page);
    await page.setViewportSize({ width: 1280, height: 600 });
    await expect.poll(() => top(popup(page))).toBe(300);
  });
});

test.describe("Drawer nested", () => {
  test("the one behind shrinks, counts and takes the height of the one in front", async ({ page, visit }) => {
    await visit("drawer/Nested");
    const [first, second] = [page.locator("[data-slot=drawer-popup]").nth(0), page.locator("[data-slot=drawer-popup]").nth(1)];
    await open(page, "first");
    const natural = (await first.boundingBox())!.height;
    await expect(first).not.toHaveAttribute("data-nested-drawer-open");
    await open(page, "second");
    await expect(first).toHaveAttribute("data-nested-drawer-open", "");
    await expect(second).not.toHaveAttribute("data-nested-drawer-open");
    expect(await place(first, "--nested-drawers")).toBe("1");
    expect(await place(first, "--drawer-frontmost-height")).toBe(`${await second.evaluate((element) => (element as HTMLElement).offsetHeight)}px`);
    expect((await first.boundingBox())!.width).toBeCloseTo(1280 * 0.95, 0);
    await expect(first.locator("> [data-slot=drawer-content]")).toHaveCSS("opacity", "0");
    await expect(second.locator("> [data-slot=drawer-content]")).toHaveCSS("opacity", "1");
    await expect(page.locator("[data-slot=drawer-overlay]").nth(1)).toHaveCSS("opacity", "0");

    await open(page, "third");
    expect(await place(first, "--nested-drawers")).toBe("2");
    expect(await place(second, "--nested-drawers")).toBe("1");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(first).not.toHaveAttribute("data-nested-drawer-open");
    await settled(page);
    expect(await place(first, "--nested-drawers")).toBe("0");
    expect((await first.boundingBox())!.height).toBe(natural);
    await expect.poll(() => place(first, "--drawer-height")).toBe("");
    await expect(first.locator("> [data-slot=drawer-content]")).toHaveCSS("opacity", "1");
  });

  test("a swipe of the front one moves the one behind, and closes only the front one", async ({ page, visit }) => {
    await visit("drawer/Nested");
    const first = page.locator("[data-slot=drawer-popup]").nth(0);
    await open(page, "first");
    await open(page, "second");
    await pull(page, handle(page, "second"), 0, 150);
    await expect(first).toHaveAttribute("data-nested-drawer-swiping", "");
    expect(Number(await place(first, "--drawer-swipe-progress"))).toBeGreaterThan(0.2);
    expect(await place(page.locator("[data-slot=drawer-overlay]").last(), "--drawer-swipe-progress")).toBe("0");
    await page.mouse.move(640, 710);
    await page.waitForTimeout(100);
    await page.mouse.up();
    await gone(page, "second");
    await expect(first).not.toHaveAttribute("data-nested-drawer-swiping");
    expect(await place(first, "--drawer-swipe-progress")).toBe("0");
    await expect(popup(page, "first")).toBeVisible();
  });

  test("the swipe that turns back leaves the one behind as it was", async ({ page, visit }) => {
    await visit("drawer/Nested");
    const first = page.locator("[data-slot=drawer-popup]").nth(0);
    await open(page, "first");
    await open(page, "second");
    await drag(page, handle(page, "second"), 0, 60);
    await expect(popup(page, "second")).toBeVisible();
    await expect(first).not.toHaveAttribute("data-nested-drawer-swiping");
    expect(await place(first, "--drawer-swipe-progress")).toBe("0");
  });
});

test.describe("Drawer touch", () => {
  test.beforeEach(async ({ page, visit }) => {
    await visit("drawer/Scroll");
    await open(page);
  });

  test("a finger swipes the content", async ({ page }) => {
    const moves = await finger(page.getByRole("heading"), [
      [0, 5],
      [0, 150],
      [0, 300],
      [0, 320],
    ]);
    expect(moves).toEqual([true, true, true, true]);
    await gone(page);
  });

  test("a list at its top is swiped down, and scrolls up", async ({ page }) => {
    const list = page.getByTestId("scroller");
    expect(
      await finger(list, [
        [0, -20],
        [0, -40],
      ]),
    ).toEqual([false, false]);
    await expect(popup(page)).toBeVisible();
    await finger(list, [
      [0, 150],
      [0, 320],
    ]);
    await gone(page);
  });

  test("a list that is scrolled keeps the finger", async ({ page }) => {
    const list = page.getByTestId("scroller");
    await list.evaluate((element) => (element.scrollTop = 100));
    expect(await finger(list, [[0, 100], [0, 320]])).toEqual([false, false]);
    await expect(popup(page)).toBeVisible();
  });

  test("a sideways list keeps a sideways finger, and a downward one swipes", async ({ page }) => {
    const shelf = page.getByTestId("shelf");
    expect(
      await finger(shelf, [
        [20, 2],
        [40, 200],
        [40, 320],
      ]),
    ).toEqual([false, false, false]);
    await expect(popup(page)).toBeVisible();
    await finger(shelf, [
      [2, 20],
      [2, 200],
      [2, 320],
    ]);
    await gone(page);
  });

  test("a range, a selection and data-swipe-ignore keep the finger", async ({ page }) => {
    const down = [
      [0, 5],
      [0, 320],
    ] as const;
    expect(await finger(page.getByRole("slider"), down)).toEqual([false, false]);
    expect(await finger(page.getByTestId("ignored"), down)).toEqual([false, false]);
    const name = page.getByRole("textbox");
    await name.selectText();
    expect(await finger(name, down)).toEqual([false, false]);
    await expect(popup(page)).toBeVisible();
    await name.evaluate((element: HTMLInputElement) => element.setSelectionRange(0, 0));
    await finger(name, down);
    await gone(page);
  });
});

test("Drawer animation › slides in from its side and out from where it was left", async ({ page, visit, browserName }) => {
  await visit("drawer/Basic");
  await restyle(page, "[data-slot^=drawer-],dialog{--tw-duration:5s!important;transition-duration:5s!important}");
  await page.getByRole("button", { name: "Open Drawer" }).click();
  const element = page.locator("[data-slot=drawer-popup]");
  expect(await top(element)).toBeGreaterThan(500);
  await finish(page);
  const from = await top(element);
  await page.keyboard.press("Escape");
  if (browserName !== "webkit") {
    await expect.poll(() => top(element)).toBeGreaterThan(from);
    await expect(element).toBeVisible();
  }
  await finish(page);
  await expect(element).toBeHidden();
});
