import { type Page } from "@playwright/test";
import { expect, settled, test as base } from "./support.ts";

const test = base.extend<{ said: (name: string) => Promise<unknown[]> }>({
  said: async ({ calls }, use) => {
    await use(async (name) => (await calls(name)).map(([value]) => value));
  },
});

const trigger = (page: Page, number: number) => page.locator("summary", { hasText: `Trigger ${number}` });
const panel = (page: Page, number: number) => page.getByText(`Panel contents ${number}`);
const item = (page: Page, number: number) => page.locator("details", { has: page.locator("summary", { hasText: `Trigger ${number}` }) }).last();

const expectOpen = async (page: Page, number: number, open: boolean) => {
  await (open ? expect(item(page, number)) : expect(item(page, number)).not).toHaveAttribute("open");
  await expect(panel(page, number)).toBeVisible({ visible: open });
};

test.describe("ARIA attributes", () => {
  test("the panel is a region with the name of its heading, in the summary of a details", async ({ page, visit }) => {
    await visit("accordion/Open");
    await expect(page.getByRole("region", { name: "Trigger 1" })).toContainText("Panel contents 1");
    await expect(trigger(page, 1).getByRole("heading", { name: "Trigger 1", level: 3 })).toBeVisible();
  });

  test("ids of the page stay and leave the name of the panel whole", async ({ page, visit }) => {
    await visit("accordion/Ids");
    await expect(trigger(page, 1)).toHaveAttribute("id", "custom-trigger-id");
    await expect(page.getByRole("region", { name: "Trigger 1" })).toHaveAttribute("id", "custom-panel-id");
  });
});

test.describe("open state", () => {
  test("uncontrolled", async ({ page, visit }) => {
    await visit("accordion/NoValues");
    await expectOpen(page, 1, false);
    await trigger(page, 1).click();
    await expectOpen(page, 1, true);
    await expectOpen(page, 2, false);
    await trigger(page, 1).click();
    await expectOpen(page, 1, false);
  });

  test("defaultValue opens the item with that value", async ({ page, visit }) => {
    await visit("accordion/Open");
    await expectOpen(page, 1, true);
    await expectOpen(page, 2, false);
  });

  test("multiple items can be open when `multiple = true`", async ({ page, visit }) => {
    await visit("accordion/Multiple");
    await trigger(page, 1).click();
    await trigger(page, 2).click();
    await expectOpen(page, 1, true);
    await expectOpen(page, 2, true);
  });

  test("when false only one item can be open", async ({ page, visit }) => {
    await visit("accordion/Single");
    await trigger(page, 1).click();
    await expectOpen(page, 1, true);
    await trigger(page, 2).click();
    await expectOpen(page, 2, true);
    await expectOpen(page, 1, false);
  });

  test("one accordion in another", async ({ page, visit }) => {
    await visit("accordion/Nested");
    await expectOpen(page, 1, false);
    await trigger(page, 1).click();
    await expectOpen(page, 1, true);
    await expect(page.locator("details").first()).toHaveJSProperty("open", true);
    const icons = trigger(page, 2).locator("svg");
    await expect(icons.first()).toBeVisible();
    await expect(icons.last()).toBeHidden();
    await expect(trigger(page, 1).locator("svg").first()).toBeHidden();
    await expect(trigger(page, 1).locator("svg").last()).toBeVisible();
  });
});

test.describe("disabled", () => {
  test("can disable the whole accordion", async ({ page, visit }) => {
    await visit("accordion/Disabled");
    for (const number of [1, 2]) {
      await expect(item(page, number)).toHaveAttribute("data-disabled");
      await expect(trigger(page, number)).toHaveAttribute("data-disabled");
      await expect(trigger(page, number).locator("h3")).toHaveAttribute("data-disabled");
      await expect(item(page, number).locator("[role=region]")).toHaveAttribute("data-disabled");
    }
  });

  test("can disable one accordion item", async ({ page, visit }) => {
    await visit("accordion/DisabledItem");
    await expect(item(page, 1)).toHaveAttribute("data-disabled");
    await expect(trigger(page, 1)).toHaveAttribute("data-disabled");
    await expect(item(page, 2)).not.toHaveAttribute("data-disabled");
    await expect(trigger(page, 2)).not.toHaveAttribute("data-disabled");
  });

  for (const file of ["DisabledChanges", "DisabledRootChanges"]) {
    test(`${file}: does not toggle or fire callbacks`, async ({ page, visit, said }) => {
      await visit(`accordion/${file}`);
      await trigger(page, 1).click({ force: true });
      await trigger(page, 1).focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("Enter");
      await expectOpen(page, 1, false);
      expect(await said("value")).toEqual([]);
      expect(await said("open")).toEqual([]);
    });
  }
});

test.describe("keyboard", () => {
  for (const key of ["Enter", "Space"]) {
    test(`key: ${key} toggles the Accordion open state`, async ({ page, visit, browserName }) => {
      await visit("accordion/Single");
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(trigger(page, 1)).toBeFocused();
      await page.keyboard.press(key);
      await expectOpen(page, 1, true);
      await page.keyboard.press(key);
      await expectOpen(page, 1, false);
    });
  }

  test("opens and closes on Space keyup", async ({ page, visit, said }) => {
    await visit("accordion/Changes");
    await trigger(page, 1).focus();
    for (const [index, open] of [true, false].entries()) {
      await page.keyboard.down("Space");
      expect(await said("open")).toHaveLength(index);
      await expect(item(page, 1)).toHaveJSProperty("open", !open);
      await page.keyboard.up("Space");
      await expect(item(page, 1)).toHaveJSProperty("open", open);
      expect(await said("open")).toHaveLength(index + 1);
    }
    expect(await said("open")).toEqual([
      { open: true, type: "click" },
      { open: false, type: "click" },
    ]);
  });
});

test.describe("change handlers", () => {
  test("default item value", async ({ page, visit, said }) => {
    await visit("accordion/ChangesNumbers");
    expect(await said("value")).toEqual([]);
    await trigger(page, 1).click();
    expect(await said("value")).toEqual([[0]]);
    await trigger(page, 2).focus();
    await page.keyboard.press("Space");
    expect(await said("value")).toEqual([[0], [0, 1]]);
  });

  test("custom item value", async ({ page, visit, said }) => {
    await visit("accordion/Changes");
    await trigger(page, 2).click();
    await trigger(page, 1).click();
    await trigger(page, 2).click();
    expect((await said("value")).map((call) => (call as { value: string[] }).value)).toEqual([["two"], ["two", "one"], ["one"]]);
  });

  test("`multiple` is false", async ({ page, visit, said }) => {
    await visit("accordion/ChangesSingle");
    await trigger(page, 1).click();
    await trigger(page, 2).click();
    await trigger(page, 2).click();
    expect(await said("value")).toEqual([["one"], ["two"], []]);
  });

  test("an item that the browser opens to show what was found tells the page once", async ({ page, visit, said }) => {
    await visit("accordion/Changes");
    await item(page, 1).evaluate((element: HTMLDetailsElement) => (element.open = true));
    await expect.poll(() => said("value")).toEqual([{ value: ["one"], type: "toggle" }]);
    expect(await said("open")).toEqual([{ open: true, type: "toggle" }]);
    await trigger(page, 1).click();
    await expect.poll(() => said("value")).toEqual([
      { value: ["one"], type: "toggle" },
      { value: [], type: "click" },
    ]);
  });

  test("onOpenChange prevents opening, and onValueChange is not called", async ({ page, visit, said }) => {
    await visit("accordion/ItemRefuses");
    await trigger(page, 1).click();
    await expectOpen(page, 1, false);
    expect(await said("value")).toEqual([]);
  });

  test("onValueChange prevents opening", async ({ page, visit, said }) => {
    await visit("accordion/RootRefuses");
    await trigger(page, 1).click();
    await expectOpen(page, 1, false);
    expect(await said("value")).toEqual([["one"]]);
  });

  test("onValueChange prevents opening and closing while multiple", async ({ page, visit, said }) => {
    await visit("accordion/RootRefusesMultiple");
    await trigger(page, 1).click();
    await expectOpen(page, 1, false);
    await trigger(page, 2).click();
    await expectOpen(page, 2, true);
    expect(await said("value")).toEqual([["two", "one"], []]);
  });
});

test.describe("animation", () => {
  const heights = (page: Page, number: number, clicked: number) =>
    page.evaluate(
      async ([watched, pressed]) => {
        const summaries = [...document.querySelectorAll("summary")];
        const at = () => summaries[watched! - 1]!.parentElement!.getBoundingClientRect().height;
        const seen = [at()];
        summaries[pressed! - 1]!.click();
        const end = performance.now() + 400;
        while (performance.now() < end) {
          await new Promise(requestAnimationFrame);
          seen.push(at());
        }
        return seen;
      },
      [number, clicked],
    );

  test("the panel opens and closes step by step, and the closing one stays until it is done", async ({ page, visit }) => {
    await visit("accordion/Single");
    const opening = await heights(page, 1, 1);
    const [closed, open] = [opening[0]!, opening.at(-1)!];
    expect(open - closed).toBeGreaterThan(79);
    expect(opening.some((height) => height > closed + 5 && height < open - 5)).toBe(true);
    const closing = await heights(page, 1, 2);
    expect(closing.at(-1)).toBeCloseTo(closed, 0);
    expect(closing.some((height) => height > closed + 5 && height < open - 5)).toBe(true);
  });

  test("an item that is open from the start does not animate", async ({ page }) => {
    await page.goto("/accordion/Open/");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await settled(page);
  });
});

test("forwards props, class and style to every part", async ({ page, visit }) => {
  await visit("accordion/Forwarded");
  await page.getByTestId("trigger").click();
  for (const id of ["root", "item", "trigger", "panel"]) {
    await expect(page.getByTestId(id)).toHaveAttribute("lang", "fr");
    await expect(page.getByTestId(id)).toHaveCSS("color", "rgb(0, 128, 0)");
  }
  for (const id of ["root", "item", "trigger"]) await expect(page.getByTestId(id)).toHaveClass(/\bauthor\b/);
  await expect(page.getByTestId("panel").locator("> div")).toHaveClass(/\bauthor\b/);
});

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("it opens and closes, one at a time", async ({ page }) => {
    await page.goto("/accordion/Single/");
    await trigger(page, 1).click();
    await expectOpen(page, 1, true);
    await trigger(page, 2).click();
    await expectOpen(page, 2, true);
    await expectOpen(page, 1, false);
  });
});

test.describe("a value of the page", () => {
  const press = (page: Page, name: string): Promise<void> => page.getByRole("button", { name, exact: true }).click();

  test("decides what is open, and nothing is reported", async ({ page, visit, said }) => {
    await visit("accordion/Follows");
    await expectOpen(page, 1, false);
    await press(page, "One");
    await expectOpen(page, 1, true);
    await press(page, "Two");
    await expectOpen(page, 1, false);
    await expectOpen(page, 2, true);
    await press(page, "None");
    await expectOpen(page, 2, false);
    await settled(page);
    expect(await said("open")).toEqual([]);
    expect(await said("value")).toEqual([]);
  });

  test("opens what it names from the start, more than one with `multiple`", async ({ page, visit }) => {
    await visit("accordion/FollowsMultiple");
    await expectOpen(page, 1, false);
    await expectOpen(page, 2, true);
    await press(page, "Both");
    await expectOpen(page, 1, true);
    await expectOpen(page, 2, true);
    await press(page, "None");
    await expectOpen(page, 1, false);
    await expectOpen(page, 2, false);
  });

  test("stays when the page does not take the change", async ({ page, visit, said }) => {
    await visit("accordion/Follows");
    await trigger(page, 1).click();
    expect(await said("value")).toEqual([["one"]]);
    expect(await said("open")).toEqual([true]);
    await settled(page);
    await expectOpen(page, 1, false);
  });

  test("follows what the page takes", async ({ page, visit, said }) => {
    await visit("accordion/Takes");
    await expectOpen(page, 1, true);
    await trigger(page, 2).click();
    await expect(page.getByRole("status")).toHaveText("two");
    await settled(page);
    await expectOpen(page, 1, false);
    await expectOpen(page, 2, true);
    await trigger(page, 2).click();
    await settled(page);
    await expectOpen(page, 2, false);
    expect(await said("value")).toEqual([["two"], []]);
  });

  test("an item that the browser opens closes again when the page does not take it", async ({ page, visit, said }) => {
    await visit("accordion/Follows");
    await item(page, 1).evaluate((element: HTMLDetailsElement) => (element.open = true));
    await expect.poll(() => said("value")).toEqual([["one"]]);
    await expectOpen(page, 1, false);
  });

  test("onOpenChange prevents opening, and onValueChange is not called", async ({ page, visit, said }) => {
    await visit("accordion/HeldItem");
    await trigger(page, 1).click();
    await settled(page);
    await expectOpen(page, 1, false);
    expect(await said("value")).toEqual([]);
  });

  test("onValueChange prevents opening", async ({ page, visit, said }) => {
    await visit("accordion/HeldRoot");
    await trigger(page, 1).click();
    await settled(page);
    await expectOpen(page, 1, false);
    expect(await said("value")).toEqual([["one"]]);
  });
});

test.describe("a trigger that is another element", () => {
  const rendered = (page: Page) => page.getByRole("button", { name: "Trigger 1" });
  const expectShown = async (page: Page, open: boolean) => {
    await expect(rendered(page)).toHaveAttribute("aria-expanded", `${open}`);
    await (open ? expect(rendered(page)) : expect(rendered(page)).not).toHaveAttribute("data-panel-open");
    await expectOpen(page, 1, open);
  };

  for (const file of ["RendersSpan", "RendersButton"]) {
    for (const key of ["Enter", "Space"]) {
      test(`${file}: key: ${key} toggles the Accordion open state`, async ({ page, visit, browserName, said }) => {
        await visit(`accordion/${file}`);
        await expectShown(page, false);
        await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
        await expect(rendered(page)).toBeFocused();
        await page.keyboard.press(key);
        await expectShown(page, true);
        await page.keyboard.press(key);
        await expectShown(page, false);
        expect(await said("open")).toEqual([true, false]);
        expect(await said("value")).toEqual([["one"], []]);
      });
    }

    test(`${file}: opens and closes on Space keyup`, async ({ page, visit, said }) => {
      await visit(`accordion/${file}`);
      await rendered(page).focus();
      for (const [index, open] of [true, false].entries()) {
        await page.keyboard.down("Space");
        await expectShown(page, !open);
        expect(await said("open")).toHaveLength(index);
        await page.keyboard.up("Space");
        await expectShown(page, open);
        expect(await said("open")).toHaveLength(index + 1);
      }
      expect(await said("open")).toEqual([true, false]);
    });

    test(`${file}: a click toggles once, and another item closes it`, async ({ page, visit, said }) => {
      await visit(`accordion/${file}`);
      await rendered(page).click();
      await expectShown(page, true);
      expect(await said("open")).toEqual([true]);
      await trigger(page, 2).click();
      await expectShown(page, false);
      expect(await said("value")).toEqual([["one"], ["two"]]);
    });

    test(`${file}: is the only stop of the Tab key in its item`, async ({ page, visit, browserName }) => {
      await visit(`accordion/${file}`);
      const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
      await rendered(page).focus();
      await page.keyboard.press(tab);
      await expect(trigger(page, 2)).toBeFocused();
      await page.keyboard.press(`Shift+${tab}`);
      await expect(rendered(page)).toBeFocused();
    });
  }

  test("keeps a non-native trigger tabbable", async ({ page, visit }) => {
    await visit("accordion/RendersSpan");
    await expect(rendered(page)).toHaveAttribute("tabindex", "0");
    await expect(page.getByRole("heading", { name: "Trigger 1", level: 3 }).getByRole("button")).toHaveText("Trigger 1");
  });

  test("stays closed when disabled", async ({ page, visit, said }) => {
    await visit("accordion/RendersDisabled");
    await expect(rendered(page)).toHaveAttribute("aria-disabled", "true");
    await rendered(page).focus();
    await page.keyboard.press("Enter");
    await rendered(page).dispatchEvent("click");
    await expectShown(page, false);
    expect(await said("open")).toEqual([]);
  });

  test("works in an item that is another element, which says when it is open", async ({ page, visit, said }) => {
    await visit("accordion/RendersItem");
    const section = page.getByTestId("section");
    expect(await section.evaluate((element) => element.localName)).toBe("section");
    await expect(section).not.toHaveAttribute("data-open");
    await rendered(page).click();
    await expectShown(page, true);
    await expect(section).toHaveAttribute("data-open");
    await expect(section).toHaveCSS("text-decoration-line", "underline");
    await rendered(page).click();
    await expectShown(page, false);
    await expect(section).not.toHaveAttribute("data-open");
    expect(await said("open")).toEqual([true, false]);
  });

  test("follows a value of the page", async ({ page, visit }) => {
    await visit("accordion/RendersFollowing");
    for (const open of [true, false, true]) {
      await page.getByRole("button", { name: "Change" }).click();
      await expectShown(page, open);
      await (open ? expect(page.getByTestId("section")) : expect(page.getByTestId("section")).not).toHaveAttribute("data-open");
    }
    await rendered(page).click();
    await settled(page);
    await expectShown(page, true);
  });
});

test.describe("keyframes that the page writes on the panel", () => {
  const animated = (page: Page) => page.getByTestId("panel");
  const running = (page: Page) => animated(page).evaluate((element) => element.getAnimations().filter(({ playState }) => playState !== "finished").length);
  const frames = (page: Page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

  test("suppresses the initial keyframe animation from inline styles when rendered open", async ({ page, visit }) => {
    await visit("accordion/KeyframesOpen");
    expect(await running(page)).toBe(0);
    await expect(animated(page)).toHaveCSS("animation-name", "none");
  });

  test("still animates on reopen after being initially open", async ({ page, visit }) => {
    await visit("accordion/KeyframesOpen");
    await trigger(page, 1).click();
    await expect(panel(page, 1)).toBeHidden();
    await trigger(page, 1).click();
    await expect.poll(() => running(page)).toBe(1);
  });

  test("does not replay open keyframe animations from inline styles when revealing a panel opened by the user", async ({ page, visit }) => {
    await visit("accordion/KeyframesClosed");
    await trigger(page, 1).click();
    await expect.poll(() => running(page)).toBe(1);
    await expect.poll(() => running(page)).toBe(0);
    await frames(page);
    const around = page.getByTestId("around");
    await around.evaluate((element: HTMLElement) => (element.hidden = true));
    await frames(page);
    await around.evaluate((element: HTMLElement) => (element.hidden = false));
    await frames(page);
    await expectOpen(page, 1, true);
    expect(await running(page)).toBe(0);
  });
});
