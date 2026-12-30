import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const pressed = (page: Page) => page.getByRole("button").evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-pressed") === "true"));
const buttons = (page: Page) => page.getByRole("button").all();

test.describe("ToggleGroup", () => {
  test("spacing sets the gap", async ({ page, visit }) => {
    await visit("toggle-group/Spaced");
    await expect(page.getByTestId("root")).toHaveCSS("gap", "16px");
  });

  test("Base UI component API > forwards attributes, `style` and `class`", async ({ page, visit }) => {
    await visit("toggle-group/Forwards");
    for (const id of ["root", "item"]) {
      const part = page.getByTestId(id);
      await expect(part).toHaveAttribute("lang", "fr");
      await expect(part).toHaveAttribute("data-foobar", "given");
      await expect(part).toHaveAttribute("style", /color:\s*green/);
      await expect(part).toHaveClass(/(^| )test-class( |$)/);
    }
  });

  test("renders a `group`", async ({ page, visit }) => {
    await visit("toggle-group/Labelled");
    await expect(page.getByRole("group", { name: "My Toggle Group" })).toHaveCount(1);
  });

  test("uncontrolled > pressed state", async ({ page, visit }) => {
    await visit("toggle-group/Plain");
    const [first, second] = await buttons(page);
    expect(await pressed(page)).toEqual([false, false]);
    await first!.click();
    expect(await pressed(page)).toEqual([true, false]);
    await second!.click();
    expect(await pressed(page)).toEqual([false, true]);
  });

  test("uncontrolled > prop: defaultValue", async ({ page, visit }) => {
    await visit("toggle-group/Two");
    expect(await pressed(page)).toEqual([false, true]);
    await (await buttons(page))[0]!.click();
    expect(await pressed(page)).toEqual([true, false]);
  });

  test("uncontrolled > when Toggles omit value", async ({ page, visit }) => {
    await visit("toggle-group/Unvalued");
    const [first, second] = await buttons(page);
    expect(await pressed(page)).toEqual([false, false]);
    await first!.click();
    expect(await pressed(page)).toEqual([true, false]);
    await second!.click();
    expect(await pressed(page)).toEqual([false, true]);
  });

  test("controlled > pressed state", async ({ page, visit }) => {
    await visit("toggle-group/Controlled");
    expect(await pressed(page)).toEqual([false, true]);
    await page.getByLabel("Value").fill("one");
    expect(await pressed(page)).toEqual([true, false]);
    await page.getByLabel("Value").fill("two");
    expect(await pressed(page)).toEqual([false, true]);
    await (await buttons(page))[0]!.click();
    expect(await pressed(page)).toEqual([false, true]);
  });

  test("prop: disabled > can disable the whole group", async ({ page, visit }) => {
    await visit("toggle-group/Disabled");
    for (const button of await buttons(page)) await expect(button).toBeDisabled();
  });

  test("prop: disabled > can disable individual items", async ({ page, visit }) => {
    await visit("toggle-group/DisabledItem");
    const [first, second, third] = await buttons(page);
    await expect(first!).toBeEnabled();
    await expect(first!).not.toHaveAttribute("data-disabled");
    await expect(second!).toBeDisabled();
    await expect(second!).toHaveAttribute("data-disabled");
    await first!.focus();
    await page.keyboard.press("ArrowRight");
    await expect(third!).toBeFocused();
  });

  test("prop: orientation > vertical", async ({ page, visit }) => {
    await visit("toggle-group/Vertical");
    await expect(page.getByRole("group")).toHaveAttribute("data-orientation", "vertical");
  });

  test('prop: orientation > does not render aria-orientation on role="group"', async ({ page, visit }) => {
    await visit("toggle-group/Plain");
    await expect(page.getByRole("group")).toHaveAttribute("data-orientation", "horizontal");
    await expect(page.getByRole("group")).not.toHaveAttribute("aria-orientation");
  });

  test("prop: multiple > multiple items can be pressed when true", async ({ page, visit }) => {
    await visit("toggle-group/Multiple");
    expect(await pressed(page)).toEqual([true, false]);
    await (await buttons(page))[1]!.click();
    expect(await pressed(page)).toEqual([true, true]);
  });

  test("prop: multiple > only one item can be pressed when false", async ({ page, visit }) => {
    await visit("toggle-group/One");
    expect(await pressed(page)).toEqual([true, false]);
    await (await buttons(page))[1]!.click();
    expect(await pressed(page)).toEqual([false, true]);
  });

  test("prop: multiple > when Toggles omit value", async ({ page, visit }) => {
    await visit("toggle-group/UnvaluedMultiple");
    const [first, second] = await buttons(page);
    expect(await pressed(page)).toEqual([false, false]);
    await first!.click();
    expect(await pressed(page)).toEqual([true, false]);
    await second!.click();
    expect(await pressed(page)).toEqual([true, true]);
    await first!.click();
    expect(await pressed(page)).toEqual([false, true]);
  });

  for (const [direction, orientation, next, previous, otherNext, otherPrevious] of [
    ["ltr", "horizontal", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"],
    ["ltr", "vertical", "ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"],
    ["rtl", "horizontal", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"],
    ["rtl", "vertical", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"],
  ] as const)
    test(`keyboard interactions > ${direction} > orientation: ${orientation}`, async ({ page, visit }) => {
      await visit(`toggle-group/Keys_${direction}_${orientation}`);
      const all = await buttons(page);
      const press = async (key: string, at: number) => {
        await page.keyboard.press(key);
        await expect(all[at]!).toBeFocused();
        await expect(all[at]!).toHaveAttribute("tabindex", "0");
        await expect(page.locator("[tabindex='0']")).toHaveCount(1);
      };
      await press("Tab", 0);
      await press(next, 1);
      await press(next, 2);
      await press(next, 0);
      await press(previous, 2);
      await press(previous, 1);
      await press(otherNext, 1);
      await press(otherPrevious, 1);
    });

  test("keyboard interactions > Home key moves focus to the first item", async ({ page, visit }) => {
    await visit("toggle-group/Keys_ltr_horizontal");
    const [first, second, third] = await buttons(page);
    await page.keyboard.press("Tab");
    await expect(first!).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(third!).toBeFocused();
    await page.keyboard.press("Home");
    await expect(first!).toHaveAttribute("tabindex", "0");
    await expect(first!).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(second!).toBeFocused();
    await page.keyboard.press("Home");
    await expect(first!).toHaveAttribute("tabindex", "0");
    await expect(first!).toBeFocused();
  });

  test("keyboard interactions > End key moves focus to the last item", async ({ page, visit }) => {
    await visit("toggle-group/Keys_ltr_horizontal");
    const [first, second, third] = await buttons(page);
    await page.keyboard.press("Tab");
    await expect(first!).toBeFocused();
    await page.keyboard.press("End");
    await expect(third!).toHaveAttribute("tabindex", "0");
    await expect(third!).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(second!).toBeFocused();
    await page.keyboard.press("End");
    await expect(third!).toHaveAttribute("tabindex", "0");
    await expect(third!).toBeFocused();
  });

  test("prop: loopFocus > stops at the ends when false", async ({ page, visit }) => {
    await visit("toggle-group/NoLoop");
    const [first, second] = await buttons(page);
    await first!.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(first!).toBeFocused();
    await second!.focus();
    await page.keyboard.press("ArrowRight");
    await expect(second!).toBeFocused();
  });

  for (const key of ["Enter", "Space"]) {
    test(`keyboard interactions > key: ${key} toggles the pressed state`, async ({ page, visit }) => {
      await visit("toggle-group/Plain");
      await (await buttons(page))[0]!.focus();
      expect(await pressed(page)).toEqual([false, false]);
      await page.keyboard.press(key);
      expect(await pressed(page)).toEqual([true, false]);
      await page.keyboard.press(key);
      expect(await pressed(page)).toEqual([false, false]);
    });

    test(`prop: onValueChange > fires when the ${key} is pressed`, async ({ page, visit, calls }) => {
      await visit("toggle-group/Changes");
      const [first, second] = await buttons(page);
      expect(await calls("change")).toEqual([]);
      await first!.focus();
      await page.keyboard.press(key);
      expect(await calls("change")).toEqual([[["one"]]]);
      await second!.focus();
      await page.keyboard.press(key);
      expect(await calls("change")).toEqual([[["one"]], [["two"]]]);
    });
  }

  test("prop: onValueChange > fires when an Item is clicked", async ({ page, visit, calls }) => {
    await visit("toggle-group/Changes");
    const [first, second] = await buttons(page);
    expect(await calls("change")).toEqual([]);
    await first!.click();
    expect(await calls("change")).toEqual([[["one"]]]);
    await second!.click();
    expect(await calls("change")).toEqual([[["one"]], [["two"]]]);
  });

  test("prop: onValueChange > does not change the value when the event is canceled", async ({ page, visit, calls }) => {
    await visit("toggle-group/Cancels");
    await (await buttons(page))[0]!.click();
    expect(await calls("change")).toHaveLength(1);
    expect(await pressed(page)).toEqual([false, false]);
  });
});

test.describe("Space on an item", () => {
  for (const type of ["button", "submit", "reset"]) {
    test(`presses a ${type} once`, async ({ page, visit, calls }) => {
      await visit("toggle-group/Presses");
      const item = page.getByRole("button", { name: type });
      await item.focus();
      await page.keyboard.press("Space");
      await expect(item).toHaveAttribute("aria-pressed", "true");
      expect(await calls("click")).toEqual([[type]]);
      expect(await calls("submit")).toHaveLength(type === "submit" ? 1 : 0);
      expect(await calls("reset")).toHaveLength(type === "reset" ? 1 : 0);
    });
  }
});
