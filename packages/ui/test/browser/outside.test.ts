import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const popup = (page: Page) => page.locator("[popover]:popover-open");
const kinds = [
  ["Popover", "popover/Basic", (page: Page) => page.getByRole("button", { name: "Open Popover" })],
  ["Dropdown Menu", "dropdown-menu/Basic", (page: Page) => page.getByRole("button", { name: "Open", exact: true })],
  ["Select", "select/Basic", (page: Page) => page.getByRole("combobox")],
  ["Combobox with its input in the list", "combobox/Popup", (page: Page) => page.locator("[data-slot=combobox-trigger]")],
] as const;

for (const [kind, address, trigger] of kinds)
  test.describe(`${kind} and the page around it`, () => {
    test("a press on empty page gives the focus back to the trigger", async ({ page, visit }) => {
      await visit(address);
      await trigger(page).click();
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await page.mouse.click(1000, 650);
      await expect(popup(page)).toHaveCount(0);
      await expect(trigger(page)).toBeFocused();
    });

    test("a click with no pointer on the page closes it, one inside before that does not", async ({ page, visit }) => {
      await visit(address);
      await trigger(page).click();
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await popup(page).evaluate((element: HTMLElement) => element.click());
      await expect(popup(page)).toBeVisible();
      await page.evaluate(() => document.body.click());
      await expect(popup(page)).toHaveCount(0);
    });

    test("a click with no pointer on the trigger opens it and it stays", async ({ page, visit }) => {
      await visit(address);
      await trigger(page).evaluate((element: HTMLElement) => element.click());
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });
  });

test.describe("Combobox with its input in the page", () => {
  test("a click with no pointer on the page closes it", async ({ page, visit }) => {
    await visit("combobox/Basic");
    await page.getByRole("combobox").click();
    await expect(popup(page)).toBeVisible();
    await page.evaluate(() => document.body.click());
    await expect(popup(page)).toHaveCount(0);
  });

  test("a finger opens it a moment later, a mouse at once", async ({ page, visit }) => {
    await visit("combobox/Basic");
    const shown = (type: string) =>
      page.getByRole("combobox").evaluate((input: HTMLElement, pointerType) => {
        const open = () => document.querySelector(":popover-open") !== null;
        for (const name of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"])
          input.dispatchEvent(new PointerEvent(name, { bubbles: true, cancelable: true, pointerType, detail: 1 }));
        const now = open();
        return new Promise<boolean[]>((done) => setTimeout(() => (document.querySelector(":popover-open") ? done([now, open()]) : done([now, false])), 400));
      }, type);
    expect(await shown("touch")).toEqual([false, true]);
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
    expect(await shown("mouse")).toEqual([true, true]);
  });
});

for (const key of ["Enter", "Space"])
  test(`${key} on the trigger of a Tooltip closes it`, async ({ page, visit }) => {
    await visit("tooltip/Basic");
    const trigger = page.locator("[data-slot=tooltip-trigger]").first();
    await page.keyboard.press("Tab");
    while (!(await trigger.evaluate((element) => element === document.activeElement))) await page.keyboard.press("Tab");
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await page.keyboard.press(key);
    await expect(popup(page)).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test.describe("a pointer on its way to a Hover Card", () => {
  for (const [side, dx, dy] of [["Left", -1, 0], ["Right", 1, 0], ["Top", 0, -1]] as const)
    test(`may cross the gap to the ${side.toLowerCase()}, and turning away closes it`, async ({ page, visit }) => {
      await visit(`outside/Card${side}`);
      const seen = await page.evaluate(([x, y]) => {
        const link = document.querySelector<HTMLElement>("[data-slot=hover-card-trigger]")!;
        const card = document.querySelector<HTMLElement>("[data-slot=hover-card-content]")!;
        const send = (to: Element, type: string, clientX: number, clientY: number) => to.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: "mouse", clientX, clientY }));
        const open = () => card.matches(":popover-open");
        const box = link.getBoundingClientRect();
        const [middle, centre] = [box.x + box.width / 2, box.y + box.height / 2];
        const edge = (more: number) => [middle + x * (box.width / 2 + more), centre + y * (box.height / 2 + more)] as const;
        const start = () => {
          send(link, "pointerover", ...edge(-2));
          send(link, "pointermove", ...edge(-2));
        };
        start();
        const opened = open();
        send(document.body, "pointermove", ...edge(10));
        const crossing = open();
        send(document.body, "pointermove", ...edge(20));
        const further = open();
        send(card, "pointermove", ...edge(35));
        const landed = open();
        send(document.body, "pointermove", 5, 5);
        const left = open();
        start();
        send(document.body, "pointermove", ...edge(-(x ? box.width : box.height) - 30));
        return { opened, crossing, further, landed, left, away: open() };
      }, [dx, dy] as const);
      expect(seen).toEqual({ opened: true, crossing: true, further: true, landed: true, left: false, away: false });
    });
});

test.describe("a trigger that the page takes away", () => {
  test("leaves the way of Tab where it was", async ({ page, visit }) => {
    await visit("outside/RowGoes");
    await button(page, "Open").click();
    await button(page, "Remove").click();
    await expect(popup(page)).toHaveCount(0);
    await page.keyboard.press("Tab");
    await expect(button(page, "After")).toBeFocused();
  });

  test("before its delay is over opens no Tooltip", async ({ page, visit }) => {
    await visit("outside/TooltipGoes");
    await button(page, "Trigger").hover();
    await page.waitForTimeout(100);
    await button(page, "Remove").evaluate((element: HTMLElement) => element.click());
    await expect(button(page, "Trigger")).toHaveCount(0);
    await page.waitForTimeout(500);
    await expect(popup(page)).toHaveCount(0);
  });
});

for (const kind of ["Select", "Combobox"])
  test(`a long ${kind} opens with its value in view`, async ({ page, visit }) => {
    await visit(`outside/Long${kind}`);
    await page.getByRole("combobox").click();
    const row = page.getByRole("option", { name: "Row 60", exact: true });
    await expect(row).toBeVisible();
    await settled(page);
    const [list, box] = [(await popup(page).boundingBox())!, (await row.boundingBox())!];
    expect(box.y).toBeGreaterThanOrEqual(list.y - 1);
    expect(box.y + box.height).toBeLessThanOrEqual(list.y + list.height + 1);
  });

test("arrows follow the order after the page turned the items", async ({ page, visit }) => {
  await visit("outside/Reorders");
  await button(page, "Turn").click();
  await button(page, "1").focus();
  await page.keyboard.press("ArrowRight");
  await expect(button(page, "3")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(button(page, "2")).toBeFocused();
});

test("a link in a menu goes to its address, by a press and by Enter", async ({ page, visit }) => {
  await visit("outside/Links");
  await button(page, "Open").click();
  await page.getByRole("menuitem", { name: "One" }).click();
  await expect(page).toHaveURL(/#one$/);
  await expect(popup(page)).toHaveCount(0);
  await button(page, "Open").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Two" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#two$/);
});

test.describe("a Popover with popups in it", () => {
  const outer = (page: Page) => page.getByTestId("outer");
  const start = async (page: Page, name: string) => {
    await button(page, "Open outer").click();
    await expect(outer(page)).toBeVisible();
    await settled(page);
    await button(page, name).click();
  };

  test("one press outside both closes both", async ({ page, visit }) => {
    await visit("outside/Nested");
    await start(page, "Open inner");
    await expect(page.getByTestId("inner")).toBeVisible();
    await settled(page);
    await page.mouse.click(1000, 650);
    await expect(popup(page)).toHaveCount(0);
  });

  test("a press in the menu leaves it open", async ({ page, visit }) => {
    await visit("outside/Nested");
    await start(page, "Open menu");
    const item = page.getByRole("menuitem");
    await expect(item).toBeVisible();
    await settled(page);
    await item.click();
    await settled(page);
    await expect(item).toBeVisible();
    await expect(outer(page)).toBeVisible();
  });

  test("a press that begins outside and ends inside leaves it open, and the next one outside closes it", async ({ page, visit }) => {
    await visit("outside/Nested");
    await button(page, "Open outer").click();
    await settled(page);
    const box = (await outer(page).boundingBox())!;
    const inside = [box.x + box.width - 10, box.y + box.height - 10] as const;
    await page.mouse.move(1000, 650);
    await page.mouse.down();
    await page.mouse.move(...inside, { steps: 3 });
    await page.mouse.up();
    await expect(outer(page)).toBeVisible();
    await page.mouse.down();
    await page.mouse.move(1000, 650, { steps: 3 });
    await page.mouse.up();
    await expect(outer(page)).toBeVisible();
    await page.mouse.click(1000, 650);
    await expect(outer(page)).toBeHidden();
  });

  test("a press inside whose `pointerdown` is prevented does not swallow the next one outside", async ({ page, visit }) => {
    await visit("outside/Nested");
    await button(page, "Open outer").click();
    await settled(page);
    await page.getByTestId("held").click();
    await expect(outer(page)).toBeVisible();
    await page.mouse.click(1000, 650);
    await expect(outer(page)).toBeHidden();
  });

  test("Tab out of it closes it, also after a trigger inside was used", async ({ page, visit }) => {
    await visit("outside/Nested");
    await start(page, "Open inner");
    await expect(page.getByTestId("inner")).toBeVisible();
    await button(page, "Open inner").click();
    await expect(page.getByTestId("inner")).toBeHidden();
    await button(page, "Open menu").focus();
    await page.keyboard.press("Tab");
    await expect(button(page, "After")).toBeFocused();
    await expect(outer(page)).toBeHidden();
  });
});

test("an Escape that the page refuses is left to the page", async ({ page, visit, calls }) => {
  await visit("outside/RefusesEscape");
  await button(page, "Open").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.evaluate(() => {
    const told: boolean[] = ((window as unknown as { told: boolean[] }).told = []);
    window.addEventListener("keydown", (event) => event.key === "Escape" && told.push(event.defaultPrevented));
  });
  await page.keyboard.press("Escape");
  await expect.poll(() => calls("open")).toEqual([[true], [false]]);
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { told: boolean[] }).told)).toEqual([false]);
});

test("a Popover that hover opened closes when the pointer leaves, also after a press inside", async ({ page, visit }) => {
  await visit("outside/Hovered");
  await button(page, "Open").hover();
  await expect(page.getByTestId("content")).toBeVisible();
  await settled(page);
  await button(page, "Inside").click();
  await expect(button(page, "Inside")).toBeVisible();
  await page.mouse.move(1000, 650, { steps: 4 });
  await expect(page.getByTestId("content")).toBeHidden();
});
