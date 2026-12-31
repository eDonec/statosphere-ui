import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support";

const input = (page: Page): Locator => page.locator("[data-slot=command-input]");
const items = (page: Page): Locator => page.locator("[data-slot=command-item]:visible");
const item = (page: Page, value: string): Locator => page.locator(`[data-slot=command-item][data-value="${value}"]`);
const group = (page: Page, value: string): Locator => page.locator(`[data-slot=command-group][data-value="${value}"]`);
const selected = (page: Page): Locator => page.locator("[data-slot=command-item][aria-selected=true]");
const isSelected = async (page: Page, value: string): Promise<void> => {
  await expect(selected(page)).toHaveCount(1);
  await expect(selected(page)).toHaveAttribute("data-value", value);
};
const press = (page: Page, name: string): Promise<void> => page.getByRole("button", { name, exact: true }).click();
const byPlace = (page: Page, of = "command-item"): Promise<string[]> =>
  page.locator(`[data-slot=${of}]:visible`).evaluateAll((all) =>
    all
      .map((element) => ({ value: (element as HTMLElement).dataset.value!, top: element.getBoundingClientRect().top }))
      .sort((a, b) => a.top - b.top)
      .map(({ value }) => value),
  );

test.describe("Command", () => {
  test.describe("basic behavior", () => {
    test.beforeEach(({ visit }) => visit("command/Basic"));

    test("says what it is", async ({ page }) => {
      const list = page.getByRole("listbox", { name: "Suggestions" });
      await expect(list).toHaveCount(1);
      await expect(input(page)).toHaveRole("combobox");
      await expect(input(page)).toHaveAttribute("aria-controls", (await list.getAttribute("id"))!);
      await expect(input(page)).toHaveAttribute("aria-activedescendant", (await selected(page).getAttribute("id"))!);
      await expect(page.getByRole("option")).toHaveCount(2);
    });

    test("input props are forwarded", async ({ page }) => {
      await expect(page.locator('input[placeholder="Search…"]')).toHaveCount(1);
    });

    test("item value is derived from textContent", async ({ page }) => {
      await expect(item(page, "Item")).toHaveText("Item");
    });

    test("item value prop is preferred over textContent", async ({ page }) => {
      await expect(item(page, "xxx")).toHaveText("Value");
    });

    test("item onSelect is called on click", async ({ page, calls }) => {
      await item(page, "Item").click();
      expect(await calls("select")).toEqual([["Item"]]);
    });

    test("first item is selected by default", async ({ page }) => {
      await expect(selected(page)).toHaveText("Item");
    });

    test("first item is selected when search changes", async ({ page }) => {
      await input(page).pressSequentially("x");
      await expect(selected(page)).toHaveText("Value");
    });

    test("items filter when searching", async ({ page }) => {
      await input(page).pressSequentially("x");
      await expect(item(page, "Item")).toBeHidden();
      await expect(item(page, "xxx")).toBeVisible();
      await expect(items(page)).toHaveCount(1);
    });

    test("items filter when searching by keywords", async ({ page }) => {
      await input(page).pressSequentially("key");
      await expect(item(page, "xxx")).toBeHidden();
      await expect(item(page, "Item")).toBeVisible();
    });

    test("empty component renders when there are no results", async ({ page }) => {
      const empty = page.locator("[data-slot=command-empty]");
      await expect(empty).toBeHidden();
      await input(page).pressSequentially("z");
      await expect(items(page)).toHaveCount(0);
      await expect(empty).toBeVisible();
      await expect(empty).toHaveText("No results.");
      await expect(input(page)).not.toHaveAttribute("aria-activedescendant");
      await input(page).fill("");
      await expect(items(page)).toHaveCount(2);
      await expect(empty).toBeHidden();
      await expect(selected(page)).toHaveText("Item");
    });

    test("className is applied to each part", async ({ page }) => {
      for (const name of [".root", ".input", ".list"]) await expect(page.locator(name)).toHaveCount(1);
      await expect(page.locator(".item:visible")).toHaveCount(2);
      await expect(page.locator(".empty:visible")).toHaveCount(0);
      await input(page).pressSequentially("zzzz");
      await expect(page.locator(".item:visible")).toHaveCount(0);
      await expect(page.locator(".empty:visible")).toHaveCount(1);
    });
  });

  test.describe("group", () => {
    test.beforeEach(({ visit }) => visit("command/Groups"));

    test("groups are shown/hidden based on item matches", async ({ page }) => {
      await input(page).pressSequentially("z");
      await expect(group(page, "Animals")).toBeHidden();
      await expect(group(page, "Letters")).toBeVisible();
    });

    test("its heading is a part with a slot, and has a look", async ({ page }) => {
      const heading = page.locator("[data-slot=command-group-heading]").first();
      await expect(heading).toHaveCSS("font-size", "12px");
      expect(await page.evaluate(() => [...document.querySelectorAll("*")].flatMap((element) => element.getAttributeNames()).filter((name) => name.startsWith("cmdk")))).toEqual([]);
    });

    test("is named by its heading", async ({ page }) => {
      await expect(page.getByRole("group", { name: "Animals" }).getByRole("option")).toHaveCount(2);
    });

    test("group can be progressively rendered", async ({ page }) => {
      await expect(group(page, "Numbers")).toBeHidden();
      await input(page).pressSequentially("t");
      await expect(group(page, "Animals")).toBeHidden();
      await expect(group(page, "Letters")).toBeHidden();
      await expect(group(page, "Numbers")).toBeVisible();
      await expect(selected(page)).toHaveText(/^T/);
    });

    test("mounted group still rendered with filter using forceMount", async ({ page }) => {
      await press(page, "Force");
      await input(page).pressSequentially("Giraffe");
      await expect(group(page, "Letters")).toBeVisible();
      await expect(items(page)).toHaveCount(4);
    });
  });

  test.describe("item", () => {
    test.beforeEach(({ visit }) => visit("command/Items"));

    test("mounted item matches search", async ({ page }) => {
      await input(page).pressSequentially("b");
      await expect(items(page)).toHaveCount(0);
      await press(page, "Toggle B");
      await expect(items(page)).toHaveText("B");
    });

    test("mounted item does not match search", async ({ page }) => {
      await input(page).pressSequentially("z");
      await expect(items(page)).toHaveCount(0);
      await press(page, "Toggle B");
      await expect(item(page, "B")).toBeHidden();
      await expect(items(page)).toHaveCount(0);
    });

    test("unmount item that is selected", async ({ page }) => {
      await press(page, "Toggle B");
      await expect(selected(page)).toHaveText("A");
      await press(page, "Toggle A");
      await expect(items(page)).toHaveCount(1);
      await expect(selected(page)).toHaveText("B");
    });

    test("unmount item that is the only result", async ({ page }) => {
      await press(page, "Toggle A");
      await expect(items(page)).toHaveCount(0);
    });

    test("mount item that is the only result", async ({ page }) => {
      await press(page, "Toggle A");
      await expect(page.locator("[data-slot=command-empty]")).toBeVisible();
      await press(page, "Toggle B");
      await expect(page.locator("[data-slot=command-empty]")).toBeHidden();
      await expect(items(page)).toHaveCount(1);
      await expect(selected(page)).toHaveText("B");
    });

    test("selected does not change when mounting new items", async ({ page }) => {
      await press(page, "Toggle B");
      await item(page, "B").click();
      await expect(selected(page)).toHaveText("B");
      await press(page, "Toggle many");
      await expect(items(page)).toHaveCount(5);
      await expect(selected(page)).toHaveText("B");
    });

    test("mounted item still rendered with filter usingForceMount", async ({ page }) => {
      await press(page, "Force A");
      await input(page).pressSequentially("z");
      await expect(items(page)).toHaveCount(1);
    });
  });

  test("re-rendering re-matches implicit textContent value", async ({ page, visit }) => {
    await visit("command/Counted");
    await expect(items(page)).toHaveCount(2);
    await input(page).pressSequentially("2");
    await expect(items(page)).toHaveCount(0);
    await press(page, "Increment");
    await expect(item(page, "Item B 1")).toHaveCount(1);
    await expect(items(page)).toHaveCount(0);
    await press(page, "Increment");
    await expect(items(page)).toHaveCount(2);
    await expect(item(page, "Item A 2")).toHaveCount(1);
    await expect(item(page, "Item B 2")).toHaveCount(1);
  });

  test("rows that the browser adds and removes are found too", async ({ page, visit, calls }) => {
    await visit("command/Added");
    await input(page).fill("p");
    await expect(items(page)).toHaveCount(2);
    await input(page).fill("pl");
    await expect(items(page)).toHaveText(["Apple"]);
    await press(page, "More");
    await expect.poll(() => byPlace(page)).toEqual(["Plum", "Apple"]);
    await expect(selected(page)).toHaveText("Apple");
    await press(page, "Fewer");
    await press(page, "Fewer");
    await expect(items(page)).toHaveText(["Plum"]);
    await expect(selected(page)).toHaveText("Plum");
    await input(page).fill("");
    await expect(items(page)).toHaveText(["Peach", "Plum"]);
    await item(page, "Plum").click();
    await input(page).press("Enter");
    expect(await calls("select")).toEqual([["Plum"], ["Plum"]]);
  });

  test.describe("keyboard", () => {
    for (const [name, down, up] of [
      ["arrow up/down", "ArrowDown", "ArrowUp"],
      ["ctrl j/k", "Control+j", "Control+k"],
      ["ctrl n/p", "Control+n", "Control+p"],
    ] as const) {
      test(`${name} changes selected item`, async ({ page, visit }) => {
        await visit("command/Keyboard");
        await isSelected(page, "first");
        await input(page).press(down);
        await isSelected(page, "A");
        await input(page).press(up);
        await isSelected(page, "first");
      });

      test(`meta ${name} goes to first and last item`, async ({ page, visit }) => {
        await visit("command/Keyboard");
        await isSelected(page, "first");
        await input(page).press(`Meta+${down}`);
        await isSelected(page, "last");
        await input(page).press(`Meta+${up}`);
        await isSelected(page, "first");
      });

      test(`alt ${name} goes to next and prev item`, async ({ page, visit }) => {
        await visit("command/Keyboard");
        await isSelected(page, "first");
        await input(page).press(`Alt+${down}`);
        await isSelected(page, "A");
        await input(page).press(`Alt+${down}`);
        await isSelected(page, "Apple");
        await input(page).press(`Alt+${up}`);
        await isSelected(page, "A");
        await input(page).press(`Alt+${up}`);
        await isSelected(page, "first");
      });
    }

    for (const keys of [
      ["j", "k"],
      ["n", "p"],
    ])
      test(`without vimBindings ctrl ${keys.join("/")} does nothing`, async ({ page, visit }) => {
        await visit("command/NoVim");
        await isSelected(page, "first");
        for (const key of keys) {
          await input(page).press(`Control+${key}`);
          await isSelected(page, "first");
        }
        await input(page).press("ArrowDown");
        await isSelected(page, "A");
      });

    test("Home and End go to the ends, and the arrows stop there", async ({ page, visit }) => {
      await visit("command/Keyboard");
      await input(page).press("End");
      await isSelected(page, "last");
      await input(page).press("ArrowDown");
      await isSelected(page, "last");
      await input(page).press("Home");
      await isSelected(page, "first");
      await input(page).press("ArrowUp");
      await isSelected(page, "first");
    });

    test("loop goes round the ends", async ({ page, visit }) => {
      await visit("command/Loop");
      await input(page).press("ArrowUp");
      await isSelected(page, "last");
      await input(page).press("ArrowDown");
      await isSelected(page, "first");
    });

    test("Enter runs the selected item", async ({ page, visit, calls }) => {
      await visit("command/Keyboard");
      await input(page).press("Enter");
      expect(await calls("select")).toEqual([["first"]]);
      await expect(input(page)).toHaveValue("");
    });

    test("keys on the menu itself go to the input", async ({ page, visit }) => {
      await visit("command/Keyboard");
      await page.locator("[data-slot=command]").focus();
      await page.keyboard.press("ArrowDown");
      await isSelected(page, "A");
      await expect(input(page)).toBeFocused();
    });

    test("nothing happens while a character is composed", async ({ page, visit, calls }) => {
      await visit("command/Keyboard");
      for (const key of ["ArrowDown", "Enter"])
        await input(page).evaluate((element, key) => void element.dispatchEvent(new KeyboardEvent("keydown", { key, isComposing: true, bubbles: true })), key);
      await isSelected(page, "first");
      expect(await calls("select")).toEqual([]);
    });

    test("a handler that prevents the key keeps it", async ({ page, visit }) => {
      await visit("command/Swallowed");
      await input(page).press("ArrowDown");
      await isSelected(page, "first");
    });
  });

  test.describe("numeric values", () => {
    for (const [name, search] of [
      ["numeric", "112"],
      ["non-numeric", "bar"],
    ] as const)
      test(`items filter correctly on ${name} inputs`, async ({ page, visit }) => {
        await visit("command/Numeric");
        await input(page).pressSequentially(search);
        await expect(item(page, "removed")).toBeHidden();
        await expect(item(page, "foo.bar112.value")).toBeVisible();
      });
  });

  test.describe("props", () => {
    test("results do not change when filtering is disabled", async ({ page, visit }) => {
      await visit("command/Unfiltered");
      await expect(items(page)).toHaveCount(2);
      await input(page).pressSequentially("z");
      await expect(page.getByTestId("search")).toHaveText("z");
      await expect(items(page)).toHaveCount(2);
    });

    test("controlled value", async ({ page, visit }) => {
      await visit("command/Controlled");
      await isSelected(page, "ant");
      await press(page, "Change value");
      await isSelected(page, "anteater");
    });

    test("keep controlled value if empty results", async ({ page, visit }) => {
      await visit("command/Controlled");
      await expect(page.getByTestId("value")).toHaveText("ant");
      await input(page).fill("d");
      await expect(page.getByTestId("value")).toHaveText("");
      await input(page).fill("ant");
      await expect(page.getByTestId("value")).toHaveText("ant");
      await isSelected(page, "ant");
    });

    test("controlled search", async ({ page, visit }) => {
      await visit("command/Controlled");
      await isSelected(page, "ant");
      await press(page, "Change search");
      await expect(input(page)).toHaveValue("eat");
      await isSelected(page, "anteater");
      await expect(items(page)).toHaveCount(1);
    });

    test("keep focus on the provided initial value", async ({ page, visit }) => {
      await visit("command/ControlledElsewhere");
      await isSelected(page, "anteater");
      await expect(page.getByTestId("value")).toHaveText("anteater");
    });

    test("defaultValue is trimmed and selects an item", async ({ page, visit }) => {
      await visit("command/Preset");
      await isSelected(page, "Banana");
    });

    test("onValueChange tells every change, and may refuse it", async ({ page, visit, calls }) => {
      await visit("command/Recorded");
      await expect(page.getByRole("combobox", { name: "Palette" })).toHaveCount(1);
      await input(page).press("ArrowDown");
      await input(page).fill("pear");
      await input(page).fill("qq");
      expect(await calls("value")).toEqual([["first"], ["A"], ["Pear"], [""]]);
      await visit("command/Refused");
      await input(page).press("ArrowDown");
      await isSelected(page, "first");
    });
  });

  test.describe("pointer", () => {
    test("hovering selects, a disabled item does nothing", async ({ page, visit, calls }) => {
      await visit("command/Keyboard");
      await item(page, "Orange").hover();
      await isSelected(page, "Orange");
      await item(page, "disabled").hover({ force: true });
      await isSelected(page, "Orange");
      await item(page, "disabled").click({ force: true });
      await item(page, "disabled").dispatchEvent("click");
      await isSelected(page, "Orange");
      expect(await calls("select")).toEqual([]);
      await expect(item(page, "disabled")).toHaveAttribute("aria-disabled", "true");
    });

    test("disablePointerSelection leaves the selection to the keys", async ({ page, visit }) => {
      await visit("command/Still");
      await item(page, "Orange").hover();
      await isSelected(page, "first");
      await item(page, "Orange").click();
      await isSelected(page, "Orange");
    });
  });

  test("the best match comes first, in its group and among the groups", async ({ page, visit }) => {
    await visit("command/Sorted");
    await expect(page.locator(".plain")).toBeVisible();
    const before = await byPlace(page);
    await input(page).fill("to");
    await expect(page.locator(".plain")).toBeHidden();
    await expect(page.locator(".always")).toBeVisible();
    expect(await byPlace(page)).toEqual(["Total", "Stone oak", "To", "Hotel", "Trip to one", "Tab one"]);
    expect(await byPlace(page, "command-group")).toEqual(["Near", "Far"]);
    await expect(selected(page)).toHaveText("Total");
    for (const next of ["Stone oak", "To", "Hotel", "Trip to one", "Tab one"]) {
      await input(page).press("ArrowDown");
      await isSelected(page, next);
    }
    await input(page).fill("");
    expect(await byPlace(page)).toEqual(before);
    await expect(page.locator(".plain")).toBeVisible();
  });

  test.describe("scrolling", () => {
    const within = (page: Page, target: Locator): Promise<boolean> =>
      target.evaluate((element) => {
        const [inner, outer] = [element.getBoundingClientRect(), element.closest("[data-slot=command-list]")!.getBoundingClientRect()];
        return inner.top >= outer.top - 1 && inner.bottom <= outer.bottom + 1;
      });

    test("the selected item stays in sight, and the heading over the first one", async ({ page, visit }) => {
      await visit("command/Long");
      await input(page).press("End");
      await isSelected(page, "Three f");
      expect(await within(page, selected(page))).toBe(true);
      for (let index = 0; index < 5; index += 1) await input(page).press("ArrowUp");
      await isSelected(page, "Three a");
      expect(await within(page, selected(page))).toBe(true);
      expect(await within(page, page.getByText("Three", { exact: true }))).toBe(true);
    });

    test("an item selected from the start is in sight, and the page stays where it is", async ({ page, visit }) => {
      await visit("command/LongPreset");
      await isSelected(page, "n9");
      expect(await within(page, selected(page))).toBe(true);
      expect(await page.evaluate(() => scrollY)).toBe(0);
    });

    test("--cmdk-list-height is the height of what the list holds", async ({ page, visit }) => {
      await visit("command/Long");
      const height = (): Promise<number> =>
        page
          .locator("[data-slot=command-list]")
          .evaluate(
            (list) => Number.parseFloat(getComputedStyle(list).getPropertyValue("--cmdk-list-height")) - (list.firstElementChild as HTMLElement).offsetHeight,
          );
      await expect.poll(height).toBe(0);
      await input(page).fill("one a");
      await expect(items(page)).not.toHaveCount(18);
      await expect.poll(height).toBe(0);
    });
  });

  test("CommandLoading says how far it is", async ({ page, visit }) => {
    await visit("command/Loading");
    await expect(page.getByRole("progressbar", { name: "Loading..." })).toHaveAttribute("aria-valuenow", "40");
  });

  test.describe("dialog", () => {
    test("opens over the page with the focus in the input, and closes", async ({ page, visit, calls }) => {
      await visit("command/InDialog");
      await press(page, "Open");
      const dialog = page.getByRole("dialog", { name: "Command Palette" });
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAccessibleDescription("Search for a command to run...");
      await expect(page.locator("[data-slot=dialog-overlay]")).toHaveCount(1);
      await expect(page.getByRole("button", { name: "Close" })).toHaveCount(0);
      await expect(input(page)).toBeFocused();
      await page.keyboard.press("Enter");
      expect(await calls("select")).toEqual([["ItemI"]]);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    });

    test("starts anew each time", async ({ page, visit }) => {
      await visit("command/InDialog");
      await press(page, "Open");
      await page.keyboard.type("x");
      await expect(items(page)).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
      await settled(page);
      await press(page, "Open");
      await expect(input(page)).toHaveValue("");
      await expect(items(page)).toHaveCount(2);
      await isSelected(page, "ItemI");
    });
  });
});
