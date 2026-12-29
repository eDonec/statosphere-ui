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
        input.focus();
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
    await page.evaluate(() => getSelection()!.removeAllRanges());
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

for (const side of ["Left", "Right"])
  test(`a Hover Card at the ${side.toLowerCase()} of a wrapped link stands at the longest line without a pointer, and at the hovered line with one`, async ({ page, visit }) => {
    await visit(`outside/Wrapped${side}`);
    const link = page.locator("[data-slot=hover-card-trigger]");
    const card = page.locator("[data-slot=hover-card-content]");
    const lines = await link.evaluate((element) => [...element.getClientRects()].map(({ left, right, top, bottom }) => ({ left, right, top, bottom })));
    const { y: top } = (await link.locator("xpath=..").boundingBox())!;
    const place = async () => {
      await expect(card).toBeVisible();
      await settled(page);
      const { x, y, width, height } = (await card.boundingBox())!;
      return { edge: side === "Left" ? x + width : x, centre: y + height / 2 };
    };
    const edge = side === "Left" ? Math.min(...lines.map(({ left }) => left)) : Math.max(...lines.map(({ right }) => right));
    await page.keyboard.press("Tab");
    await link.focus();
    const still = await place();
    expect(Math.abs(still.centre - top - 60)).toBeLessThan(1.5);
    expect(Math.abs(still.edge - edge)).toBeLessThan(1.5);
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(1);
    await expect(card).toBeHidden();
    const { left, right, top: from, bottom } = lines[0]!;
    await page.mouse.move((left + right) / 2, (from + bottom) / 2);
    const hovered = await place();
    expect(Math.abs(hovered.centre - (from + bottom) / 2)).toBeLessThan(1.5);
    expect(Math.abs(hovered.edge - (side === "Left" ? left : right))).toBeLessThan(1.5);
    const other = lines.at(-1)!;
    await page.mouse.move((other.left + other.right) / 2, (other.top + other.bottom) / 2);
    await expect(card).toBeVisible();
    expect(await place()).toEqual(hovered);
  });

test("ArrowRight from a submenu to the next menu of the bar tells each menu once", async ({ page, visit, calls }) => {
  await visit("outside/BarTells");
  const row = (name: string) => page.getByRole("menuitem", { name, exact: true });
  await row("File").focus();
  await page.keyboard.press("Enter");
  await expect(row("One")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await expect(row("Email")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(row("Undo")).toBeFocused();
  await settled(page);
  expect([await calls("file"), await calls("share"), await calls("edit")]).toEqual([[[true], [false]], [[true], [false]], [[true]]]);
});

test("the label of an empty value is found in a group", async ({ page, visit }) => {
  await visit("outside/GroupedNone");
  await expect(page.getByRole("combobox")).toHaveText("None of them");
});

test.describe("the trigger of a submenu", () => {
  const start = async (page: Page, name: string) => {
    await button(page, "Open").click();
    await settled(page);
    return page.getByRole("menuitem", { name, exact: true });
  };

  test("that opens on hover leaves a mouse click to the hover and opens by touch", async ({ page, visit }) => {
    await visit("dropdown-menu/Basic");
    const four = await start(page, "Four");
    const press = (pointerType: string) => four.evaluate((element, kind) => {
        element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: kind }));
        element.dispatchEvent(new PointerEvent("click", { bubbles: true, cancelable: true, detail: 1, pointerType: kind }));
      }, pointerType);
    await press("mouse");
    await expect(page.getByRole("menu")).toHaveCount(1);
    await press("touch");
    await expect(page.getByRole("menu")).toHaveCount(2);
    await press("touch");
    await expect(page.getByRole("menu")).toHaveCount(2);
    await press("mouse");
    await expect(page.getByRole("menu")).toHaveCount(2);
  });
});

test("a second press on the field of an open Combobox leaves it open", async ({ page, visit }) => {
  await visit("outside/LongCombobox");
  for (let time = 0; time < 2; time += 1) {
    await page.getByRole("combobox").click();
    await settled(page);
    await expect(page.getByRole("listbox")).toBeVisible();
  }
});

test("arrows on the area of a Context Menu open nothing", async ({ page, visit }) => {
  await visit("context-menu/Basic");
  const area = page.locator("[data-slot=context-menu-trigger]");
  await area.evaluate((element) => {
    element.tabIndex = 0;
    element.focus();
  });
  for (const key of ["ArrowDown", "ArrowUp"]) {
    await page.keyboard.press(key);
    await settled(page);
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
});

test("a Tooltip that follows the pointer waits while the pointer is on it, and goes on after", async ({ page, visit }) => {
  await visit("tooltip/Options");
  const track = button(page, "Track");
  await track.hover();
  const tip = page.locator("[data-slot=tooltip-content]:popover-open");
  await expect(tip).toBeVisible();
  await settled(page);
  const at = async () => (await tip.boundingBox())!.x;
  const send = (to: "tip" | "trigger", x: number) =>
    (to === "tip" ? tip : track).evaluate((element, [name, more]) => {
      const box = element.getBoundingClientRect();
      element.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX: box.left + Number(more), clientY: name === "tip" ? box.top + box.height / 2 : box.top + 5 }));
    }, [to, x] as const);
  await send("trigger", 40);
  const before = await at();
  await send("tip", 3);
  await send("tip", 12);
  expect(await at()).toBe(before);
  await send("trigger", 70);
  expect(Math.abs((await at()) - before - 30)).toBeLessThan(1);
});

test.describe("the rest of a pointer on a trigger", () => {
  for (const [name, movement, opens] of [["a movement starts the wait again", 10, false], ["a movement under 2 pixels does not", 1, true]] as const)
    test(name, async ({ page, visit }) => {
      await visit("outside/TooltipGoes");
      const seen = await button(page, "Trigger").evaluate(async (element, by) => {
        const send = (type: string) => element.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: "mouse", movementX: by }));
        const wait = (time: number) => new Promise((done) => setTimeout(done, time));
        const open = () => !!document.querySelector("[data-slot=tooltip-content]:popover-open");
        send("pointerover");
        await wait(200);
        send("pointermove");
        await wait(150);
        const early = open();
        await wait(250);
        return [early, open()];
      }, movement);
      expect(seen).toEqual([opens, true]);
    });
});

test("Tab after a click closes a Combobox each time", async ({ page, visit, browserName }) => {
  await visit("outside/LongCombobox");
  await page.evaluate(() => document.body.append(Object.assign(document.createElement("button"), { textContent: "After" })));
  for (let time = 0; time < 2; time += 1) {
    await page.getByRole("combobox").click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(page.getByRole("listbox")).toHaveCount(0);
  }
});

test("a mouse button let go where the page is not told ends the swipe of a Drawer by its distance", async ({ page, visit }) => {
  await visit("drawer/Basic");
  const panel = page.locator("[data-slot=drawer-popup]");
  const handle = page.locator("[data-slot=drawer-swipe-handle]");
  await page.evaluate(() => addEventListener("pointerdown", (event) => (document.body.dataset.pointer = `${event.pointerId}`), { once: true, capture: true }));
  for (const [by, stays] of [[20, true], [400, false]] as const) {
    await button(page, "Open Drawer").click();
    await settled(page);
    await handle.evaluate(async (element, distance) => {
      const box = element.getBoundingClientRect();
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      const send = (type: string, down: number, buttons: number) => element.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: Number(document.body.dataset.pointer), isPrimary: true, pointerType: "mouse", button: 0, buttons, clientX: x, clientY: y + down }));
      send("pointerdown", 0, 1);
      for (const part of [0.25, 0.5, 0.75, 1]) {
        await new Promise((done) => setTimeout(done, 100));
        send("pointermove", distance * part, 1);
      }
      await new Promise((done) => setTimeout(done, 200));
      send("pointermove", distance, 0);
    }, by);
    await expect(panel).not.toHaveAttribute("data-swiping");
    if (stays) {
      await settled(page);
      await expect(panel).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
    } else await expect(panel).toBeHidden();
  }
});

test("a grouped empty value without a label, or none at all, leaves the placeholder or the value", async ({ page, visit }) => {
  await visit("outside/GroupedPlain");
  await expect(page.getByRole("combobox")).toHaveText("Placeholder");
  await visit("outside/GroupedWithout");
  await expect(page.getByRole("combobox")).toHaveText("A");
});

test("a Drawer whose close the page refuses goes back after a swipe", async ({ page, visit, calls }) => {
  await visit("outside/RefusesSwipe");
  await button(page, "Open").click();
  await settled(page);
  const panel = page.locator("[data-slot=drawer-popup]");
  const box = (await page.locator("[data-slot=drawer-swipe-handle]").boundingBox())!;
  const before = (await panel.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + before.height * 0.75, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => calls("open")).toEqual([[true], [false]]);
  await expect(panel).not.toHaveAttribute("data-swiping");
  await expect.poll(async () => (await panel.boundingBox())!.y).toBe(before.y);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test.describe("the highlight of a Select", () => {
  const trigger = (page: Page) => page.getByRole("combobox");
  const row = (page: Page, name: string) => page.getByRole("option", { name, exact: true });

  test("is on the selected row again when it opens again", async ({ page, visit }) => {
    await visit("outside/ValueTurns");
    await trigger(page).click();
    await expect(row(page, "Row 1")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "Row 2")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
    await trigger(page).click();
    await expect(row(page, "Row 1")).toBeFocused();
    await expect(row(page, "Row 2")).not.toBeFocused();
  });

  test("leaves with the pointer and comes back on the selected row", async ({ page, visit }) => {
    await visit("outside/ValueTurns");
    await trigger(page).click();
    await settled(page);
    await row(page, "Row 2").hover();
    await expect(row(page, "Row 2")).toBeFocused();
    await page.mouse.move(1000, 650, { steps: 3 });
    await expect(page.locator("[role=option]:focus")).toHaveCount(0);
    await row(page, "Row 1").hover();
    await expect(row(page, "Row 1")).toBeFocused();
  });

  test("stays where it is when the page changes the value", async ({ page, visit }) => {
    await visit("outside/ValueTurns");
    await button(page, "Turn later").click();
    await trigger(page).click();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "Row 2")).toBeFocused();
    await expect(row(page, "Row 3")).toHaveAttribute("aria-selected", "false");
    await expect(row(page, "Row 3")).toHaveAttribute("aria-selected", "true");
    await settled(page);
    await expect(row(page, "Row 2")).toBeFocused();
  });

  test("leaves when the pointer goes over the clipped part of its row", async ({ page, visit }) => {
    await visit("outside/LongSelect");
    await trigger(page).click();
    await settled(page);
    const box = (await popup(page).boundingBox())!;
    await page.mouse.move(box.x + 30, box.y + box.height - 12);
    await expect(page.locator("[role=option]:focus")).toHaveCount(1);
    await page.mouse.move(box.x + 30, box.y + box.height + 8);
    await expect(page.locator("[role=option]:focus")).toHaveCount(0);
  });
});

test("tabs that are all disabled keep one stop for Tab", async ({ page, visit }) => {
  await visit("outside/AllOff");
  await expect(page.getByRole("tab", { name: "One" })).toHaveAttribute("tabindex", "0");
  await expect(page.getByRole("tab", { name: "Two" })).toHaveAttribute("tabindex", "-1");
});

test.describe("Space on a link in a menu", () => {
  test("goes to its address", async ({ page, visit }) => {
    await visit("outside/Links");
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    await expect(page).toHaveURL(/#one$/);
  });

  test("belongs to the text while one is typed", async ({ page, visit }) => {
    await visit("outside/Links");
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("o");
    await page.keyboard.press("Space");
    await settled(page);
    await expect(page).not.toHaveURL(/#/);
    await expect(page.getByRole("menuitem", { name: "One" })).toBeVisible();
  });
});

test("an item whose key the page prevents does not run", async ({ page, visit, calls }) => {
  await visit("outside/LinkRefuses");
  await button(page, "Open").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  expect(await calls("click")).toEqual([]);
  await page.getByRole("menuitem").click();
  expect(await calls("click")).toHaveLength(1);
});

test("Enter from a shadow root in a trigger that is no button opens its menu", async ({ page, visit }) => {
  await visit("dropdown-menu/NotAButton");
  await page.getByRole("button", { name: "Drawn" }).evaluate((element) => {
    const host = element.appendChild(document.createElement("span"));
    const inner = host.attachShadow({ mode: "open" }).appendChild(document.createElement("span"));
    inner.tabIndex = 0;
    inner.focus();
  });
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toHaveCount(1);
});

for (const [name, last] of [["pointerup", "pointerup"], ["pointercancel", "pointercancel"]] as const)
  test(`a press inside that is prevented and ends with ${name} holds back no later click outside`, async ({ page, visit }) => {
    await visit("outside/Nested");
    await button(page, "Open outer").click();
    await settled(page);
    await page.getByTestId("held").evaluate((element, end) => {
      element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "mouse" }));
      element.dispatchEvent(new PointerEvent(end, { bubbles: true, pointerType: "mouse" }));
    }, last);
    await expect(page.getByTestId("outer")).toBeVisible();
    await page.evaluate(() => new Promise((done) => setTimeout(done, 50)));
    await page.evaluate(() => document.body.click());
    await expect(page.getByTestId("outer")).toBeHidden();
  });

test("after Escape a Popover that hover opened stays closed under the pointer", async ({ page, visit }) => {
  await visit("outside/Hovered");
  await button(page, "Open").hover();
  await expect(page.getByTestId("content")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("content")).toBeHidden();
  await page.waitForTimeout(300);
  await expect(page.getByTestId("content")).toBeHidden();
});

test("a modal Dialog in one that is not leaves that one open", async ({ page, visit }) => {
  await visit("outside/Mixed");
  await button(page, "Open outer").click();
  await expect(page.getByTestId("outer")).toBeVisible();
  await button(page, "Open inner").click();
  await expect(page.getByTestId("inner")).toBeVisible();
  await settled(page);
  await expect(page.getByTestId("outer")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("inner")).toBeHidden();
  await expect(page.getByTestId("outer")).toBeVisible();
});

test("a Hover Card stands over the whole of a link in two parts when the pointer is on neither", async ({ page, visit }) => {
  await visit("outside/Disjoint");
  const link = page.locator("[data-slot=hover-card-trigger]");
  const lines = await link.evaluate((element) => [...element.getClientRects()].map(({ left, right }) => [left, right]));
  expect(lines).toHaveLength(2);
  expect(lines[0]![0]).toBeGreaterThan(lines[1]![1]!);
  await link.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const at = { bubbles: true, pointerType: "mouse", clientX: (left + right) / 2, clientY: (top + bottom) / 2 };
    element.dispatchEvent(new PointerEvent("pointerover", at));
  });
  const card = page.locator("[data-slot=hover-card-content]");
  await expect(card).toBeVisible();
  await settled(page);
  const [box, whole] = [(await card.boundingBox())!, (await link.boundingBox())!];
  expect(Math.abs(box.x + box.width / 2 - whole.x - whole.width / 2)).toBeLessThan(1.5);
  expect(Math.abs(box.y + box.height - whole.y)).toBeLessThan(1.5);
});

test("arrows pass over a disabled item of a group", async ({ page, visit }) => {
  await visit("outside/ToggleOff");
  await button(page, "1").focus();
  await page.keyboard.press("ArrowRight");
  await expect(button(page, "3")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(button(page, "1")).toBeFocused();
});

test("a press on the page behind an open Select closes it and does nothing else", async ({ page, visit }) => {
  await visit("outside/ValueTurns");
  await page.evaluate(() => {
    const turn = [...document.querySelectorAll("button")].find((element) => element.textContent === "Turn")!;
    turn.style.cssText = "position: fixed; left: 700px; top: 500px";
  });
  await page.getByRole("combobox").click();
  await expect(popup(page)).toHaveCount(1);
  await settled(page);
  await page.mouse.click(710, 505);
  await expect(popup(page)).toHaveCount(0);
  await expect(page.getByRole("combobox")).toHaveText("Row 1");
  await page.mouse.click(710, 505);
  await expect(page.getByRole("combobox")).toHaveText("Row 3");
});
