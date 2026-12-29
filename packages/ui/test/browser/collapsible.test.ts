import { type Page } from "@playwright/test";
import { expect, settled, test as base } from "./support.ts";

const test = base.extend<{ said: (name: string) => Promise<unknown[]> }>({
  said: async ({ calls }, use) => {
    await use(async (name) => (await calls(name)).map(([value]) => value));
  },
});

const button = (page: Page) => page.getByRole("button", { name: "Trigger" });
const panel = (page: Page) => page.getByTestId("panel");
const animations = (page: Page) => panel(page).evaluate((element) => element.getAnimations().filter(({ playState }) => playState !== "finished").length);
const style = (page: Page, name: string) => panel(page).evaluate((element, property) => getComputedStyle(element).getPropertyValue(property), name);
const height = "--collapsible-panel-height";
const find = (page: Page) => panel(page).evaluate((element) => void element.dispatchEvent(new Event("beforematch", { bubbles: true })));
const frames = (page: Page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

const expectOpen = async (page: Page) => {
  await expect(button(page)).toHaveAttribute("aria-expanded", "true");
  await expect(button(page)).toHaveAttribute("data-panel-open", "");
  await expect(button(page)).toHaveAttribute("aria-controls", (await panel(page).getAttribute("id"))!);
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toHaveAttribute("data-open", "");
  await expect(panel(page)).not.toHaveAttribute("data-closed");
};
const expectClosed = async (page: Page) => {
  await expect(button(page)).toHaveAttribute("aria-expanded", "false");
  await expect(button(page)).not.toHaveAttribute("data-panel-open");
  await expect(button(page)).not.toHaveAttribute("aria-controls");
  await expect(panel(page)).toBeHidden();
  await expect(panel(page)).toHaveAttribute("data-closed", "");
  await expect(panel(page)).not.toHaveAttribute("data-open");
};
const hideAndShow = async (page: Page) => {
  const around = page.getByTestId("around");
  await around.evaluate((element: HTMLElement) => (element.hidden = true));
  await frames(page);
  await around.evaluate((element: HTMLElement) => (element.hidden = false));
  await frames(page);
};

test.describe("ARIA attributes", () => {
  test("sets ARIA attributes", async ({ page, visit }) => {
    await visit("collapsible/Open");
    await expectOpen(page);
  });

  test("references manual panel id in trigger aria-controls", async ({ page, visit }) => {
    await visit("collapsible/PanelId");
    await expect(panel(page)).toHaveAttribute("id", "custom-panel-id");
    await expect(button(page)).toHaveAttribute("aria-controls", "custom-panel-id");
  });
});

test.describe("open state", () => {
  test("uncontrolled mode", async ({ page, visit }) => {
    await visit("collapsible/Closed");
    await expectClosed(page);
    await button(page).click();
    await expectOpen(page);
    await button(page).click();
    await expectClosed(page);
  });

  test("controlled trigger presses request open and close state changes", async ({ page, visit }) => {
    await visit("collapsible/Controlled");
    await expectClosed(page);
    await button(page).click();
    await expectOpen(page);
    await button(page).click();
    await expectClosed(page);
  });

  test("does not change controlled open state without an external update", async ({ page, visit, said }) => {
    await visit("collapsible/ControlledStill");
    await button(page).click();
    expect(await said("open")).toEqual([true]);
    await expectClosed(page);
  });

  test("controlled mode: the page opens and closes it", async ({ page, visit }) => {
    await visit("collapsible/Controlled");
    const outside = page.getByRole("button", { name: "Outside" });
    await outside.click();
    await expectOpen(page);
    await outside.click();
    await expectClosed(page);
    await expect(panel(page)).toHaveAttribute("hidden", "");
    await expect(panel(page)).not.toHaveAttribute("data-ending-style");
  });

  test("one in another opens alone", async ({ page, visit }) => {
    await visit("collapsible/Nested");
    await button(page).click();
    await expectOpen(page);
    await expect(page.getByTestId("outer")).toBeVisible();
    await page.getByRole("button", { name: "Outer" }).click();
    await expect(page.getByTestId("outer")).toBeHidden();
    await expect(button(page)).toBeHidden();
    await expect(panel(page)).toHaveAttribute("data-open", "");
  });
});

test.describe("disabled", () => {
  for (const [name, act] of [
    ["when clicked", (page: Page) => button(page).click({ force: true })],
    ["on Enter", (page: Page) => page.keyboard.press("Enter")],
    ["on Space", (page: Page) => page.keyboard.press("Space")],
  ] as const) {
    test(`does not toggle or call onOpenChange ${name}`, async ({ page, visit, said }) => {
      await visit("collapsible/Disabled");
      await expect(button(page)).toHaveAttribute("data-disabled", "");
      await button(page).focus();
      await expect(button(page)).toBeFocused();
      await act(page);
      expect(await said("open")).toEqual([]);
      await expectClosed(page);
    });
  }
});

test.describe("change handler", () => {
  test("calls onOpenChange with the value and the event", async ({ page, visit, said }) => {
    await visit("collapsible/Changes");
    await button(page).click();
    expect(await said("open")).toEqual([{ open: true, type: "click" }]);
  });

  test("a prevented event prevents opening while uncontrolled", async ({ page, visit, said }) => {
    await visit("collapsible/RefusesOpen");
    await button(page).click();
    expect(await said("open")).toEqual([true]);
    await expectClosed(page);
  });

  test("a prevented event prevents closing while uncontrolled", async ({ page, visit, said }) => {
    await visit("collapsible/RefusesClose");
    await button(page).click();
    expect(await said("open")).toEqual([false]);
    await expectOpen(page);
  });
});

for (const key of ["Enter", "Space"]) {
  test(`key: ${key} should toggle the Collapsible`, async ({ page, visit, browserName }) => {
    await visit("collapsible/Closed");
    await expectClosed(page);
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(button(page)).toBeFocused();
    await page.keyboard.press(key);
    await expectOpen(page);
    await page.keyboard.press(key);
    await expectClosed(page);
  });
}

test.describe("CSS transitions", () => {
  test("applies data-starting-style while opening", async ({ page, visit }) => {
    await visit("collapsible/Transition");
    const attributes = await button(page).evaluate(async (element: HTMLElement) => {
      element.click();
      await Promise.resolve();
      const content = document.querySelector("[data-testid=panel]")!;
      return [content.hasAttribute("data-starting-style"), content.hasAttribute("data-open")];
    });
    expect(attributes).toEqual([true, true]);
    await expect.poll(() => animations(page)).toBe(1);
    await expect.poll(() => style(page, height)).toBe("auto");
  });

  test("restores a measured height before applying closing transition styles", async ({ page, visit }) => {
    await visit("collapsible/TransitionOpen");
    const closing = await button(page).evaluate((element: HTMLElement, name) => {
      element.click();
      const content = document.querySelector<HTMLElement>("[data-testid=panel]")!;
      return { ends: content.getAttribute("data-ending-style"), height: content.style.getPropertyValue(name), running: content.getAnimations().length };
    }, height);
    expect(closing).toEqual({ ends: "", height: expect.stringMatching(/px$/), running: 1 });
    await expect(panel(page)).toBeHidden();
  });

  test("closes in the middle of opening, and opens in the middle of closing", async ({ page, visit }) => {
    await visit("collapsible/Transition");
    await button(page).click();
    await button(page).click();
    await button(page).click();
    await expect.poll(() => style(page, height)).toBe("auto");
    await expectOpen(page);
    await button(page).click();
    await expectClosed(page);
  });
});

test.describe("CSS animations", () => {
  for (const file of ["AnimationOpen", "AnimationOpening", "AnimationInline"]) {
    test(`${file}: does not run the mount animation when initially open`, async ({ page, visit }) => {
      await visit(`collapsible/${file}`);
      await expect(panel(page)).toHaveAttribute("data-open", "");
      expect(await animations(page)).toBe(0);
      expect(await style(page, "animation-name")).toBe("none");
    });
  }

  test("still animates on close and reopen after being initially open", async ({ page, visit }) => {
    await visit("collapsible/AnimationOpen");
    await button(page).click();
    await expect(panel(page)).toHaveAttribute("data-closed", "");
    expect(await animations(page)).toBe(1);
    await button(page).click();
    await expect(panel(page)).toHaveAttribute("data-open", "");
    expect(await animations(page)).toBe(1);
  });

  test("still animates on reopen after being initially open when only open keyframes are defined", async ({ page, visit }) => {
    await visit("collapsible/AnimationOpening");
    await button(page).click();
    await expectClosed(page);
    await button(page).click();
    await expect(panel(page)).toHaveAttribute("data-open", "");
    expect(await animations(page)).toBe(1);
  });
});

test.describe("hidden and shown again with what is around it", () => {
  for (const [file, opens] of [
    ["TransitionOpen", false],
    ["Transition", true],
    ["AnimationOpen", false],
    ["Animation", true],
    ["AnimationInline", false],
  ] as const) {
    test(`${file} does not replay`, async ({ page, visit }) => {
      await visit(`collapsible/${file}`);
      if (opens) {
        await button(page).click();
        await settled(page);
        await expect.poll(() => style(page, height)).toBe("auto");
      }
      await panel(page).evaluate((element) => {
        Object.assign(window, { runs: 0 });
        for (const name of ["transitionrun", "animationstart"]) element.addEventListener(name, () => Object.assign(window, { runs: 1 }));
      });
      await hideAndShow(page);
      await expect(panel(page)).toHaveAttribute("data-open", "");
      expect(await animations(page)).toBe(0);
      expect(await page.evaluate(() => (window as unknown as { runs: number }).runs)).toBe(0);
    });
  }
});

test.describe("found in the page", () => {
  test.fixme("the page says until-found", async ({ page, visit }) => {
    await visit("collapsible/Changes");
    await expect(panel(page)).toHaveAttribute("hidden", "until-found");
  });

  test("a panel that is found opens", async ({ page, visit, said }) => {
    await visit("collapsible/Changes");
    await find(page);
    expect(await said("open")).toEqual([{ open: true, type: "beforematch" }]);
    await expect(panel(page)).toHaveAttribute("data-open", "");
  });

  test("does not open or suppress the next trigger open when beforematch is canceled", async ({ page, visit, said }) => {
    await visit("collapsible/RefusesFound");
    await find(page);
    expect(await said("open")).toEqual([true]);
    await expect(button(page)).toHaveAttribute("aria-expanded", "false");
    await expect(panel(page)).toHaveAttribute("data-closed", "");
    await panel(page).evaluate((element) => element.removeAttribute("hidden"));
    await find(page);
    await expect(panel(page)).toHaveAttribute("hidden", "until-found");
    await button(page).click();
    expect(await said("open")).toEqual([true, true, true]);
    await expect(panel(page)).toHaveAttribute("data-open", "");
    expect(await style(page, "transition-duration")).toBe("0.9s");
  });

  test("keeps the animation off until the panel closes", async ({ page, visit }) => {
    await visit("collapsible/AnimationFound");
    await find(page);
    await expect(panel(page)).toHaveAttribute("data-open", "");
    await frames(page);
    expect(await animations(page)).toBe(0);
    expect(await style(page, "animation-name")).toBe("none");
    await button(page).click();
    await expect(panel(page)).toHaveAttribute("data-closed", "");
    expect(await animations(page)).toBe(1);
    expect(await style(page, "animation-duration")).toBe("0.923s");
  });

  test("restores the transition before the first close, and animates a later open", async ({ page, visit }) => {
    await visit("collapsible/TransitionFound");
    await find(page);
    await expect(panel(page)).toHaveAttribute("data-open", "");
    await frames(page);
    expect(await animations(page)).toBe(0);
    await button(page).click();
    await expect(panel(page)).toHaveAttribute("data-ending-style", "");
    expect(await animations(page)).toBe(1);
    await expect(panel(page)).toHaveAttribute("hidden", "until-found");
    await button(page).click();
    await expect.poll(() => animations(page)).toBe(1);
  });

  test("hiding what is around it right after it was found leaves it open", async ({ page, visit }) => {
    await visit("collapsible/TransitionFound");
    await find(page);
    await hideAndShow(page);
    await expect(panel(page)).toHaveAttribute("data-open", "");
    await button(page).click();
    expect(await style(page, "transition-duration")).toBe("0.9s");
  });

  test("does not keep a hidden transition running after the panel closes", async ({ page, visit }) => {
    await visit("collapsible/FadeFound");
    await button(page).click();
    await expect(panel(page)).toHaveAttribute("data-open", "");
    await button(page).click();
    await expect(panel(page)).toHaveAttribute("hidden", "until-found");
    await frames(page);
    expect(await animations(page)).toBe(0);
    expect(await style(page, "opacity")).toBe("0");
  });
});

test.describe("API", () => {
  test("forwards props, class and style to every part", async ({ page, visit }) => {
    await visit("collapsible/Forwarded");
    for (const id of ["root", "trigger", "panel"]) {
      await expect(page.getByTestId(id)).toHaveAttribute("lang", "fr");
      await expect(page.getByTestId(id)).toHaveCSS("color", "rgb(0, 128, 0)");
      await expect(page.getByTestId(id)).toHaveClass(/\bauthor\b/);
    }
    await expect(page.getByTestId("trigger")).toHaveAttribute("id", "custom-trigger-id");
  });

  test("render puts a button of ours in place of the trigger", async ({ page, visit }) => {
    await visit("collapsible/Render");
    await expect(button(page)).toHaveClass(/\bauthor\b/);
    await button(page).click();
    await expect(button(page)).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("This is panel content")).toBeVisible();
  });
});

test("the trigger takes the look and the content of the part it stands in", async ({ page, visit }) => {
  await visit("collapsible/InsideAnother");
  await expect(button(page)).toHaveClass(/cn-sidebar-menu-button/);
  await expectClosed(page);
  await button(page).click();
  await expectOpen(page);
});
