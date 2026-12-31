import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const popup = (page: Page): Locator => page.getByRole("dialog", { name: "Popup", exact: true });
const item = (page: Page, name: string): Locator => page.getByRole("menuitem", { name, exact: true });
const tab = (browserName: string): string => (browserName === "webkit" ? "Alt+Tab" : "Tab");
const back = async (page: Page, browserName: string): Promise<void> => {
  await page.keyboard.press(`Shift+${tab(browserName)}`);
  if (await popup(page).evaluate((element) => element === document.activeElement)) await page.keyboard.press(`Shift+${tab(browserName)}`);
};

const refuse = (page: Page, on: boolean): Promise<void> => page.evaluate((value) => void Object.assign(globalThis, { refuse: value, calls: {} }), on);
const look = (page: Page, focus: boolean): Promise<string> =>
  page.evaluate(
    (focus) =>
      JSON.stringify([
        [...document.querySelectorAll("body *")].map((element) => [
          element.ariaExpanded,
          element.ariaPressed,
          element.ariaChecked,
          element.ariaSelected,
          (element as HTMLInputElement).checked,
          element.matches("[open],:popover-open"),
        ]),
        focus && [...document.querySelectorAll("*")].indexOf(document.activeElement!),
      ]),
    focus,
  );

const answers = async (page: Page, calls: (name: string) => Promise<unknown[][]>, act: () => Promise<void>, reports: boolean, focus = false): Promise<void> => {
  await settled(page);
  const before = await look(page, focus);
  await refuse(page, true);
  await act();
  await settled(page);
  expect(await calls("log")).toEqual([["own"]]);
  expect(await look(page, focus)).toBe(before);
  await refuse(page, false);
  await act();
  await expect.poll(() => look(page, focus)).not.toBe(before);
  await settled(page);
  const log = (await calls("log")).flat();
  expect(log[0]).toBe("own");
  expect(log.filter((name) => name === "own")).toHaveLength(1);
  expect(log.includes("change")).toBe(reports);
};

test.describe("the handler of the page runs first and preventDefault() stops the part", () => {
  for (const name of ["AccordionTrigger", "Accordion", "AccordionItem", "CollapsibleTrigger", "Collapsible", "Checkbox", "Switch", "RadioGroupItem", "Toggle", "ToggleGroupItem", "TabsTrigger"])
    test(name, async ({ page, visit, calls }) => {
      await visit("shared/Toggles");
      const part = page.getByTestId(name);
      const inner = part.locator("summary,[data-collapsible-trigger]");
      await answers(page, calls, () => ((name === "Accordion" || name === "AccordionItem" || name === "Collapsible") ? inner : part).click(), true);
    });

  test("SidebarTrigger", async ({ page, visit, calls }) => {
    await visit("shared/Side");
    const state = (): Promise<string | null> => page.locator("[data-slot=sidebar]").getAttribute("data-state");
    const before = await state();
    await refuse(page, true);
    await page.getByTestId("SidebarTrigger").click();
    await settled(page);
    expect(await calls("log")).toEqual([["own"]]);
    expect(await state()).toBe(before);
    await refuse(page, false);
    await page.getByTestId("SidebarTrigger").click();
    await expect.poll(state).not.toBe(before);
    expect(await calls("log")).toEqual([["own"], ["change"]]);
  });

  for (const [name, from, reports] of [
    ["DialogTrigger", null, true],
    ["DialogClose", "DialogTrigger", true],
    ["AlertDialogTrigger", null, true],
    ["AlertDialogCancel", "AlertDialogTrigger", true],
    ["SheetTrigger", null, true],
    ["DrawerTrigger", null, true],
    ["DrawerClose", "DrawerTrigger", true],
    ["PopoverTrigger", null, true],
    ["DropdownMenuTrigger", null, true],
    ["DropdownMenuItem", "DropdownMenuTrigger", true],
    ["DropdownMenuCheckboxItem", "DropdownMenuTrigger", true],
    ["DropdownMenuRadioItem", "DropdownMenuTrigger", true],
    ["DropdownMenuSubTrigger", "DropdownMenuTrigger", false],
    ["ContextMenuTrigger", null, true],
    ["SelectTrigger", null, true],
    ["SelectItem", "SelectTrigger", true],
    ["ComboboxItem", "ComboboxInput", true],
    ["NavigationMenuTrigger", null, false],
  ] as const)
    test(name, async ({ page, visit, calls }) => {
      await visit("shared/Openers");
      if (from) await page.getByTestId(from).click();
      const part = page.getByTestId(name);
      await answers(
        page,
        calls,
        () => (name === "NavigationMenuTrigger" ? part.evaluate((element: HTMLElement) => element.click()) : part.click({ button: name === "ContextMenuTrigger" ? "right" : "left" })),
        reports,
      );
    });

  for (const [where, name, key, reports] of [
    ["Keys", "AccordionTrigger", "Enter", true],
    ["Keys", "ToggleGroupItem", "ArrowRight", false],
    ["Keys", "TabsTrigger", "ArrowRight", false],
    ["Keys", "MenubarTrigger", "ArrowRight", false],
    ["Keys", "MenubarTrigger", "ArrowDown", false],
    ["Openers", "DropdownMenuTrigger", "ArrowDown", true],
    ["Openers", "SelectTrigger", "ArrowDown", true],
    ["Openers", "ComboboxInput", "ArrowDown", true],
  ] as const)
    test(`${name} with ${key}`, async ({ page, visit, calls }) => {
      await visit(`shared/${where}`);
      await page.getByTestId(name).focus();
      await answers(page, calls, () => page.keyboard.press(key), reports, true);
    });

  test("RadioGroup with ArrowDown", async ({ page, visit, calls }) => {
    await visit("shared/Keys");
    await page.getByRole("radio", { name: "One" }).focus();
    await answers(page, calls, () => page.keyboard.press("ArrowDown"), true, true);
  });
});

test.describe("focus that leaves", () => {
  for (const kind of ["Dialog", "Drawer", "Sheet"]) {
    test(`Tab out of a ${kind} that is not modal closes it`, async ({ page, visit, browserName }) => {
      await visit(`shared/Loose${kind}`);
      await button(page, "Open").click();
      await expect(popup(page)).toBeVisible();
      await button(page, "Inside").focus();
      await page.keyboard.press(tab(browserName));
      await expect(button(page, "After")).toBeFocused();
      await expect(popup(page)).toHaveCount(0);
      await expect(button(page, "After")).toBeFocused();
    });
  }

  for (const kind of ["Dialog", "Drawer"]) {
    test(`Tab out of a ${kind} with disablePointerDismissal leaves it open`, async ({ page, visit, browserName }) => {
      await visit(`shared/Loose${kind}Stays`);
      await button(page, "Open").click();
      await expect(popup(page)).toBeVisible();
      await button(page, "Inside").focus();
      await page.keyboard.press(tab(browserName));
      await expect(button(page, "After")).toBeFocused();
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });
  }

  test("Shift+Tab goes from a Popover to its trigger and keeps it, the next one closes it", async ({ page, visit, browserName }) => {
    await visit("shared/Pops");
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await expect(button(page, "Inside")).toBeFocused();
    await back(page, browserName);
    await expect(button(page, "Open")).toBeFocused();
    await settled(page);
    await expect(popup(page)).toBeVisible();
    await page.keyboard.press(`Shift+${tab(browserName)}`);
    await expect(button(page, "Before")).toBeFocused();
    await expect(popup(page)).toHaveCount(0);
    await expect(button(page, "Before")).toBeFocused();
  });

  test("Tab from the trigger of an open Popover goes back into it", async ({ page, visit, browserName }) => {
    await visit("shared/Pops");
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await expect(button(page, "Inside")).toBeFocused();
    await back(page, browserName);
    await expect(button(page, "Open")).toBeFocused();
    await page.keyboard.press(tab(browserName));
    if (await popup(page).evaluate((element) => element === document.activeElement)) await page.keyboard.press(tab(browserName));
    await expect(button(page, "Inside")).toBeFocused();
    await expect(popup(page)).toBeVisible();
  });

  test("Tab closes a Popover also after a press outside closed it before", async ({ page, visit, browserName }) => {
    await visit("shared/Pops");
    await button(page, "Open").click();
    await expect(popup(page)).toBeVisible();
    await page.mouse.click(700, 500);
    await expect(popup(page)).toHaveCount(0);
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await expect(button(page, "Inside")).toBeFocused();
    await page.keyboard.press(tab(browserName));
    await expect(button(page, "After")).toBeFocused();
    await expect(popup(page)).toHaveCount(0);
  });
});

test.describe("a Popover that opens on hover", () => {
  test("Escape closes it and the focus stays where it was", async ({ page, visit }) => {
    await visit("shared/PopsOnHover");
    await button(page, "Before").focus();
    await button(page, "Open").hover();
    await expect(popup(page)).toBeVisible();
    await expect(button(page, "Before")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toHaveCount(0);
    await expect(button(page, "Before")).toBeFocused();
  });

  test("closed from within it gives the focus to its trigger", async ({ page, visit }) => {
    await visit("shared/PopsOnHover");
    await button(page, "Open").hover();
    await expect(popup(page)).toBeVisible();
    await button(page, "Inside").focus();
    await page.keyboard.press("Enter");
    await expect(popup(page)).toHaveCount(0);
    await expect(button(page, "Open")).toBeFocused();
  });

  const held = async (page: Page): Promise<(time: number) => Promise<void>> => {
    await page.addInitScript(() => {
      const clock = { now: 1000 };
      Object.assign(window, { clock });
      performance.now = () => clock.now;
      Object.defineProperty(Event.prototype, "timeStamp", { get: () => clock.now });
    });
    return (time) => page.evaluate((more) => void ((window as unknown as { clock: { now: number } }).clock.now += more), time);
  };

  test("a click on the trigger keeps it open and moves the focus into it", async ({ page, visit }) => {
    const pass = await held(page);
    await visit("shared/PopsOnHover");
    await button(page, "Open").hover();
    await expect(popup(page)).toBeVisible();
    await expect(button(page, "Inside")).not.toBeFocused();
    await pass(499);
    await button(page, "Open").click();
    await expect(button(page, "Inside")).toBeFocused();
    await expect(popup(page)).toBeVisible();
  });

  test("a click on the trigger half a second after it opened closes it", async ({ page, visit }) => {
    const pass = await held(page);
    await visit("shared/PopsOnHover");
    await button(page, "Open").hover();
    await expect(popup(page)).toBeVisible();
    await pass(500);
    await button(page, "Open").click();
    await expect(popup(page)).toHaveCount(0);
  });
});

test("a popup that is not modal hides nothing around it", async ({ page, visit }) => {
  const hidden = (): Promise<number> => page.evaluate(() => [...document.querySelectorAll("[inert],[aria-hidden=true]")].filter((element) => !element.closest("[popover]")).length);
  await visit("shared/Pops");
  const before = await hidden();
  await button(page, "Open").click();
  await expect(popup(page)).toBeVisible();
  expect(await hidden()).toBe(before);
  await visit("shared/Openers");
  const inert = await page.locator("[inert]").count();
  await page.getByRole("combobox", { name: "Combobox" }).click();
  await expect(page.getByRole("option", { name: "Two" })).toBeVisible();
  await expect(page.locator("[inert]")).toHaveCount(inert);
});

test("a press that starts in a popup and ends outside leaves it open, and the next press outside closes it", async ({ page, visit }) => {
  await visit("shared/Pops");
  await button(page, "Open").click();
  await expect(popup(page)).toBeVisible();
  await settled(page);
  const box = (await page.getByRole("heading", { name: "Popup" }).or(popup(page).getByText("Popup")).first().boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(700, 500, { steps: 4 });
  await page.mouse.up();
  await settled(page);
  await expect(popup(page)).toBeVisible();
  await page.mouse.click(box.x + 5, box.y + 5);
  await settled(page);
  await expect(popup(page)).toBeVisible();
  await page.mouse.click(700, 500);
  await expect(popup(page)).toHaveCount(0);
});

test.describe("options of a submenu", () => {
  test("Escape closes the innermost alone, and one with closeParentOnEsc with the menu around it", async ({ page, visit }) => {
    await visit("shared/Escapes");
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await expect(item(page, "Outer")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "Inner")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "Deep")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(2);
    await expect(item(page, "Inner")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(button(page, "Open")).toBeFocused();
  });

  test("loopFocus={false} holds in the submenu alone", async ({ page, visit }) => {
    await visit("shared/Escapes");
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await expect(item(page, "Outer")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(item(page, "Ends")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "First")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(item(page, "First")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(item(page, "Last")).toBeFocused();
  });
});

test("a Popover stays open when its trigger is replaced by one with the same id", async ({ page, visit, calls }) => {
  await visit("shared/Replaced");
  await expect(popup(page)).toBeVisible();
  await expect(page.locator("#first")).toHaveAttribute("aria-expanded", "true");
  await button(page, "Inside").click();
  await expect(page.locator("#first[data-again]")).toBeVisible();
  await settled(page);
  await expect(popup(page)).toBeVisible();
  await expect(page.locator("#first")).toHaveAttribute("aria-expanded", "true");
  expect(await calls("open")).toEqual([]);
  await page.locator("#first").click();
  await expect(popup(page)).toHaveCount(0);
  expect(await calls("open")).toEqual([[false]]);
});

for (const [kind, id] of [["Input", "by-input"], ["Default", "plain"]] as const)
  test(`Enter on a Checkbox submits by the first submit button, ${kind === "Input" ? "also an <input>" : "also one without a type"}`, async ({ page, visit, calls }) => {
    await visit(`shared/FormBy${kind}`);
    await page.getByRole("checkbox").focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => calls("submit")).toEqual([[id]]);
  });

test.describe("a swipe of a Drawer", () => {
  test("does not start from a pointerdown that the page prevented", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await button(page, "Open Drawer").click();
    await settled(page);
    const panel = page.locator("[data-slot=drawer-popup]");
    const handle = page.locator("[data-slot=drawer-swipe-handle]");
    const box = (await handle.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const pull = async (): Promise<void> => {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + 15, { steps: 3 });
      await page.mouse.move(x, y + 30, { steps: 3 });
    };
    await handle.evaluate((element) => element.addEventListener("pointerdown", (event) => event.preventDefault(), { once: true }));
    await pull();
    await expect(panel).not.toHaveAttribute("data-swiping");
    expect(await panel.evaluate((element) => element.style.getPropertyValue("--drawer-swipe-movement-y"))).toMatch(/^(0px)?$/);
    await page.mouse.up();
    await pull();
    await expect(panel).toHaveAttribute("data-swiping", "");
    await page.mouse.move(x, y);
    await page.mouse.up();
    await expect(panel).not.toHaveAttribute("data-swiping");
  });

  const finger = (at: Locator, moves: readonly (readonly [number, number])[], end: number): Promise<void> =>
    at.evaluate(
      (element, { moves, end }) => {
        const box = element.getBoundingClientRect();
        const send = (type: string, dy: number, time: number): void => {
          const touch = { identifier: 1, target: element, clientX: box.x + box.width / 2, clientY: box.y + 10 + dy };
          const event = new Event(type, { bubbles: true, cancelable: true });
          Object.defineProperty(event, "touches", { value: type === "touchend" ? [] : [touch] });
          Object.defineProperty(event, "timeStamp", { value: time });
          element.dispatchEvent(event);
        };
        send("touchstart", 0, 1000);
        for (const [dy, time] of moves) send("touchmove", dy, time);
        send("touchend", 0, end);
      },
      { moves, end },
    );

  test("counts the speed over the whole of it when the finger rested before it left", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await button(page, "Open Drawer").click();
    await settled(page);
    const panel = page.locator("[data-slot=drawer-popup]");
    const along = (await panel.evaluate((element: HTMLElement) => element.offsetHeight)) - 40;
    const took = along / 0.25;
    await finger(panel, [[0, 1100], [along, 1100 + took - 100]], 1100 + took);
    await expect(page.getByRole("dialog", { name: "Drawer" })).toHaveCount(0);
    expect(Number(await panel.evaluate((element) => element.style.getPropertyValue("--drawer-swipe-strength")))).toBeCloseTo(0.1 + (80 / 280) * 0.9, 2);
  });

  test("closes at the speed of its last movement", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await button(page, "Open Drawer").click();
    await settled(page);
    const panel = page.locator("[data-slot=drawer-popup]");
    const height = await panel.evaluate((element: HTMLElement) => element.offsetHeight);
    const along = Math.round(height / 2) + 10;
    await finger(panel, [[0, 1100], [along, 2100], [along + 20, 2116]], 2124);
    await expect(page.getByRole("dialog", { name: "Drawer" })).toHaveCount(0);
    const time = Math.min(Math.max((height - along - 20) / 1.25, 80), 360);
    expect(Number(await panel.evaluate((element) => element.style.getPropertyValue("--drawer-swipe-strength")))).toBeCloseTo(0.1 + ((time - 80) / 280) * 0.9, 2);
  });

  test("counts a very short one as 50 milliseconds", async ({ page, visit }) => {
    await visit("drawer/Basic");
    await button(page, "Open Drawer").click();
    await settled(page);
    const panel = page.locator("[data-slot=drawer-popup]");
    await finger(panel, [[0, 1005], [24, 1010]], 1015);
    await settled(page);
    await expect(page.getByRole("dialog", { name: "Drawer" })).toBeVisible();
    await finger(panel, [[0, 1005], [30, 1010]], 1015);
    await expect(page.getByRole("dialog", { name: "Drawer" })).toHaveCount(0);
  });

  test("leaves the style of the page on it", async ({ page, visit }) => {
    await visit("shared/Scaled");
    const styled = page.locator("[style*='scale(0.9)']");
    await expect(styled).toBeVisible();
    await settled(page);
    const read = (): Promise<string[]> => styled.evaluate((element: HTMLElement) => [element.style.transform, element.style.transition]);
    const before = await read();
    expect(before[0]).toBe("scale(0.9)");
    expect(before[1]).not.toBe("");
    await finger(page.locator("[data-slot=drawer-popup]"), [[0, 1100], [12, 1200], [16, 1300]], 1600);
    await settled(page);
    expect(await read()).toEqual(before);
    await expect(popup(page)).toBeVisible();
  });
});
