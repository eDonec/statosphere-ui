import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const popup = (page: Page) => page.getByTestId("content");
const trigger = (page: Page, name = "Open") => page.locator("[data-slot$=-trigger]", { hasText: name });

const press = async (page: Page): Promise<void> => {
  await trigger(page).click();
};
const hover = async (page: Page): Promise<void> => {
  await trigger(page).hover();
};
const escape = (page: Page): Promise<void> => page.keyboard.press("Escape");
const away = async (page: Page): Promise<void> => {
  await page.mouse.move(900, 600, { steps: 4 });
};

const slowly = (page: Page) =>
  page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(
      "@keyframes slow { from { opacity: 0.2 } } @keyframes other { from { opacity: 0.3 } } @keyframes endless { to { outline-offset: 1px } } [data-testid=content]:is(:popover-open, :popover-open *, [open], [open] *) { animation: slow 60s !important } [data-testid=content] { transition: none !important } [data-testid=content].other:is(:popover-open, :popover-open *, [open], [open] *) { animation-name: other !important } [data-testid=content] > :first-child { animation: endless 1s infinite !important }",
    );
    document.adoptedStyleSheets.push(sheet);
  });
const running = (page: Page, name: string) => page.evaluate((wanted) => document.getAnimations().some((one) => (one as CSSAnimation).animationName === wanted && one.playState !== "finished"), name);

const finish = (page: Page, name: string) =>
  page.evaluate((wanted) => {
    for (const one of document.getAnimations()) if ((one as CSSAnimation).animationName === wanted) one.finish();
  }, name);

const kinds = [
  { kind: "Alert", name: "Alert Dialog", open: press, close: escape, modal: true },
  { kind: "Plain", name: "Dialog", open: press, close: escape, modal: true },
  { kind: "Away", name: "Dialog with a trigger elsewhere", open: press, close: escape, modal: true },
  { kind: "Side", name: "Sheet", open: press, close: escape, modal: true },
  { kind: "Drawn", name: "Drawer", open: press, close: escape, modal: true },
  { kind: "Pop", name: "Popover", open: press, close: escape, modal: false },
  { kind: "List", name: "Dropdown Menu", open: press, close: escape, modal: false },
  { kind: "ListAway", name: "Dropdown Menu with a trigger elsewhere", open: press, close: escape, modal: false },
  { kind: "Tip", name: "Tooltip", open: hover, close: away, modal: false },
  { kind: "Card", name: "Hover Card", open: hover, close: away, modal: false },
];

for (const { kind, name, open, close, modal } of kinds) {
  test.describe(`${name} open state`, () => {
    const states = async (calls: (name: string) => Promise<unknown[][]>) => (await calls("open")).map(([call]) => (call as { open: boolean }).open);

    test("follows `open` and reports what the reader asks for", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Controlled`);
      await expect(popup(page)).toBeHidden();
      expect(await states(calls)).toEqual([]);
      await open(page);
      await expect(popup(page)).toBeVisible();
      expect(await states(calls)).toEqual([true]);
      await settled(page);
      await close(page);
      await expect(popup(page)).toBeHidden();
      expect(await states(calls)).toEqual([true, false]);
    });

    test("does not report what the page changes itself", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Controlled`);
      await page.getByRole("button", { name: "Outside" }).click();
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => calls("done")).toEqual([[true]]);
      expect(await states(calls)).toEqual([]);
    });

    test("stays open while `open` is true", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Stays`);
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await page.keyboard.press("Escape");
      await expect.poll(() => states(calls)).toEqual([false]);
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });

    test("stays closed while `open` is false, with `defaultOpen` too", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Shut`);
      await expect(popup(page)).toBeHidden();
      await open(page);
      await expect.poll(() => states(calls)).toEqual([true]);
      await settled(page);
      await expect(popup(page)).toBeHidden();
      await expect(trigger(page)).not.toHaveAttribute("data-popup-open");
    });

    test("without `open` it reports each change once and its end", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Changes`);
      expect(await calls("done")).toEqual([]);
      await open(page);
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => calls("done")).toEqual([[true]]);
      await close(page);
      await expect.poll(() => calls("done")).toEqual([[true], [false]]);
      expect(await states(calls)).toEqual([true, false]);
    });

    test("the end is reported after the animation", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Changes`);
      await slowly(page);
      await open(page);
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.getAnimations().some((one) => (one as CSSAnimation).animationName === "slow"))).toBe(true);
      expect(await calls("done")).toEqual([]);
      await finish(page, "slow");
      await expect.poll(() => calls("done")).toEqual([[true]]);
    });

    test("an animation that starts again is waited for", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Changes`);
      await slowly(page);
      await open(page);
      await expect.poll(() => running(page, "slow")).toBe(true);
      await popup(page).evaluate((element) => element.classList.add("other"));
      await expect.poll(() => running(page, "other")).toBe(true);
      expect(await calls("done")).toEqual([]);
      await finish(page, "other");
      await expect.poll(() => calls("done")).toEqual([[true]]);
    });

    test("closed during its animation it reports only the end of closing", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Changes`);
      await slowly(page);
      await open(page);
      await expect.poll(() => running(page, "slow")).toBe(true);
      await page.keyboard.press("Escape");
      await expect.poll(() => calls("done")).toEqual([[false]]);
      await expect(popup(page)).toBeHidden();
      expect(await calls("done")).toEqual([[false]]);
    });

    test("`defaultOpen` opens it once and says nothing", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Begins`);
      await expect(popup(page)).toBeVisible();
      expect(await states(calls)).toEqual([]);
      await settled(page);
      await page.keyboard.press("Escape");
      await expect(popup(page)).toBeHidden();
      expect(await states(calls)).toEqual([false]);
    });

    test("preventDefault() keeps it closed", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}RefusesOpen`);
      await open(page);
      await expect.poll(() => states(calls)).toEqual([true]);
      await settled(page);
      await expect(popup(page)).toBeHidden();
      await expect(trigger(page)).not.toHaveAttribute("data-popup-open");
    });

    test("preventDefault() keeps it open", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}RefusesClose`);
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await page.keyboard.press("Escape");
      await expect.poll(() => states(calls)).toEqual([false]);
      await settled(page);
      await expect(popup(page)).toBeVisible();
      expect(await states(calls)).toEqual([false]);
    });

    if (!modal) return;

    test("a button closes it in a browser that does not know `request-close`", async ({ page, visit, calls }) => {
      await page.addInitScript(() =>
        addEventListener(
          "command",
          (event) => {
            if ((event as Event & { command: string }).command !== "request-close") return;
            event.preventDefault();
            event.stopImmediatePropagation();
          },
          true,
        ),
      );
      await visit(`opening/${kind}Changes`);
      await open(page);
      await expect(popup(page)).toBeVisible();
      await popup(page).locator("[data-slot$=-close],[data-slot$=-cancel]", { hasText: /Shut|Close/ }).last().click();
      await expect(popup(page)).toBeHidden();
      expect(await states(calls)).toEqual([true, false]);
    });

    test("a button that closes it asks first", async ({ page, visit, calls }) => {
      await visit(`opening/${kind}Stays`);
      await expect(popup(page)).toBeVisible();
      await popup(page).locator("[data-slot$=-close],[data-slot$=-cancel]", { hasText: /Shut|Close/ }).last().click();
      await expect.poll(() => states(calls)).toEqual([false]);
      await settled(page);
      await expect(popup(page)).toBeVisible();
    });
  });
}

test.describe("Popover open state by hand", () => {
  test("a press beside it is refused", async ({ page, visit, calls }) => {
    await visit("opening/PopStays");
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await page.mouse.click(900, 600);
    await expect.poll(async () => (await calls("open")).length).toBe(1);
    await settled(page);
    await expect(popup(page)).toBeVisible();
  });
});

for (const [kind, name] of [["Tip", "Tooltip"], ["Card", "Hover Card"]] as const) {
  test(`${name} opened by the page is at its trigger and stays when the pointer goes over it and away`, async ({ page, visit }) => {
    await visit(`opening/${kind}Controlled`);
    await page.getByRole("button", { name: "Outside" }).click();
    await expect(popup(page)).toBeVisible();
    await expect(trigger(page)).toHaveAttribute("data-popup-open");
    await settled(page);
    await popup(page).hover();
    await away(page);
    await settled(page);
    await expect(popup(page)).toBeVisible();
  });
}

test.describe("Popover opened by the page", () => {
  const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
  const beside = async (page: Page, name: string): Promise<void> => {
    await settled(page);
    await expect.poll(async () => Math.abs((await popup(page).boundingBox())!.x - (await button(page, name).boundingBox())!.x)).toBeLessThanOrEqual(1);
  };

  test("opens at the trigger that `triggerId` names and gives the focus back to where it was", async ({ page, visit }) => {
    await visit("opening/PopSeveral");
    await page.evaluate(() => addEventListener("focusin", ({ target }) => (document.body.dataset.last = (target as Element).textContent === "By the second" ? "By the second" : document.body.dataset.last ?? "Second")));
    await button(page, "By the first").click();
    await expect(popup(page)).toBeVisible();
    await beside(page, "First");
    await button(page, "Shut").click();
    await expect(popup(page)).toBeHidden();
    await button(page, "By the second").click();
    await expect(popup(page)).toBeVisible();
    await beside(page, "Second");
    await expect(button(page, "First")).toHaveAttribute("aria-expanded", "false");
    await expect(button(page, "Second")).toHaveAttribute("aria-expanded", "true");
    await button(page, "Shut").click();
    await expect(popup(page)).toBeHidden();
    await expect(button(page, await page.evaluate(() => document.body.dataset.last!))).toBeFocused();
  });

  test("goes to the other trigger when the page names it while it is open", async ({ page, visit }) => {
    await visit("opening/PopSeveral");
    await button(page, "By the first").click();
    await expect(popup(page)).toBeVisible();
    await beside(page, "First");
    await button(page, "By the second").evaluate((element: HTMLElement) => element.click());
    await beside(page, "Second");
    await expect(button(page, "First")).toHaveAttribute("aria-expanded", "false");
    await expect(button(page, "First")).not.toHaveAttribute("data-popup-open");
    await expect(button(page, "Second")).toHaveAttribute("aria-expanded", "true");
    await expect(button(page, "Second")).toHaveAttribute("data-popup-open");
  });

  test("gives the focus to the trigger it names when nothing had it, not to the one used before", async ({ page, visit }) => {
    await visit("opening/PopSeveral");
    await button(page, "First").click();
    await expect(popup(page)).toBeVisible();
    await button(page, "Shut").click();
    await expect(button(page, "First")).toBeFocused();
    await button(page, "First").blur();
    await button(page, "Without focus").click();
    await expect(popup(page)).toBeVisible();
    await button(page, "Shut").click();
    await expect(popup(page)).toBeHidden();
    await expect(button(page, "Second")).toBeFocused();
  });

  test("open from the start marks the trigger that `triggerId` names", async ({ page, visit }) => {
    await visit("opening/PopSecond");
    await expect(popup(page)).toBeVisible();
    await expect(button(page, "First")).toHaveAttribute("aria-expanded", "false");
    await expect(button(page, "Second")).toHaveAttribute("aria-expanded", "true");
  });

  test("stays when the pointer leaves it, also with a trigger that opens on hover", async ({ page, visit }) => {
    await visit("opening/PopHover");
    await button(page, "Show").click();
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await popup(page).hover();
    await away(page);
    await settled(page);
    await expect(popup(page)).toBeVisible();
  });

  test("closes when the pointer leaves it after its trigger opened it on hover", async ({ page, visit }) => {
    await visit("opening/PopHover");
    await trigger(page).hover();
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await popup(page).hover();
    await expect(popup(page)).toBeVisible();
    await away(page);
    await expect(popup(page)).toBeHidden();
  });

  test("a press on the trigger keeps a popup that hover opened", async ({ page, visit }) => {
    await visit("opening/PopHover");
    await trigger(page).hover();
    await expect(popup(page)).toBeVisible();
    await trigger(page).click();
    await expect(popup(page)).toBeVisible();
    await popup(page).hover();
    await away(page);
    await settled(page);
    await expect(popup(page)).toBeVisible();
  });

  test("nested ones give the focus back in the order they close", async ({ page, visit }) => {
    await visit("opening/PopNested");
    await button(page, "Parent").click();
    await expect(page.getByTestId("parent")).toBeVisible();
    await button(page, "Open child").focus();
    await page.keyboard.press("Enter");
    await expect(popup(page)).toBeVisible();
    await button(page, "Close child").click();
    await expect(popup(page)).toBeHidden();
    await expect(page.getByTestId("parent")).toBeVisible();
    await expect(button(page, "Open child")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("parent")).toBeHidden();
    await expect(button(page, "Parent")).toBeFocused();
  });
});

test("a Dropdown Menu opened by the page takes the focus and gives it back to what opened it", async ({ page, visit }) => {
  await visit("opening/ListControlled");
  await page.getByRole("button", { name: "Outside" }).focus();
  await page.keyboard.press("Enter");
  await expect(popup(page)).toBeVisible();
  await expect(popup(page)).toBeFocused();
  await settled(page);
  await page.keyboard.press("Escape");
  await expect(popup(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Outside" })).toBeFocused();
});

test("a Dialog that is open from the start marks the trigger that `triggerId` names", async ({ page, visit }) => {
  await visit("opening/PlainSecond");
  await expect(popup(page)).toBeVisible();
  await expect(page.locator("#first")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#second")).toHaveAttribute("aria-expanded", "true");
});

test("an Alert Dialog held open marks its only trigger", async ({ page, visit }) => {
  await visit("opening/AlertStays");
  await expect(popup(page)).toBeVisible();
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
});

test("only the main button on the backdrop asks a Dialog to close", async ({ page, visit, calls }) => {
  await visit("opening/PlainStays");
  await expect(popup(page)).toBeVisible();
  await settled(page);
  await page.mouse.click(8, 8, { button: "right" });
  await settled(page);
  expect(await calls("open")).toEqual([]);
  await page.mouse.click(8, 8);
  await expect.poll(async () => (await calls("open")).length).toBe(1);
});

test("a question that a refused close opens gives the focus back into the Dialog", async ({ page, visit }) => {
  await visit("opening/PlainConfirms");
  await trigger(page, "Write").click();
  const text = page.getByLabel("Text");
  await text.click();
  await page.keyboard.type("x");
  await settled(page);
  await page.mouse.click(8, 8);
  const back = page.getByRole("button", { name: "Go back" });
  await expect(back).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("question")).toBeHidden();
  await expect(text).toBeFocused();
  await expect(popup(page)).toBeVisible();
});

for (const [kind, name] of [["Tip", "Tooltip"], ["Card", "Hover Card"]] as const)
  test(`${name} opened by the page goes to the trigger that \`triggerId\` names`, async ({ page, visit }) => {
    await visit(`opening/${kind}Several`);
    const beside = (at: string) =>
      expect.poll(async () => Math.abs((await popup(page).boundingBox())!.x - (await trigger(page, at).boundingBox())!.x)).toBeLessThanOrEqual(1);
    for (const [press, at, other] of [["By the first", "First", "Second"], ["By the second", "Second", "First"]] as const) {
      await page.getByText(press, { exact: true }).evaluate((element: HTMLElement) => element.click());
      await expect(popup(page)).toBeVisible();
      await settled(page);
      await beside(at);
      await expect(trigger(page, at)).toHaveAttribute("data-popup-open");
      await expect(trigger(page, other)).not.toHaveAttribute("data-popup-open");
    }
    await page.getByText("Shut", { exact: true }).evaluate((element: HTMLElement) => element.click());
    await expect(popup(page)).toBeHidden();
  });

test.describe("a swipe that closes a Drawer", () => {
  const top = async (page: Page) => Math.round((await popup(page).boundingBox())!.y);
  const swipe = async (page: Page): Promise<void> => {
    await settled(page);
    const box = (await popup(page).locator("[data-slot=drawer-swipe-handle]").boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let step = 1; step <= 5; step += 1) await page.mouse.move(x, y + step * 36);
    await page.mouse.up();
  };

  for (const [name, story] of [["refused by the handler", "DrawnSnapsRefused"], ["not taken by the page", "DrawnSnapsHeld"]] as const)
    test(`${name} puts it back at its snap point`, async ({ page, visit, calls }) => {
      await visit(`opening/${story}`);
      await settled(page);
      const before = await top(page);
      await swipe(page);
      await expect.poll(async () => (await calls("open")).length).toBe(1);
      await settled(page);
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => top(page)).toBe(before);
      await expect(popup(page)).not.toHaveAttribute("data-swipe-dismiss");
      await expect(popup(page)).not.toHaveAttribute("data-swiping");
      expect(await popup(page).evaluate((element) => element.style.getPropertyValue("--drawer-swipe-movement-y"))).toMatch(/^(0px)?$/);
    });

  test("taken by the page closes it once", async ({ page, visit, calls }) => {
    await visit("opening/DrawnSnaps");
    await swipe(page);
    await expect(popup(page)).toBeHidden();
    expect((await calls("open")).length).toBe(1);
  });
});

for (const [name, show, stays] of [["the page", "Show", true], ["its trigger", "Open", false]] as const)
  test(`a Dropdown Menu that ${name} opened ${stays ? "stays" : "closes"} when the pointer leaves it`, async ({ page, visit }) => {
    await visit("opening/ListHover");
    const button = page.getByRole("button", { name: show, exact: true });
    await (stays ? button.click() : button.hover());
    await expect(popup(page)).toBeVisible();
    await settled(page);
    await popup(page).hover();
    await away(page);
    await settled(page);
    await expect(popup(page)).toBeVisible({ visible: stays });
  });

for (const [kind, name] of [["Tip", "Tooltip"], ["Card", "Hover Card"]] as const)
  test(`${name} opens on focus and closes on blur, and reports both`, async ({ page, visit, calls }) => {
    await visit(`opening/${kind}Changes`);
    await page.keyboard.press("Tab");
    await trigger(page).focus();
    await expect(popup(page)).toBeVisible();
    await trigger(page).blur();
    await expect(popup(page)).toBeHidden();
    expect((await calls("open")).map(([call]) => (call as { open: boolean }).open)).toEqual([true, false]);
  });

test("a Tooltip held open stays while a trigger inside it is hovered", async ({ page, visit }) => {
  await visit("opening/TipNested");
  const outer = page.getByTestId("outer");
  await expect(outer).toBeVisible();
  await settled(page);
  await trigger(page, "Inner").hover();
  await expect(popup(page)).toBeVisible();
  await settled(page);
  await expect(outer).toBeVisible();
});

const silent = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(Animation.prototype, "finished", {
      get: () => {
        document.documentElement.dataset.asked = "";
        return new Promise(() => {});
      },
    });
  });
const shortly = (page: Page, more = "") =>
  page.evaluate((text) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    document.adoptedStyleSheets.push(sheet);
  }, `@keyframes short { from { opacity: 0.2 } } @keyframes scrolled { from { outline-offset: 1px } } [data-testid=content] { transition: none !important; animation: short 0.2s !important; ${more} }`);
const animation = (page: Page, change: "pause" | "play" | "lengthen" | "finish") =>
  page.evaluate((what) => {
    const one = document.getAnimations().find((each) => (each as CSSAnimation).animationName === "short")!;
    if (what === "lengthen") one.effect!.updateTiming({ duration: 60_000 });
    else one[what]();
  }, change);

test("the end is reported when the browser draws no frame that would tell it", async ({ page, visit, calls }) => {
  await silent(page);
  await visit("opening/SideChanges");
  await shortly(page);
  await press(page);
  await expect.poll(() => calls("done")).toEqual([[true]]);
  await expect(page.locator("html")).toHaveAttribute("data-asked");
});

for (const [kind, name] of [["Alert", "Alert Dialog"], ["Plain", "Dialog"], ["Side", "Sheet"], ["Drawn", "Drawer"]] as const)
  test(`${name} follows \`open\` through a component of the page that hands its props on`, async ({ page, visit, calls }) => {
    await visit(`opening/${kind}Wrapped`);
    await expect(popup(page)).toBeHidden();
    await trigger(page).click();
    await expect(popup(page)).toBeVisible();
    await escape(page);
    await expect(popup(page)).toBeHidden();
    await page.getByRole("button", { name: "Outside" }).click();
    await expect(popup(page)).toBeVisible();
    expect((await calls("open")).map(([call]) => (call as { open: boolean }).open)).toEqual([true, false]);
  });

test("the end waits for a paused animation, also without a word from the browser", async ({ page, visit, calls }) => {
  await silent(page);
  await visit("opening/SideChanges");
  await shortly(page, "animation-play-state: paused !important;");
  await press(page);
  await expect.poll(() => running(page, "short")).toBe(true);
  await page.waitForTimeout(900);
  expect(await calls("done")).toEqual([]);
  await animation(page, "play");
  await expect.poll(() => calls("done")).toEqual([[true]]);
});

test("the end waits for the delay of an animation, also without a word from the browser", async ({ page, visit, calls }) => {
  await silent(page);
  await visit("opening/SideChanges");
  await shortly(page, "animation-delay: 1.5s !important;");
  await press(page);
  await expect.poll(() => running(page, "short")).toBe(true);
  await page.waitForTimeout(700);
  expect(await calls("done")).toEqual([]);
  await expect.poll(() => calls("done")).toEqual([[true]]);
  expect(await running(page, "short")).toBe(false);
});

test("the end waits for an animation that the page makes longer", async ({ page, visit, calls }) => {
  await visit("opening/SideChanges");
  await shortly(page, "animation-play-state: paused !important;");
  await press(page);
  await expect.poll(() => running(page, "short")).toBe(true);
  await animation(page, "lengthen");
  await animation(page, "play");
  await page.waitForTimeout(900);
  expect(await calls("done")).toEqual([]);
  await animation(page, "finish");
  await expect.poll(() => calls("done")).toEqual([[true]]);
});

test("the end does not wait for an animation that follows a scroller", async ({ page, visit, calls }) => {
  await visit("opening/SideChanges");
  await shortly(page, "animation: scrolled linear both !important; animation-timeline: scroll(root) !important;");
  await press(page);
  await expect.poll(() => calls("done")).toEqual([[true]]);
});

test("an animation that is ended early does not leave the end to the clock of the longest", async ({ page, visit, calls }) => {
  await page.addInitScript(() => {
    const real = Object.getOwnPropertyDescriptor(Animation.prototype, "finished")!;
    Object.defineProperty(Animation.prototype, "finished", {
      get() {
        return (this as CSSAnimation).animationName === "slow" ? real.get!.call(this) : new Promise(() => {});
      },
    });
  });
  await visit("opening/SideChanges");
  await slowly(page);
  await page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync("@keyframes brief { from { outline-offset: 1px } } [data-testid=content] > :first-child { animation: brief 0.2s !important }");
    document.adoptedStyleSheets.push(sheet);
  });
  await press(page);
  await expect.poll(() => running(page, "slow")).toBe(true);
  await page.waitForTimeout(500);
  expect(await calls("done")).toEqual([]);
  await finish(page, "slow");
  await expect.poll(() => calls("done")).toEqual([[true]]);
});
