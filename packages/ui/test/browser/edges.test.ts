import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const popup = (page: Page) => page.getByTestId("content");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true, includeHidden: true }).evaluate((element: HTMLElement) => element.click());
const away = (page: Page) => page.mouse.move(1000, 650, { steps: 4 });

test.describe("the focus of a Popover", () => {
  test("`initialFocus` and `finalFocus` name the elements that get it", async ({ page, visit }) => {
    await visit("edges/FocusGiven");
    await button(page, "Open").click();
    await expect(button(page, "Second")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    await expect(button(page, "Other")).toBeFocused();
  });

  test("`false` for both leaves it where it is", async ({ page, visit }) => {
    await visit("edges/FocusLeft");
    await button(page, "Open").focus();
    await page.keyboard.press("Enter");
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await expect(button(page, "Open")).toBeFocused();
    await button(page, "First").focus();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    await expect(button(page, "Open")).not.toBeFocused();
  });

  test("goes to the popup when the element that has it is hidden", async ({ page, visit }) => {
    await visit("edges/Hides");
    await expect(button(page, "Hide")).toBeFocused();
    await button(page, "Hide").click();
    await expect(popup(page)).toBeFocused();
  });

  test("goes to the popup when the element that has it is removed on pointerdown, and a press outside still closes", async ({ page, visit }) => {
    await visit("edges/Removes");
    await expect(button(page, "Remove")).toBeFocused();
    await button(page, "Remove").dispatchEvent("pointerdown");
    await expect(popup(page)).toBeFocused();
    await page.mouse.click(1000, 650);
    await expect(popup(page)).toBeHidden();
  });

  test("goes back to the element before when the trigger is gone", async ({ page, visit }) => {
    await visit("edges/TriggerGoes");
    await button(page, "Fallback").focus();
    await button(page, "Goes").click();
    await expect(popup(page)).toBeVisible();
    await expect(page.getByText("Goes")).toHaveCount(0);
    await button(page, "Close").click();
    await expect(popup(page)).toBeHidden();
    await expect(button(page, "Fallback")).toBeFocused();
  });
});

test.describe("popups inside a Popover", () => {
  const list = (page: Page) => page.getByRole("listbox");

  for (const [way, keys] of [["forward", "Tab"], ["backward to the trigger", "Shift+Tab"]] as const)
    test(`Tab ${way} closes a Combobox inside`, async ({ page, visit, browserName }) => {
      await visit("edges/WithCombobox");
      await button(page, "Open").click();
      await page.getByRole("combobox", { name: "Fruit" }).click();
      await expect(list(page)).toBeVisible();
      await page.keyboard.press(browserName === "webkit" ? `Alt+${keys}` : keys);
      await expect(keys === "Tab" ? page.getByLabel("After") : button(page, "Open")).toBeFocused();
      await expect(list(page)).toBeHidden();
    });

  test("Tab in a menu inside goes to the element after the menu, and the Popover stays", async ({ page, visit, browserName }) => {
    await visit("edges/WithMenu");
    await button(page, "Open").click();
    await button(page, "Menu").click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(page.getByRole("menu")).toBeHidden();
    await expect(button(page, "After")).toBeFocused();
    await expect(popup(page)).toBeVisible();
  });

  test("scrolling a list inside by touch closes neither", async ({ page, visit }) => {
    await visit("edges/WithCombobox");
    await button(page, "Open").click();
    await page.getByRole("combobox", { name: "Fruit" }).click();
    await expect(list(page)).toBeVisible();
    await list(page).evaluate(async (element) => {
      for (const [type, y] of [["touchstart", 100], ["touchmove", 50], ["touchend", 50]] as const) {
        const touch = { identifier: 1, target: element, clientX: 100, clientY: y };
        const event = new Event(type, { bubbles: true, cancelable: true });
        Object.defineProperty(event, "touches", { value: type === "touchend" ? [] : [touch] });
        Object.defineProperty(event, "changedTouches", { value: [touch] });
        element.dispatchEvent(event);
        await new Promise((done) => setTimeout(done, 20));
      }
      element.scrollTop = 50;
    });
    await settled(page);
    await expect(popup(page)).toBeVisible();
    await expect(list(page)).toBeVisible();
  });
});

for (const [kind, name] of [["Tip", "Tooltip"], ["Card", "Hover Card"]] as const) {
  test(`${name} closes when its trigger leaves the page`, async ({ page, visit, calls }) => {
    await visit(`edges/${kind}Goes`);
    await expect(popup(page)).toBeVisible();
    await press(page, "Remove");
    await expect(popup(page)).toBeHidden();
    expect(await calls("open")).toEqual([[false]]);
  });

  test(`${name} stays without its trigger when the close is refused`, async ({ page, visit, calls }) => {
    await visit(`edges/${kind}StaysWithout`);
    await expect(popup(page)).toBeVisible();
    await press(page, "Remove");
    await expect.poll(() => calls("open")).toEqual([[false]]);
    await settled(page);
    await expect(page.locator("#first")).toHaveCount(0);
    await expect(popup(page)).toBeVisible();
    await expect(page.locator("#second")).not.toHaveAttribute("data-popup-open");
  });
}

test("a Tooltip stays open on the way over spaced triggers", async ({ page, visit }) => {
  await visit("edges/Spaced");
  for (const name of ["First", "Second", "Third"]) {
    await button(page, name).hover();
    await expect(popup(page)).toBeVisible();
    await expect(button(page, name)).toHaveAttribute("data-popup-open");
  }
});

test.describe("a Hover Card at a link of several lines", () => {
  const lines = (page: Page, at = 0) => page.locator("[data-slot=hover-card-trigger]").nth(at).evaluate((element) => [...element.getClientRects()].map(({ x, y, width, height }) => ({ x, y, width, height })));
  type Line = Awaited<ReturnType<typeof lines>>[number];
  const to = (page: Page, { x, y, width, height }: Line) => page.mouse.move(x + width / 2, y + height / 2);
  const under = async (page: Page, line: Line): Promise<void> => {
    await expect(popup(page)).toBeVisible();
    await expect.poll(async () => Math.abs((await popup(page).boundingBox())!.y - line.y - line.height - 5)).toBeLessThan(1);
    const box = (await popup(page).boundingBox())!;
    expect(Math.abs(box.x + box.width / 2 - line.x - line.width / 2)).toBeLessThan(1);
  };

  test("held open by the page it stands at the last line", async ({ page, visit }) => {
    await visit("edges/LineOpen");
    const all = await lines(page);
    expect(all.length).toBeGreaterThan(2);
    await under(page, all.at(-1)!);
  });

  test("after a delay it stands at the line where the pointer is by then, also when the page is scrolled", async ({ page, visit }) => {
    await visit("edges/LineLate");
    await page.evaluate(() => scrollTo(0, 1000));
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(1000);
    const all = await lines(page);
    await to(page, all[0]!);
    await to(page, all[1]!);
    await under(page, all[1]!);
  });

  test("open, it stays at its line when the pointer goes to another", async ({ page, visit }) => {
    await visit("edges/LineLate");
    await page.evaluate(() => scrollTo(0, 1000));
    const all = await lines(page);
    await to(page, all[0]!);
    await under(page, all[0]!);
    await to(page, all[1]!);
    await page.waitForTimeout(100);
    await under(page, all[0]!);
  });

  test("opened again while it fades it goes to the new line", async ({ page, visit }) => {
    await visit("edges/LineFades");
    const all = await lines(page);
    await to(page, all[0]!);
    await under(page, all[0]!);
    await page.mouse.move(1000, 650);
    await expect.poll(() => popup(page).evaluate((element) => element.matches(":popover-open"))).toBe(false);
    await to(page, all[1]!);
    await under(page, all[1]!);
  });

  test("opened again by the page it forgets the line that was hovered", async ({ page, visit }) => {
    await visit("edges/LineAgain");
    const all = await lines(page);
    await to(page, all[1]!);
    await under(page, all[1]!);
    await press(page, "Close");
    await expect(popup(page)).toBeHidden();
    await page.mouse.move(1000, 650);
    await press(page, "Show");
    await under(page, all.at(-1)!);
  });

  test("moved by the page to another link it stands at the last line there", async ({ page, visit }) => {
    await visit("edges/LineAgain");
    const all = await lines(page);
    await to(page, all[0]!);
    await under(page, all[0]!);
    await press(page, "Switch");
    await under(page, (await lines(page, 1)).at(-1)!);
  });
});

test.describe("a Hover Card in a Hover Card", () => {
  const [parent, child] = [(page: Page) => page.getByTestId("parent"), (page: Page) => page.getByTestId("child")];

  test("a press that starts in the inner one and ends outside closes neither", async ({ page, visit }) => {
    await visit("edges/CardsOpen");
    await expect(child(page)).toBeVisible();
    await settled(page);
    const box = (await child(page).boundingBox())!;
    await page.mouse.move(box.x + 5, box.y + 5);
    await page.mouse.down();
    await page.mouse.move(1000, 650, { steps: 4 });
    await page.mouse.up();
    await settled(page);
    await expect(parent(page)).toBeVisible();
    await expect(child(page)).toBeVisible();
  });

  test("both close when the pointer leaves the inner one for the page", async ({ page, visit }) => {
    await visit("edges/CardsTimed");
    await page.getByRole("link", { name: "Parent" }).hover();
    await expect(parent(page)).toBeVisible();
    await settled(page);
    await page.getByRole("link", { name: "Child" }).hover();
    await expect(child(page)).toBeVisible();
    await settled(page);
    await child(page).hover();
    await page.mouse.move(1000, 650);
    await expect(child(page)).toBeHidden();
    await expect(parent(page)).toBeHidden({ timeout: 400 });
  });

  test("back in the outer one before it closes, only the inner one closes, and it opens again", async ({ page, visit }) => {
    await visit("edges/CardsTimed");
    const [outer, inner] = [page.getByRole("link", { name: "Parent" }), page.getByRole("link", { name: "Child" })];
    await outer.hover();
    await expect(parent(page)).toBeVisible();
    await settled(page);
    await inner.hover();
    await expect(child(page)).toBeVisible();
    await settled(page);
    await away(page);
    await page.waitForTimeout(150);
    const box = (await parent(page).boundingBox())!;
    await page.mouse.move(box.x + 6, box.y + 6);
    await page.mouse.move(box.x + 8, box.y + 8);
    await expect(child(page)).toBeHidden();
    await page.waitForTimeout(700);
    await expect(parent(page)).toBeVisible();
    await inner.hover();
    await expect(child(page)).toBeVisible();
    await settled(page);
    await child(page).hover();
    await page.waitForTimeout(700);
    await expect(parent(page)).toBeVisible();
    await expect(child(page)).toBeVisible();
  });
});

test.describe("a Combobox and the page", () => {
  test("in a Dialog of the same state a choice closes the Dialog, changes the trigger and empties the filter", async ({ page, visit }) => {
    await visit("edges/InDialog");
    const trigger = page.locator("[data-slot=dialog-trigger]");
    await expect(trigger).toHaveText("Select a fruit");
    await trigger.click();
    const field = page.getByRole("combobox", { name: "Fruit" });
    await field.click();
    await page.keyboard.type("ap");
    await expect(page.getByRole("option", { name: "Banana" })).toBeHidden();
    await page.getByRole("option", { name: "Apple" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toHaveText("Apple");
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(field).toHaveValue("");
    await expect(page.getByRole("option", { name: "Banana" })).toBeVisible();
  });

  test("a value set by the page while it is open is the selected one when it opens again", async ({ page, visit }) => {
    await visit("edges/SetWhileOpen");
    const field = page.getByRole("combobox", { name: "Fruit" });
    await field.click();
    await expect(page.getByRole("option", { selected: true })).toHaveText(["apple"]);
    await press(page, "Set");
    await page.mouse.click(1000, 650);
    await expect(page.getByRole("listbox")).toBeHidden();
    await field.click();
    await expect(page.getByRole("option", { selected: true })).toHaveText(["cherry"]);
  });
});

for (const [kind, where] of [["Menu", ""], ["MenuAway", " with its triggers elsewhere"]] as const)
  test(`a Dropdown Menu${where} opened by the page goes to the trigger that \`triggerId\` names`, async ({ page, visit }) => {
    await visit(`edges/${kind}Several`);
    for (const [name, at, other] of [["By the first", "First", "Second"], ["By the second", "Second", "First"]] as const) {
      await press(page, name);
      await expect(popup(page)).toBeVisible();
      await settled(page);
      const box = (await page.locator(`#${at.toLowerCase()}`).boundingBox())!;
      await expect.poll(async () => Math.abs((await popup(page).boundingBox())!.x - box.x)).toBeLessThanOrEqual(1);
      await expect(page.locator(`#${at.toLowerCase()}`)).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator(`#${other.toLowerCase()}`)).toHaveAttribute("aria-expanded", "false");
    }
    await press(page, "Shut");
    await expect(popup(page)).toBeHidden();
  });

test("a Dropdown Menu with its trigger elsewhere follows the pointer only when the trigger opened it", async ({ page, visit }) => {
  await visit("edges/MenuAwayHover");
  await button(page, "Show").focus();
  await page.keyboard.press("Enter");
  await expect(popup(page)).toBeVisible();
  await settled(page);
  await popup(page).hover();
  await away(page);
  await settled(page);
  await expect(popup(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup(page)).toBeHidden();
  await expect(button(page, "Show")).toBeFocused();
  await button(page, "Open").hover();
  await expect(popup(page)).toBeVisible();
  await settled(page);
  await popup(page).hover();
  await away(page);
  await expect(popup(page)).toBeHidden();
});

test.describe("the snap point of a Drawer", () => {
  const top = async (page: Page) => Math.round((await page.locator("[data-slot=drawer-popup]").boundingBox())!.y);
  const swipe = async (page: Page, by: number, quick = false): Promise<void> => {
    await settled(page);
    const box = (await page.locator("[data-slot=drawer-swipe-handle]").boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let step = 1; step <= 5; step += 1) {
      if (!quick) await page.waitForTimeout(60);
      await page.mouse.move(x, y + (by * step) / 5);
    }
    if (!quick) await page.waitForTimeout(100);
    await page.mouse.up();
  };

  test("follows the page and reports a swipe, and closing puts it back to the first", async ({ page, visit, calls }) => {
    await visit("edges/Snapped");
    await settled(page);
    const height = page.viewportSize()!.height;
    expect(await top(page)).toBe(height - 300);
    expect(await calls("snap")).toEqual([]);
    await button(page, "Low").click();
    await settled(page);
    expect(await top(page)).toBe(height - 200);
    expect(await calls("snap")).toEqual([]);
    await swipe(page, -110);
    await expect.poll(() => calls("snap")).toEqual([[{ next: "300px", type: "snap" }]]);
    await expect(page.getByTestId("point")).toHaveText("300px");
    await swipe(page, 290, true);
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByTestId("point")).toHaveText("200px");
  });

  test("stays where the page keeps it", async ({ page, visit, calls }) => {
    await visit("edges/SnapHeld");
    await settled(page);
    const before = await top(page);
    await swipe(page, 100);
    await expect.poll(() => calls("snap")).toEqual([["200px"]]);
    await settled(page);
    await expect.poll(() => top(page)).toBe(before);
  });
});

test.describe("a Drawer", () => {
  const touch = (page: Page, selector: string, y: number): Promise<boolean> =>
    page.locator(selector).first().evaluate((element, y) => {
      const box = element.getBoundingClientRect();
      const send = (type: string, dy: number): boolean => {
        const event = new Event(type, { bubbles: true, cancelable: true });
        Object.defineProperty(event, "touches", { value: type === "touchend" ? [] : [{ clientX: box.x + 5, clientY: box.y + 5 + dy }] });
        return !element.dispatchEvent(event);
      };
      send("touchstart", 0);
      send("touchmove", y / 4);
      return send("touchmove", y);
    }, y);

  test("leaves a finger on the list of a Combobox inside to the list", async ({ page, visit, calls }) => {
    await visit("edges/DrawerWithCombobox");
    await settled(page);
    await page.getByRole("combobox", { name: "Fruit" }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
    for (const y of [60, -60]) expect(await touch(page, "[role=option]", y)).toBe(false);
    await expect(page.locator("[data-swiping]")).toHaveCount(0);
    expect(await calls("open")).toEqual([]);
    await expect(page.getByRole("listbox")).toBeVisible();
  });

  test("that leaves the page in a swipe leaves no trace of it", async ({ page, visit }) => {
    await visit("edges/DrawerGoes");
    await settled(page);
    const overlay = (await page.locator("[data-slot=drawer-overlay]").elementHandle())!;
    await touch(page, "[data-slot=drawer-popup]", 40);
    expect(await overlay.evaluate((element) => element.hasAttribute("data-swiping"))).toBe(true);
    await press(page, "Remove");
    await expect(page.getByTestId("content")).toHaveCount(0);
    await expect.poll(() => overlay.evaluate((element) => [element.isConnected, element.hasAttribute("data-swiping")])).toEqual([false, false]);
  });

  test("stays open when a fast pull upwards turns back at its end", async ({ page, visit, calls }) => {
    await visit("edges/DrawerFalls");
    await settled(page);
    await page.locator("[data-slot=drawer-swipe-handle]").evaluate((element) => {
      const box = element.getBoundingClientRect();
      element.closest<HTMLElement>("[data-slot=drawer-popup]")!.setPointerCapture = () => undefined;
      for (const [type, y, time] of [["pointerdown", 0, 1000], ["pointermove", -1, 1003], ["pointermove", -180, 1010], ["pointermove", -160, 1015], ["pointerup", -160, 1025]] as const) {
        const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "mouse", pointerId: 1, buttons: type === "pointerup" ? 0 : 1, clientX: box.x + 5, clientY: box.y + 2 + y });
        Object.defineProperty(event, "timeStamp", { value: time });
        element.dispatchEvent(event);
      }
    });
    await settled(page);
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await calls("open")).toEqual([]);
  });

  test("puts nothing on its content that keeps swipes away", async ({ page, visit }) => {
    await visit("edges/DrawerFalls");
    const content = page.locator("[data-slot=drawer-content]");
    await expect(content).not.toHaveAttribute("data-swipe-ignore");
    await expect(content).not.toHaveAttribute("data-base-ui-swipe-ignore");
  });
});

test("a Select gives the focus to the element that `finalFocus` names, and to none with `false`", async ({ page, visit }) => {
  for (const [name, given] of [["SelectGiven", true], ["SelectLeft", false]] as const) {
    await visit(`edges/${name}`);
    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: "One" }).click();
    await expect(page.getByRole("listbox")).toBeHidden();
    if (given) await expect(button(page, "Other")).toBeFocused();
    else await expect(page.getByRole("combobox")).not.toBeFocused();
  }
});

for (const name of ["Popover", "Dialog"])
  test(`a ${name} that begins with radios gives the focus to the checked one`, async ({ page, visit }) => {
    await visit("edges/RadioFirst");
    await button(page, name).click();
    await expect(page.getByRole("radio", { name: "Large" })).toBeFocused();
  });

test.describe("what Tab reaches in a popup", () => {
  type Part = readonly [tag: string, id: string, given?: Readonly<Record<string, string>>, inner?: readonly Part[]];
  const hidden = { style: "clip-path: inset(50%); overflow: hidden; white-space: nowrap; border: 0; padding: 0; width: 1px; height: 1px; margin: -1px; position: fixed; top: 0; left: 0" };
  const cases: readonly (readonly [title: string, parts: readonly Part[], expected: readonly string[]])[] = [
    ["buttons and fields, not a hidden one", [["button", "a"], ["input", "b"], ["input", "c", { type: "hidden" }]], ["a", "b"]],
    ["a frame", [["iframe", "a"]], ["a"]],
    ["nothing that is disabled", [["button", "a"], ["button", "b", { disabled: "" }]], ["a"]],
    ["the summary of closed details, not their content", [["details", "", {}, [["summary", "a"], ["button", "b"]]]], ["a"]],
    ["only the first summary of open details", [["details", "", { open: "" }, [["summary", "a"], ["summary", "b"], ["button", "c"]]]], ["a", "c"]],
    ["what is only marked as disabled", [["div", "a", { tabindex: "0", "aria-disabled": "true" }]], ["a"]],
    ["nothing with visibility hidden", [["button", "a", { style: "visibility: hidden" }]], []],
    ["what stands in display contents, not that itself", [["div", "a", { style: "display: contents", tabindex: "0" }, [["button", "b"]]]], ["b"]],
    ["nothing in display contents that is hidden", [["div", "", { style: "display: contents; visibility: hidden" }, [["button", "a"]]]], []],
    ["what is visible again in something hidden", [["div", "", { style: "visibility: hidden" }, [["button", "a", { style: "visibility: visible" }]]]], ["a"]],
    ["no button that is display contents", [["button", "a", { style: "display: contents" }]], []],
    ["nothing in display none", [["div", "", { style: "display: none" }, [["button", "a"]]]], []],
    ["nothing in a block with content-visibility hidden", [["div", "", { style: "content-visibility: hidden" }, [["button", "a"]]]], []],
    ["what stands in display contents with content-visibility hidden", [["div", "", { style: "display: contents; content-visibility: hidden" }, [["button", "a"]]]], ["a"]],
    ["what stands in something inline with content-visibility hidden", [["div", "", { style: "display: inline; content-visibility: hidden" }, [["button", "a"]]]], ["a"]],
    ["what hides only its own content", [["button", "a", { style: "content-visibility: hidden" }]], ["a"]],
    ["what has no size", [["div", "a", { tabindex: "0", style: "width: 0; height: 0; padding: 0; border: 0" }]], ["a"]],
    ["what only a screen reader sees", [["button", "a", hidden], ["input", "b", { type: "checkbox", ...hidden }]], ["a", "b"]],
    ["of radios with a name the checked one", [["input", "a", { type: "radio", name: "group" }], ["input", "b", { type: "radio", name: "group", checked: "" }], ["button", "c"]], ["b", "c"]],
    ["of radios with a name and none checked the first", [["input", "a", { type: "radio", name: "group" }], ["input", "b", { type: "radio", name: "group" }]], ["a"]],
    ["nothing inert", [["div", "", { inert: "" }, [["button", "a"]]], ["button", "b"]], ["b"]],
  ];

  for (const [title, parts, expected] of cases)
    test(title, async ({ page, visit }) => {
      await visit("edges/Tabbable");
      const reached = await page.getByTestId("place").evaluate((place, parts) => {
        const make = ([tag, id, given = {}, inner = []]: Part): HTMLElement => {
          const element = document.createElement(tag);
          if (id) element.id = id;
          const { style, ...rest } = given;
          for (const [name, value] of Object.entries(rest)) element.setAttribute(name, value);
          if (style) element.style.cssText = style;
          element.append(...(inner.length ? inner.map(make) : tag === "input" || tag === "iframe" ? [] : [id]));
          return element;
        };
        place.append(...parts.map(make));
        return (globalThis as unknown as { reached(): string[] }).reached();
      }, parts);
      expect(reached).toEqual(expected);
    });

  test("what a custom element shows of its children, and nothing in an inert part of it", async ({ page, visit }) => {
    await visit("edges/Tabbable");
    const reached = await page.getByTestId("place").evaluate((place) => {
      for (const kind of ["slot", "none", "inert"]) {
        const host = document.createElement("div");
        const child = document.createElement("button");
        child.id = kind;
        host.append(child);
        const root = host.attachShadow({ mode: "open" });
        const around = document.createElement("div");
        around.inert = kind === "inert";
        if (kind !== "none") around.append(document.createElement("slot"));
        root.append(around);
        place.append(host);
      }
      return (globalThis as unknown as { reached(): string[] }).reached();
    });
    expect(reached).toEqual(["slot"]);
  });
});

test.describe("rows that the page hides with CSS are skipped by the arrows and by letters", () => {
  test("Select", async ({ page, visit }) => {
    await visit("edges/Gaps");
    await page.getByRole("combobox", { name: "Select" }).focus();
    await page.keyboard.press("Enter");
    const option = (name: string) => page.getByRole("option", { name, exact: true });
    await page.keyboard.press("Home");
    await expect(option("First")).toBeFocused();
    for (const name of ["Second", "Third"]) {
      await page.keyboard.press("ArrowDown");
      await expect(option(name)).toBeFocused();
    }
    await page.keyboard.press("Home");
    await page.keyboard.press("s");
    await expect(option("Second")).toBeFocused();
  });

  test("Combobox", async ({ page, visit }) => {
    await visit("edges/Gaps");
    await page.getByRole("combobox", { name: "Combobox" }).click();
    for (const name of ["First", "Second", "Third"]) {
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("option", { name, exact: true })).toHaveAttribute("data-highlighted", "");
    }
  });

  test("Dropdown Menu", async ({ page, visit }) => {
    await visit("edges/Gaps");
    await button(page, "Menu").focus();
    await page.keyboard.press("Enter");
    const item = (name: string) => page.getByRole("menuitem", { name, exact: true });
    await expect(item("First")).toBeFocused();
    for (const name of ["Second", "Third"]) {
      await page.keyboard.press("ArrowDown");
      await expect(item(name)).toBeFocused();
    }
    await page.keyboard.press("Home");
    await page.keyboard.press("s");
    await expect(item("Second")).toBeFocused();
  });
});

for (const [kind, role] of [["Menu", "menu"], ["Select", "listbox"], ["Combobox", "listbox"]] as const)
  test(`a long press on a ${kind} released on a pseudo element of its trigger leaves it open, and further out closes it`, async ({ page, visit }) => {
    await visit(`edges/Wide${kind}`);
    const trigger = page.locator("[aria-haspopup]").first();
    const box = (await trigger.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    for (const [left, open] of [[20, true], [80, false]] as const) {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await expect(page.getByRole(role)).toBeVisible();
      await page.mouse.move(box.x - left, y, { steps: 4 });
      await page.waitForTimeout(500);
      await page.mouse.up();
      await settled(page);
      await expect(page.getByRole(role)).toBeVisible({ visible: open });
      if (open) await page.keyboard.press("Escape");
      await expect(page.getByRole(role)).toBeHidden();
    }
  });
