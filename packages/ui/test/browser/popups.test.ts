import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const at = (page: Page, id: string): Locator => page.getByTestId(id);
const turn = (page: Page, id: string | null): Promise<void> => page.evaluate((to) => (globalThis as unknown as { turn(id: string | null): void }).turn(to), id);
const hidden = (target: Locator): Promise<boolean> => target.evaluate((element) => !!element.closest("[aria-hidden=true],[inert]"));
const press = (target: Locator): Promise<void> => target.evaluate((element: HTMLElement) => element.click());

const alone = async (page: Page, others: string[]): Promise<void> => {
  for (const id of ["btn-1", "btn-2", ...others]) await expect.poll(() => hidden(at(page, id)), id).toBe(true);
  expect(await hidden(at(page, "floating"))).toBe(false);
  expect(await hidden(at(page, "aria-live"))).toBe(false);
  await expect(page.getByRole("button", { name: "One" })).toHaveCount(0);
};
const back = async (page: Page, others: string[]): Promise<void> => {
  await expect(at(page, "floating")).toBeHidden();
  for (const id of ["btn-1", "btn-2", "aria-live", ...others]) expect(await hidden(at(page, id)), id).toBe(false);
  await expect(at(page, "hidden")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("main [aria-hidden]:not([data-testid=hidden],svg,span,select)")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);
};

test.describe("the rest of the page for assistive technology", () => {
  test("Context Menu: is hidden while it is open", async ({ page, visit }) => {
    await visit("popups/MenuAlone");
    for (let time = 0; time < 2; time += 1) {
      await at(page, "reference").click({ button: "right", position: { x: 20, y: 20 } });
      await expect(at(page, "floating")).toBeVisible();
      await alone(page, ["reference"]);
      await expect(page.getByRole("menuitem", { name: "First" })).toBeVisible();
      await page.keyboard.press("Escape");
      await back(page, ["reference"]);
    }
  });

  test("Context Menu: a button after it closes it", async ({ page, visit }) => {
    await visit("popups/MenuAlone");
    await at(page, "reference").click({ button: "right", position: { x: 20, y: 20 } });
    await alone(page, []);
    await press(page.getByRole("button", { name: "Dismiss" }));
    await back(page, ["reference"]);
  });

  test("Combobox: hides the trigger when popup is open with input outside the popup", async ({ page, visit }) => {
    await visit("popups/FieldAlone");
    await page.getByRole("combobox", { name: "Fruit" }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await alone(page, []);
    await expect.poll(() => hidden(page.locator("[popovertarget]"))).toBe(true);
    expect(await hidden(page.locator("[data-slot=input-group]"))).toBe(false);
    await expect(page.getByRole("combobox", { name: "Fruit" })).toBeFocused();
    await expect(page.getByRole("option", { name: "Apple" })).toBeVisible();
    await page.keyboard.press("Escape");
    await back(page, []);
    expect(await hidden(page.locator("[popovertarget]"))).toBe(false);
  });

  for (const which of ["first", "last"] as const)
    test(`Combobox: the ${which} dismiss button closes the list of an input outside it`, async ({ page, visit }) => {
      await visit("popups/FieldAlone");
      await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);
      const input = page.getByRole("combobox", { name: "Fruit" });
      await input.click();
      const buttons = page.getByRole("button", { name: "Dismiss" });
      await expect(buttons).toHaveCount(2);
      expect(await input.evaluate((element) => element.previousElementSibling?.getAttribute("aria-label"))).toBe("Dismiss");
      expect(await at(page, "floating").evaluate((element) => element.nextElementSibling?.getAttribute("aria-label"))).toBe("Dismiss");
      for (const button of await buttons.all()) await expect(button).not.toHaveAttribute("tabindex");
      await press(buttons[which]());
      await expect(page.getByRole("listbox")).toBeHidden();
      await back(page, []);
    });

  for (const which of ["first", "last"] as const)
    test(`Combobox: renders internal dismiss buttons before the input and after the popup, and the ${which} closes it`, async ({ page, visit }) => {
      await visit("popups/SearchModalOpen");
      const buttons = page.getByRole("button", { name: "Dismiss" });
      await expect(buttons).toHaveCount(2);
      const input = page.getByRole("combobox", { name: "Combobox input" });
      expect(await input.evaluate((element) => element.previousElementSibling?.getAttribute("aria-label"))).toBe("Dismiss");
      expect(await at(page, "floating").evaluate((element) => element.nextElementSibling?.getAttribute("aria-label"))).toBe("Dismiss");
      for (const button of await buttons.all()) await expect(button).not.toHaveAttribute("tabindex");
      await alone(page, ["reference"]);
      await press(buttons[which]());
      await expect(page.getByRole("listbox")).toBeHidden();
      await back(page, ["reference"]);
    });

  for (const name of ["MenuAlone", "FieldAlone"]) {
    const after = (page: Page, steps: ("open" | "close" | "remove")[]): Promise<number> =>
      page.evaluate(async (steps) => {
        const popup = document.querySelector<HTMLElement>("[data-testid=floating]")!;
        const before = document.querySelector("[data-testid=btn-1]")!;
        let times = 0;
        new MutationObserver((all) => {
          times += all.filter(({ oldValue }) => oldValue !== "true").length;
        }).observe(before.closest("main")!, { subtree: true, attributeFilter: ["aria-hidden"], attributeOldValue: true });
        const buttons = new MutationObserver((all) => {
          times += all.flatMap(({ addedNodes }) => [...addedNodes]).filter((node) => (node as HTMLElement).ariaLabel === "Dismiss").length;
        });
        buttons.observe(document.body, { subtree: true, childList: true });
        for (const step of steps) {
          if (step === "open") popup.showPopover();
          else if (step === "close") popup.hidePopover();
          else popup.remove();
        }
        for (let frame = 0; frame < 5; frame += 1) await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
        return times;
      }, steps);

    test(`${name}: nothing is hidden when it closes or goes before the next frame`, async ({ page, visit }) => {
      await visit(`popups/${name}`);
      expect(await after(page, ["open", "close"])).toBe(0);
      expect(await hidden(at(page, "btn-1"))).toBe(false);
      expect(await after(page, ["open", "remove"])).toBe(0);
      expect(await hidden(at(page, "btn-1"))).toBe(false);
      await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);
    });

    test(`${name}: the page is hidden once when it opens, closes and opens before the next frame`, async ({ page, visit }) => {
      await visit(`popups/${name}`);
      const once = await after(page, ["open"]);
      expect(once).toBeGreaterThan(0);
      await expect.poll(() => hidden(at(page, "btn-1"))).toBe(true);
      const exits = await page.getByRole("button", { name: "Dismiss" }).count();
      await at(page, "floating").evaluate((popup) => popup.hidePopover());
      await back(page, []);
      await visit(`popups/${name}`);
      expect(await after(page, ["open", "close", "open"])).toBe(once);
      await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(exits);
      await at(page, "floating").evaluate((popup) => popup.hidePopover());
      await back(page, []);
    });
  }

  for (const name of ["DropdownAround", "SelectAround", "PopoverAround", "SearchPlain"])
    test(`${name}: stays in reach, as in shadcn/ui`, async ({ page, visit }) => {
      await visit(`popups/${name}`);
      await at(page, "reference").click();
      await expect(at(page, "floating")).toBeVisible();
      await settled(page);
      await expect(page.getByRole("button", { name: "One" })).toHaveCount(1);
      await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);
    });
});

test.describe("a dialog in a dialog that the page takes away", () => {
  const nested = (page: Page): Promise<string> => at(page, "popup0").evaluate((element) => getComputedStyle(element).getPropertyValue("--nested-dialogs").trim() || "0");
  const toggle = (page: Page): Promise<void> => press(page.getByRole("button", { name: "toggle", includeHidden: true }));

  test("decrements the count when it was open", async ({ page, visit }) => {
    await visit("popups/NestedLeaves");
    await page.getByRole("button", { name: "Trigger 0" }).click();
    await expect(at(page, "popup0")).toBeVisible();
    expect(await nested(page)).toBe("0");
    await page.getByRole("button", { name: "Trigger 1" }).click();
    await expect(at(page, "popup1")).toBeVisible();
    await expect.poll(() => nested(page)).toBe("1");
    await toggle(page);
    await expect(at(page, "popup1")).toHaveCount(0);
    await expect.poll(() => nested(page)).toBe("0");
    await expect(at(page, "popup0")).not.toHaveAttribute("data-nested-dialog-open");
    await toggle(page);
    await expect(page.getByRole("button", { name: "Trigger 1" })).toHaveAttribute("aria-expanded", "false");
    await expect(at(page, "popup1")).toBeHidden();
    await page.getByRole("button", { name: "Trigger 1" }).click();
    await expect(at(page, "popup1")).toBeVisible();
    await expect.poll(() => nested(page)).toBe("1");
  });

  test("decrements the count of the drawers when it was open", async ({ page, visit }) => {
    await visit("popups/NestedDrawerLeaves");
    const drawers = (): Promise<number> => at(page, "popup0").evaluate((element) => Number(getComputedStyle(element).getPropertyValue("--nested-drawers")));
    await page.getByRole("button", { name: "Trigger 0" }).click();
    await expect(at(page, "popup0")).toBeVisible();
    await settled(page);
    await page.getByRole("button", { name: "Trigger 1" }).click();
    await expect(at(page, "popup1")).toBeVisible();
    await expect.poll(drawers).toBe(1);
    await expect(at(page, "popup0")).toHaveAttribute("data-nested-drawer-open", "");
    await toggle(page);
    await expect(at(page, "popup1")).toHaveCount(0);
    await expect.poll(drawers).toBe(0);
    await expect(at(page, "popup0")).not.toHaveAttribute("data-nested-drawer-open");
  });

  test("decrements the count of the drawers when it goes in the step that opened it", async ({ page, visit }) => {
    await visit("popups/NestedDrawerLeaves");
    await page.getByRole("button", { name: "Trigger 0" }).click();
    await expect(at(page, "popup0")).toBeVisible();
    await settled(page);
    await page.evaluate(() => {
      for (const name of ["Trigger 1", "toggle"]) [...document.querySelectorAll("button")].find((one) => one.textContent === name)!.click();
    });
    await expect(at(page, "popup1")).toHaveCount(0);
    await settled(page);
    await expect(at(page, "popup0")).not.toHaveAttribute("data-nested-drawer-open");
    expect(await at(page, "popup0").evaluate((element) => Number(element.style.getPropertyValue("--nested-drawers")))).toBe(0);
  });

  test("does not change the count when it was closed", async ({ page, visit }) => {
    await visit("popups/NestedLeaves");
    await page.getByRole("button", { name: "Trigger 0" }).click();
    await expect(at(page, "popup0")).toBeVisible();
    expect(await nested(page)).toBe("0");
    await toggle(page);
    await expect(page.getByRole("button", { name: "Trigger 1" })).toHaveCount(0);
    expect(await nested(page)).toBe("0");
  });
});

for (const name of ["Dialog", "DropdownMenu", "ContextMenu", "Select"])
  test(`${name}: leaves the page free when it is taken away while it is open`, async ({ page, visit }) => {
    await visit(`popups/${name}Goes`);
    const show = (next: boolean): Promise<void> => page.evaluate((to) => void (globalThis as unknown as { show(next: boolean): void }).show(to), next);
    await at(page, "reference").click({ button: name === "ContextMenu" ? "right" : "left" });
    await expect(at(page, "floating")).toBeVisible();
    await settled(page);
    await expect(page.locator("html")).toHaveAttribute("data-locked");
    await show(false);
    await expect(at(page, "floating")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveAttribute("data-locked");
    await expect(page.locator("[data-shield]")).toHaveCount(0);
    await expect(page.locator("main, main > :not(template,style,script)").and(page.locator("[aria-hidden]"))).toHaveCount(0);
    await show(true);
    await expect(at(page, "floating")).toBeHidden();
    await at(page, "reference").click({ button: name === "ContextMenu" ? "right" : "left" });
    await expect(at(page, "floating")).toBeVisible();
  });

test.describe("Escape that ends a composed text", () => {
  const compose = (target: Locator, key: { isComposing?: boolean; keyCode?: number }): Promise<boolean> =>
    target.evaluate((element, init) => element.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true, ...init })), key);
  const open: Record<string, (page: Page) => Promise<Locator>> = {
    TooltipInput: async (page) => {
      await page.getByRole("textbox").hover();
      return page.getByRole("textbox");
    },
    MenuInput: async (page) => page.getByRole("menuitem"),
    SelectInput: async (page) => page.getByRole("option"),
    NavigationInput: async (page) => {
      await page.getByRole("button", { name: "Open" }).click();
      return page.getByRole("textbox");
    },
  };
  for (const [name, start] of Object.entries(open))
    test(`${name}: does not dismiss with escape key if IME is active`, async ({ page, visit }) => {
      await visit(`popups/${name}`);
      const target = await start(page);
      await expect(at(page, "floating")).toBeVisible();
      await settled(page);
      for (const key of [{ isComposing: true }, { keyCode: 229 }]) {
        expect(await compose(target, key)).toBe(true);
        await settled(page);
        await expect(at(page, "floating")).toBeVisible();
      }
      await compose(target, {});
      await expect(at(page, "floating")).toBeHidden();
    });
});

test("Popover: remains anchored when its trigger moves", async ({ page, visit }) => {
  await visit("popups/Moves");
  const trigger = page.getByRole("button", { name: "Trigger" });
  await trigger.click();
  await expect(at(page, "floating")).toBeVisible();
  await settled(page);
  const before = (await at(page, "floating").boundingBox())!;
  const from = (await trigger.boundingBox())!;
  expect(before.y).toBeCloseTo(from.y + from.height + 4, 0);
  await page.evaluate(() => void (globalThis as unknown as { move(): void }).move());
  await expect.poll(async () => (await trigger.boundingBox())!.y).toBeCloseTo(from.y + 100, 0);
  await expect.poll(async () => (await at(page, "floating").boundingBox())!.y).toBeCloseTo(before.y + 100, 0);
  expect((await at(page, "floating").boundingBox())!.x).toBeCloseTo(before.x, 0);
});

for (const [name, trigger, popup] of [["contained", "trigger", "floating"], ["detached", "first", "far"], ["one of several detached", "second", "far"]] as const)
  test(`Tooltip: a transition of the page's own on opacity starts no fade (${name})`, async ({ page, visit }) => {
    await visit("popups/Fading");
    await at(page, popup).evaluate((element) => {
      const runs: string[] = [];
      Object.assign(globalThis, { runs });
      element.addEventListener("transitionrun", (event) => event.target === element && runs.push(event.propertyName));
    });
    await at(page, trigger).hover();
    await expect(at(page, popup)).toBeVisible();
    await expect
      .poll(() =>
        at(page, popup).evaluate((element) => [
          Number(getComputedStyle(element).opacity),
          element.getAnimations().filter((animation) => (animation as CSSTransition).transitionProperty === "opacity").length,
        ]),
      )
      .toEqual([1, 0]);
    expect(await page.evaluate(() => (globalThis as unknown as { runs: string[] }).runs)).not.toContain("opacity");
  });

test.describe("triggers that the page replaces", () => {
  for (const name of ["Dialog", "AlertDialog", "Popover"])
    for (const [way, start, by] of [["remove", 3, "Fewer"], ["add", 0, "More"]] as const)
      test(`${name}: keeps detached triggers clickable when reparented (${way} wrappers)`, async ({ page, visit }) => {
        await visit(`popups/${name}Nests`);
        const step = async (label: string): Promise<void> => page.getByRole("button", { name: label }).click();
        for (let now = 1; now !== start; now += start > now ? 1 : -1) await step(start > now ? "More" : "Fewer");
        for (let time = 0; time < 4; time += 1) {
          if (time) await step(by);
          const trigger = page.getByRole("button", { name: "Trigger" });
          await expect(trigger).toHaveCount(1);
          expect(await trigger.evaluate((element) => element.parentElement!.children.length > 1)).toBe((start === 3 ? 3 - time : time) === 0);
          await trigger.click();
          await expect(at(page, "floating")).toBeVisible();
          await expect(page.locator("[data-slot$=-trigger]")).toHaveAttribute("aria-expanded", "true");
          await at(page, "floating").getByRole("button", { name: "Close" }).click();
          await expect(at(page, "floating")).toBeHidden();
          await expect(trigger).toBeFocused();
          await expect(trigger).toHaveAttribute("aria-expanded", "false");
        }
      });

  test("Dialog: keeps trigger ownership when another trigger mounts while open", async ({ page, visit }) => {
    await visit("popups/TriggerArrives");
    const one = page.getByRole("button", { name: "Trigger 1", exact: true });
    await one.click();
    const popup = page.getByRole("dialog");
    await expect(popup).toBeVisible();
    const id = await popup.getAttribute("id");
    await expect(one).toHaveAttribute("aria-controls", id!);
    await page.getByRole("button", { name: "Mount trigger 2" }).click();
    const two = page.getByRole("button", { name: "Trigger 2", exact: true });
    await expect(two).toHaveAttribute("aria-expanded", "false");
    await expect(one).toHaveAttribute("aria-expanded", "true");
    await expect(one).toHaveAttribute("aria-controls", id!);
    await expect(two).not.toHaveAttribute("data-popup-open");
    await expect(popup).toBeVisible();
  });

  test("Popover: keeps positioning correct when conditional triggers unmount and the tree remounts", async ({ page, visit }) => {
    await visit("popups/PopoverRemounts");
    const apart = async (): Promise<number> => Math.abs((await at(page, "floating").boundingBox())!.x - (await page.getByRole("button", { name: "Trigger 0" }).boundingBox())!.x);
    await expect(at(page, "floating")).toBeVisible();
    await expect.poll(apart).toBeLessThanOrEqual(1);
    for (const count of [0, 1]) {
      await press(page.getByRole("button", { name: "Toggle" }));
      await expect(page.getByRole("button", { name: "Trigger 1" })).toHaveCount(count);
      await expect(at(page, "floating")).toBeVisible();
      await expect.poll(apart).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("opening by script through a handle", () => {
  for (const [name, mark, on, off] of [
    ["Dialog", "aria-expanded", "true", "false"],
    ["AlertDialog", "aria-expanded", "true", "false"],
    ["Popover", "aria-expanded", "true", "false"],
    ["DropdownMenu", "aria-expanded", "true", "false"],
    ["Tooltip", "data-popup-open", "", null],
    ["HoverCard", "data-popup-open", "", null],
  ] as const)
    test(`${name}: opens at the trigger that is named, with its payload, and closes`, async ({ page, visit }) => {
      await visit(`popups/${name}Handle`);
      const content = at(page, "content");
      await expect(content).toBeHidden();
      for (const [own, other] of [[2, 1], [1, 2], [2, 1]] as const) {
        await turn(page, `trigger${own}`);
        await expect(content).toBeVisible();
        await expect(content).toHaveText(`${own}`);
        await expect.poll(() => page.locator(`#trigger${own}`).getAttribute(mark)).toBe(on);
        expect(await page.locator(`#trigger${other}`).getAttribute(mark)).toBe(off);
        await turn(page, null);
        await expect(content).toBeHidden();
        await expect.poll(() => page.locator(`#trigger${own}`).getAttribute(mark)).toBe(off);
      }
    });

  test("AlertDialog: stays open when the backdrop is clicked", async ({ page, visit }) => {
    await visit("popups/AlertDialogHandle");
    await page.getByRole("button", { name: "Trigger 1" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.mouse.click(5, 5);
    await settled(page);
    await expect(page.getByRole("alertdialog")).toBeVisible();
  });
});

test("Combobox: uses the input when input group is absent", async ({ page, visit }) => {
  await visit("popups/BareInput");
  const popup = at(page, "floating");
  await expect(popup).toBeVisible();
  await settled(page);
  const input = (await page.getByRole("combobox").boundingBox())!;
  expect(input.width).toBeCloseTo(120, 0);
  const box = (await popup.boundingBox())!;
  expect(box.width).toBeCloseTo(input.width, 0);
  expect(box.x).toBeCloseTo(input.x, 0);
  expect(box.y).toBeCloseTo(input.y + input.height, 0);
});

test.describe("closing by script", () => {
  for (const [name, close] of [["AlertStarts", "close"], ["PopoverContained", "hidePopover"], ["PopoverDetached", "hidePopover"], ["PopoverSeveral", "hidePopover"]] as const)
    test(`${name}: closes when the close method is called, and the trigger says so`, async ({ page, visit }) => {
      await visit(`popups/${name}`);
      const popup = name === "AlertStarts" ? page.getByRole("alertdialog") : at(page, "floating");
      const trigger = page.locator("[data-slot$=-trigger]").first();
      await expect(popup).toBeVisible();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await popup.evaluate((element, method) => (element as unknown as Record<string, () => void>)[method]!(), close);
      await expect(popup).toBeHidden();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).not.toHaveAttribute("data-popup-open");
    });
});

test.describe("an overlay drawn as another element", () => {
  for (const [name, stays] of [["DrawnDiv", false], ["DrawnButton", false], ["DrawnKept", true], ["DrawnDrawer", false], ["DrawnDrawerKept", true], ["DrawnAlert", true]] as const)
    test(`${name}: a press on it ${stays ? "leaves the dialog open" : "closes the dialog"}`, async ({ page, visit, calls }) => {
      await visit(`popups/${name}`);
      await page.getByRole("button", { name: "Trigger" }).click();
      await expect(at(page, "floating")).toBeVisible();
      await page.mouse.click(700, 400);
      if (stays) {
        await settled(page);
        await expect(at(page, "floating")).toBeVisible();
      } else {
        await expect(at(page, "floating")).toBeHidden();
        expect(await calls("open")).toEqual([[true], [false]]);
      }
    });
});

test.describe("a Combobox without an input", () => {
  const lit = (page: Page): Locator => page.locator("[data-highlighted]");
  const trigger = (page: Page): Locator => page.locator("[data-slot=combobox-trigger]");
  const failures = (page: Page): string[] => {
    const all: string[] = [];
    page.on("pageerror", ({ message }) => all.push(message));
    return all;
  };

  test("opens, moves and chooses by keyboard, and takes no text", async ({ page, visit, calls }) => {
    const failed = failures(page);
    await visit("popups/NoField");
    await trigger(page).click();
    await expect(at(page, "floating")).toBeVisible();
    await expect(at(page, "floating")).toHaveRole("dialog");
    await expect(lit(page)).toHaveCount(0);
    const walk = async (keys: [string, string | undefined][]): Promise<void> => {
      for (const [key, name] of keys) {
        await page.keyboard.press(key);
        if (name) await expect(lit(page), key).toHaveText(name);
        else await expect(lit(page), key).toHaveCount(0);
      }
    };
    await walk([["ArrowDown", "Apple"], ["ArrowDown", "Banana"], ["b", "Banana"], ["x", "Banana"]]);
    await expect(page.getByRole("option")).toHaveCount(3);
    await page.keyboard.press("Enter");
    await expect(at(page, "floating")).toBeHidden();
    await expect(trigger(page)).toHaveText("Pick Banana");
    await expect(trigger(page)).toBeFocused();
    expect(await calls("value")).toEqual([["Banana"]]);
    await page.keyboard.press("Enter");
    await expect(lit(page)).toHaveText("Banana");
    await walk([["ArrowDown", "Cherry"], ["Home", "Apple"], ["End", "Cherry"], ["ArrowDown", undefined], ["ArrowDown", "Apple"]]);
    await page.keyboard.press("Escape");
    await expect(at(page, "floating")).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await expect(trigger(page)).toHaveText("Pick Banana");
    await page.keyboard.press("ArrowDown");
    await expect(at(page, "floating")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(at(page, "floating")).toBeHidden();
    expect(failed).toEqual([]);
  });

  test("chooses at a press and closes at a press outside", async ({ page, visit }) => {
    await visit("popups/NoField");
    await trigger(page).click();
    await page.getByRole("option", { name: "Cherry" }).click();
    await expect(at(page, "floating")).toBeHidden();
    await expect(trigger(page)).toHaveText("Pick Cherry");
    await trigger(page).click();
    await expect(at(page, "floating")).toBeVisible();
    await settled(page);
    await page.mouse.click(700, 500);
    await expect(at(page, "floating")).toBeHidden();
  });

  test("does not open when it is read only", async ({ page, visit }) => {
    const failed = failures(page);
    await visit("popups/NoFieldOff");
    await trigger(page).click();
    await settled(page);
    await expect(at(page, "floating")).toBeHidden();
    expect(failed).toEqual([]);
  });

  test("a list in the page takes a press and no Tab", async ({ page, visit, calls }) => {
    const failed = failures(page);
    await visit("popups/NoFieldInline");
    await page.getByRole("option", { name: "Apple" }).click();
    await expect(page.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true");
    expect(await calls("value")).toEqual([["Apple"]]);
    await page.keyboard.press("Tab");
    await expect(page.locator("[role=combobox]:focus")).toHaveCount(0);
    expect(failed).toEqual([]);
  });

  test("a Combobox with an input has that one alone", async ({ page, visit }) => {
    for (const name of ["popups/SearchPlain", "popups/FieldAlone", "combobox/Inline"]) {
      await visit(name);
      await expect(page.locator("[data-input-of]"), name).toHaveCount(1);
    }
  });

  test("an input after the list is the one that is used", async ({ page, visit }) => {
    await visit("popups/LateField");
    await page.getByRole("combobox", { name: "Fruit" }).pressSequentially("ban");
    await expect(page.getByRole("option")).toHaveText(["Banana"]);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("combobox", { name: "Fruit" })).toHaveValue("Banana");
  });
});
