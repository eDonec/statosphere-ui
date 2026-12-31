import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const field = (page: Page, name = "Fruit"): Locator => page.getByRole("combobox", { name, exact: true });
const option = (page: Page, name: string): Locator => page.getByRole("option", { name, exact: true });
const list = (page: Page): Locator => page.getByRole("listbox");
const highlighted = (page: Page): Locator => page.locator("[role=option][data-highlighted]");
const chip = (page: Page): Locator => page.locator("[data-slot=combobox-chip]");
const sent = async (page: Page, calls: (name: string) => Promise<unknown[][]>): Promise<unknown> => {
  await page.getByRole("button", { name: "Send" }).click();
  return (await calls("submit")).at(-1)?.[0];
};
const heard = async (page: Page, name: string): Promise<() => Promise<unknown[]>> => {
  await page.locator("select").evaluate((element, type) => {
    const heard: unknown[] = [];
    Object.assign(globalThis, { [`heard-${type}`]: heard });
    element.addEventListener(type, (event) => event instanceof CustomEvent && heard.push(event.detail));
  }, name);
  return () => page.evaluate((key) => (globalThis as unknown as Record<string, unknown[]>)[key]!, `heard-${name}`);
};

test.describe("Combobox", () => {
  test("says what it is", async ({ page, visit }) => {
    await visit("combobox/Basic");
    const input = field(page);
    await expect(input).toHaveAttribute("aria-autocomplete", "list");
    await expect(input).toHaveAttribute("aria-haspopup", "listbox");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await expect(input).toHaveAttribute("autocomplete", "off");
    await input.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(input).toHaveAttribute("aria-controls", (await list(page).getAttribute("id"))!);
    await expect(input).toHaveAttribute("aria-activedescendant", (await option(page, "Apple").getAttribute("id"))!);
    await expect(input).toBeFocused();
  });

  test("shows its value without script", async ({ browser, baseURL }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto(`${baseURL}/combobox/Default/`);
    await expect(field(page)).toHaveValue("Banana");
    await expect(page.locator("select")).toHaveValue("Banana");
    await page.goto(`${baseURL}/combobox/MultipleTwo/`);
    await expect(chip(page)).toHaveText(["Cherry", "Apple", "Banana"]);
    await page.close();
  });

  test.describe("opening", () => {
    test("a click on the input or the button opens, the button closes", async ({ page, visit }) => {
      await visit("combobox/Basic");
      const button = page.locator("[data-slot=input-group-button]");
      await field(page).click();
      await expect(list(page)).toBeVisible();
      await expect(highlighted(page)).toHaveCount(0);
      await button.click();
      await expect(list(page)).toBeHidden();
      await button.click();
      await expect(list(page)).toBeVisible();
      await expect(field(page)).toBeFocused();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await expect(button).toHaveAttribute("tabindex", "-1");
    });

    for (const [name, label] of [["Basic", "Fruit"], ["Narrow", "Fruit"], ["Multiple", "Fruits"]] as const)
      test(`a press on the input opens before its end, and neither the end nor another press closes (${name})`, async ({ page, visit }) => {
        await visit(`combobox/${name}`);
        const input = field(page, label);
        await input.hover();
        await page.mouse.down();
        await expect(list(page)).toBeVisible();
        await expect(input).toBeFocused();
        await page.mouse.up();
        await settled(page);
        await expect(list(page)).toBeVisible();
        await expect(input).toBeFocused();
        await page.mouse.down();
        await page.mouse.up();
        await settled(page);
        await expect(list(page)).toBeVisible();
      });

    test("press the input, drag to an item and release picks it, except in Firefox, which keeps the drag in the input", async ({ page, visit, calls, browserName }) => {
      await visit("combobox/Basic");
      await field(page).hover();
      await page.mouse.down();
      await expect(list(page)).toBeVisible();
      await settled(page);
      const box = (await option(page, "Banana").boundingBox())!;
      await page.mouse.move(box.x + 20, box.y + 5);
      await page.mouse.move(box.x + 24, box.y + 9);
      if (browserName === "firefox") {
        await settled(page);
        await expect(highlighted(page)).toHaveCount(0);
        await page.mouse.up();
        await settled(page);
        await expect(list(page)).toBeVisible();
        expect(await calls("change")).toEqual([]);
        await option(page, "Banana").click();
      } else {
        await expect(highlighted(page)).toHaveText("Banana");
        await page.mouse.up();
      }
      await expect(list(page)).toBeHidden();
      expect(await calls("change")).toEqual([["Banana"]]);
      await page.locator("[data-slot=input-group-button]").click();
      await expect(list(page)).toBeVisible();
      await page.locator("[data-slot=input-group-button]").click();
      await expect(list(page)).toBeHidden();
    });

    test("a drag in the input selects its text and leaves the list open", async ({ page, visit, calls }) => {
      await visit("combobox/Default");
      const box = (await field(page).boundingBox())!;
      await page.mouse.move(box.x + 14, box.y + box.height / 2);
      await page.mouse.down();
      await expect(list(page)).toBeVisible();
      await page.mouse.move(box.x + 90, box.y + box.height / 2, { steps: 4 });
      await page.mouse.up();
      await expect.poll(() => field(page).evaluate((input: HTMLInputElement) => input.selectionEnd! - input.selectionStart!)).toBeGreaterThan(2);
      await expect(list(page)).toBeVisible();
      expect(await calls("change")).toEqual([]);
    });

    test("a press with another button, or on an input that is read-only, disabled or quiet, opens nothing", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).hover();
      await page.mouse.down({ button: "right" });
      await page.mouse.up({ button: "right" });
      await settled(page);
      await expect(list(page)).toBeHidden();
      for (const name of ["ReadOnly", "Disabled", "Quiet"]) {
        await visit(`combobox/${name}`);
        const box = (await field(page).boundingBox())!;
        await page.mouse.move(box.x + 20, box.y + box.height / 2);
        await page.mouse.down();
        await settled(page);
        await expect(list(page)).toBeHidden();
        await page.mouse.up();
        await settled(page);
        await expect(list(page)).toBeHidden();
      }
    });

    test("ArrowUp opens on the last item", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).press("ArrowUp");
      await expect(highlighted(page)).toHaveText("Cherry");
    });

    test("opens on the selected item and shows all", async ({ page, visit }) => {
      await visit("combobox/Default");
      await field(page).press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Banana");
      await expect(page.getByRole("option")).toHaveCount(4);
    });

    test("openOnInputClick={false} opens on typing only", async ({ page, visit }) => {
      await visit("combobox/Quiet");
      await field(page).click();
      await expect(list(page)).toBeHidden();
      await page.keyboard.type("a");
      await expect(list(page)).toBeVisible();
      await page.keyboard.press("Backspace");
      await expect(list(page)).toBeHidden();
    });

    test("defaultOpen opens without a highlight", async ({ page, visit }) => {
      await visit("combobox/Open");
      await expect(list(page)).toBeVisible();
      await expect(option(page, "Banana")).toHaveAttribute("aria-selected", "true");
      await expect(field(page)).not.toHaveAttribute("aria-activedescendant");
      await field(page).press("Escape");
      await expect(list(page)).toBeHidden();
    });

    test("a press outside closes and brings the text back", async ({ page, visit }) => {
      await visit("combobox/Default");
      await field(page).fill("Che");
      await expect(page.getByRole("option")).toHaveCount(1);
      await page.mouse.click(2, 2);
      await expect(list(page)).toBeHidden();
      await expect(field(page)).toHaveValue("Banana");
    });

    test("Tab closes and goes on", async ({ page, visit, browserName }) => {
      await visit("combobox/Basic");
      await field(page).press("ArrowDown");
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(list(page)).toBeHidden();
      await expect(page.getByRole("button", { name: "Send" })).toBeFocused();
    });

    test("a press on the list keeps the focus on the input", async ({ page, visit }) => {
      await visit("combobox/DisabledItem");
      await field(page).click();
      await page.locator("[data-slot=combobox-content]").click({ position: { x: 20, y: 2 } });
      await expect(field(page)).toBeFocused();
      await expect(list(page)).toBeVisible();
    });

    test("text that a program sets does not open, pasted text does", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).evaluate((element: HTMLInputElement) => {
        element.value = "zz";
        element.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await expect(list(page)).toBeHidden();
      await field(page).evaluate((element: HTMLInputElement) => {
        element.value = "Ban";
        element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertFromPaste" }));
      });
      await expect(page.getByRole("option")).toHaveText(["Banana"]);
    });
  });

  test.describe("typing", () => {
    test("filters without regard to case or accents, and says when nothing is left", async ({ page, visit }) => {
      await visit("combobox/Basic");
      const none = page.getByRole("status");
      await field(page).pressSequentially("ÁP");
      await expect(page.getByRole("option")).toHaveText(["Apple", "Apricot"]);
      await expect(none).toBeHidden();
      await page.keyboard.type("z");
      await expect(page.getByRole("option")).toHaveCount(0);
      await expect(none).toHaveText("Nothing found.");
      await expect(field(page)).toHaveAttribute("data-empty", "");
      await page.keyboard.press("Escape");
      await expect(field(page)).toHaveValue("");
      await field(page).press("ArrowDown");
      await expect(page.getByRole("option")).toHaveCount(4);
    });

    test("clears the highlight, and the value when the text is empty", async ({ page, visit, calls }) => {
      await visit("combobox/Default");
      await field(page).press("ArrowDown");
      await expect(highlighted(page)).toHaveCount(1);
      await page.keyboard.type("s");
      await expect(highlighted(page)).toHaveCount(0);
      await field(page).fill("");
      expect(await calls("change")).toEqual([[null]]);
      await expect(page.locator("select")).toHaveValue("");
    });

    test("autoHighlight takes the first match", async ({ page, visit }) => {
      await visit("combobox/Auto");
      await field(page).click();
      await expect(highlighted(page)).toHaveCount(0);
      await page.keyboard.type("c");
      await expect(highlighted(page)).toHaveText("Apricot");
      await page.keyboard.type("h");
      await expect(highlighted(page)).toHaveText("Cherry");
      await page.keyboard.press("Backspace");
      await page.keyboard.press("Backspace");
      await expect(highlighted(page)).toHaveText("Apple");
      await page.keyboard.press("ArrowUp");
      await expect(highlighted(page)).toHaveText("Cherry");
    });

    test('autoHighlight="always" has one from the start', async ({ page, visit }) => {
      await visit("combobox/Always");
      await field(page).click();
      await expect(highlighted(page)).toHaveText("Apple");
    });

    test("limit and filter={null}", async ({ page, visit }) => {
      await visit("combobox/Limit");
      await field(page).click();
      await expect(page.getByRole("option")).toHaveText(["Apple", "Apricot"]);
      await page.keyboard.type("n");
      await expect(page.getByRole("option")).toHaveText(["Banana"]);
      await visit("combobox/NoFilter");
      await field(page).click();
      await page.keyboard.type("zzz");
      await expect(page.getByRole("option")).toHaveCount(4);
    });

    test("a first text of its own filters", async ({ page, visit }) => {
      await visit("combobox/InputValue");
      await expect(field(page)).toHaveValue("Ap");
      await field(page).press("ArrowDown");
      await expect(page.getByRole("option")).toHaveText(["Apple", "Apricot"]);
    });

    test("Home and End move the caret", async ({ page, visit }) => {
      await visit("combobox/Default");
      const caret = (): Promise<number | null> => field(page).evaluate((element: HTMLInputElement) => element.selectionStart);
      await field(page).press("ArrowDown");
      await page.keyboard.press("Home");
      expect(await caret()).toBe(0);
      await page.keyboard.press("End");
      expect(await caret()).toBe(6);
    });
  });

  test.describe("choosing", () => {
    test("a click selects, fills, reports once and closes", async ({ page, visit, calls }) => {
      await visit("combobox/Basic");
      await field(page).pressSequentially("ch");
      await option(page, "Cherry").click();
      await expect(list(page)).toBeHidden();
      await expect(field(page)).toHaveValue("Cherry");
      await expect(field(page)).toBeFocused();
      expect(await calls("change")).toEqual([["Cherry"]]);
      expect(await sent(page, calls)).toEqual([["fruit", "Cherry"]]);
    });

    test("Enter selects the highlighted item and does not submit", async ({ page, visit, calls }) => {
      await visit("combobox/Basic");
      await field(page).press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(field(page)).toHaveValue("Apricot");
      expect(await calls("submit")).toEqual([]);
      await page.keyboard.press("Enter");
      expect((await calls("submit"))[0]).toEqual([[["fruit", "Apricot"]]]);
    });

    test("Enter without a highlight closes and submits", async ({ page, visit, calls }) => {
      await visit("combobox/Basic");
      await field(page).click();
      await page.keyboard.press("Enter");
      await expect(list(page)).toBeHidden();
      expect(await calls("submit")).toHaveLength(1);
    });

    test("the keys go round through the input", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).press("ArrowUp");
      await page.keyboard.press("ArrowDown");
      await expect(field(page)).not.toHaveAttribute("aria-activedescendant");
      await page.keyboard.press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Apple");
      await page.keyboard.press("ArrowUp");
      await expect(highlighted(page)).toHaveCount(0);
      await page.keyboard.press("ArrowUp");
      await expect(highlighted(page)).toHaveText("Cherry");
    });

    test("loopFocus={false} stops at the ends", async ({ page, visit }) => {
      await visit("combobox/NoLoop");
      await field(page).press("ArrowUp");
      await page.keyboard.press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Cherry");
      for (let step = 0; step < 5; step += 1) await page.keyboard.press("ArrowUp");
      await expect(highlighted(page)).toHaveText("Apple");
    });

    test("a refused change keeps the list open and the value", async ({ page, visit, calls }) => {
      await visit("combobox/Refused");
      await field(page).click();
      await option(page, "Cherry").click();
      await expect(list(page)).toBeVisible();
      await expect(field(page)).toHaveValue("");
      expect(await calls("change")).toEqual([["Cherry"]]);
    });

    test("a disabled item takes the highlight and nothing else", async ({ page, visit, calls }) => {
      await visit("combobox/DisabledItem");
      await field(page).press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Apricot");
      await page.keyboard.press("Enter");
      await expect(list(page)).toBeVisible();
      expect(await calls("change")).toEqual([]);
    });

    test("the mouse highlights, unless told not to", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).click();
      await option(page, "Banana").hover();
      await expect(highlighted(page)).toHaveText("Banana");
      await page.mouse.move(2, 2);
      await expect(highlighted(page)).toHaveCount(0);
      await visit("combobox/NoHover");
      await field(page).click();
      await option(page, "Banana").hover();
      await expect(highlighted(page)).toHaveCount(0);
    });

    test("an object is shown by its label and sent by its value", async ({ page, visit, calls }) => {
      await visit("combobox/Objects");
      await expect(field(page, "Country")).toHaveValue("Canada");
      await field(page, "Country").fill("unit");
      await page.getByRole("option").click();
      await expect(field(page, "Country")).toHaveValue("United States");
      expect(await calls("change")).toEqual([[{ code: "us", value: "united-states", label: "United States" }]]);
      expect(await sent(page, calls)).toEqual([["country", "united-states"]]);
    });

    test("groups go away with their last match", async ({ page, visit }) => {
      await visit("combobox/Groups");
      await field(page, "Zone").click();
      await expect(page.getByRole("group", { name: "America" })).toBeVisible();
      await page.keyboard.type("par");
      await expect(page.getByRole("group", { name: "America" })).toBeHidden();
      await expect(page.getByRole("group", { name: "Europe" })).toBeVisible();
      await expect(page.getByRole("option")).toHaveText(["Paris"]);
    });

    test("rows that come later take part", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).pressSequentially("fi");
      await expect(page.getByRole("status")).toBeVisible();
      await list(page).evaluate((element) => {
        const row = element.querySelector<HTMLElement>("[role=option]")!.cloneNode(true) as HTMLElement;
        row.dataset.value = "Fig";
        row.removeAttribute("id");
        row.removeAttribute("data-label");
        row.firstChild!.textContent = "Fig";
        element.append(row);
      });
      await expect(page.getByRole("option")).toHaveText(["Fig"]);
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(field(page)).toHaveValue("Fig");
    });
  });

  test.describe("clearing", () => {
    test("the button shows with a value, clears it and focuses the input", async ({ page, visit, calls }) => {
      await visit("combobox/Clear");
      const clear = page.locator("[data-slot=combobox-clear]");
      const button = page.locator("[data-slot=input-group-button]");
      await expect(clear).toBeVisible();
      await expect(button).toBeHidden();
      await clear.click();
      await expect(field(page)).toHaveValue("");
      await expect(field(page)).toBeFocused();
      await expect(clear).toBeHidden();
      await expect(button).toBeVisible();
      expect(await calls("change")).toEqual([[null]]);
    });

    test("Escape on a closed list clears", async ({ page, visit, calls }) => {
      await visit("combobox/Default");
      await field(page).press("Escape");
      await expect(field(page)).toHaveValue("");
      expect(await calls("change")).toEqual([[null]]);
    });

    test("reset brings the first value back", async ({ page, visit }) => {
      await visit("combobox/Default");
      await field(page).fill("");
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(field(page)).toHaveValue("Banana");
    });
  });

  test.describe("disabled, read-only and required", () => {
    test("disabled does nothing and is not sent", async ({ page, visit, calls }) => {
      await visit("combobox/Disabled");
      await expect(field(page)).toBeDisabled();
      await expect(page.locator("[data-slot=combobox-clear]")).toBeDisabled();
      await field(page).click({ force: true });
      await expect(list(page)).toBeHidden();
      expect(await sent(page, calls)).toEqual([]);
    });

    test("read-only does not open, type or clear", async ({ page, visit, calls }) => {
      await visit("combobox/ReadOnly");
      await expect(field(page)).toHaveAttribute("aria-readonly", "true");
      await field(page).click();
      for (const key of ["ArrowDown", "x", "Escape"]) await page.keyboard.press(key);
      await page.locator("[data-slot=combobox-clear]").click();
      await expect(list(page)).toBeHidden();
      await expect(field(page)).toHaveValue("Banana");
      expect(await sent(page, calls)).toEqual([["fruit", "Banana"]]);
    });

    test("required stops the form and points at the input", async ({ page, visit, calls }) => {
      await visit("combobox/Required");
      await expect(field(page)).toHaveAttribute("aria-required", "true");
      expect(await sent(page, calls)).toBeUndefined();
      await expect(field(page)).toBeFocused();
    });

    test("what the browser fills in is taken over", async ({ page, visit, calls }) => {
      await visit("combobox/Basic");
      await page.locator("select").evaluate((element: HTMLSelectElement) => {
        element.value = "Cherry";
        element.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await expect(field(page)).toHaveValue("Cherry");
      await field(page).evaluate((element: HTMLInputElement) => {
        element.value = "banana";
        element.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await expect(field(page)).toHaveValue("Banana");
      await expect(list(page)).toBeHidden();
      expect(await calls("change")).toEqual([["Cherry"], ["Banana"]]);
    });

    test("a label names the input and the list", async ({ page, visit }) => {
      await visit("combobox/Labelled");
      await page.getByText("Your fruit").click();
      await expect(field(page, "Your fruit")).toBeFocused();
      await settled(page);
      await expect(page.locator("[role=listbox]")).toBeHidden();
      await field(page, "Your fruit").press("ArrowDown");
      await expect(page.getByRole("listbox", { name: "Your fruit" })).toBeVisible();
    });
  });

  test.describe("the input in the popup", () => {
    test("the trigger is the combobox, the popup a dialog with the focus on the input", async ({ page, visit, calls }) => {
      await visit("combobox/Popup");
      const trigger = field(page);
      await expect(trigger).toHaveText("Choose");
      await expect(trigger).toHaveAttribute("data-placeholder", "");
      await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
      await trigger.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(field(page, "Search")).toBeFocused();
      await page.keyboard.type("ban");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(page.getByRole("dialog")).toBeHidden();
      await expect(trigger).toHaveText("Banana");
      await expect(trigger).toBeFocused();
      expect(await calls("change")).toEqual([["Banana"]]);
      await trigger.click();
      await expect(field(page, "Search")).toHaveValue("");
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(highlighted(page)).toHaveText("Banana");
      await trigger.click();
      await expect(page.getByRole("dialog")).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test("letters on the closed trigger select", async ({ page, visit }) => {
      await visit("combobox/Popup");
      await field(page).focus();
      await page.keyboard.press("c");
      await expect(field(page)).toHaveText("Cherry");
    });

    test("empty text in the popup keeps the value", async ({ page, visit, calls }) => {
      await visit("combobox/PopupDefault");
      await field(page).click();
      await page.keyboard.type("x");
      await page.keyboard.press("Backspace");
      await page.keyboard.press("Escape");
      await expect(field(page)).toHaveText("Banana");
      expect(await calls("change")).toEqual([]);
    });

    test("several stay open, and picking clears the text", async ({ page, visit }) => {
      await visit("combobox/PopupMultiple");
      await field(page).click();
      await page.keyboard.type("ch");
      await option(page, "Cherry").click();
      await expect(field(page, "Search")).toHaveValue("");
      await expect(page.getByRole("option")).toHaveCount(4);
      await option(page, "Apple").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(field(page)).toHaveText("Cherry, Apple");
    });
  });

  test.describe("chips", () => {
    test("picking adds a chip, picking again takes it away", async ({ page, visit, calls }) => {
      await visit("combobox/Multiple");
      const input = field(page, "Fruits");
      await expect(page.getByRole("toolbar")).toBeVisible();
      await input.click();
      await expect(list(page)).toHaveAttribute("aria-multiselectable", "true");
      await option(page, "Cherry").click();
      await option(page, "Apple").click();
      await expect(list(page)).toBeVisible();
      await expect(chip(page)).toHaveText(["Banana", "Cherry", "Apple"]);
      await option(page, "Banana").click();
      await expect(chip(page)).toHaveText(["Cherry", "Apple"]);
      expect((await calls("change")).at(-1)).toEqual([["Cherry", "Apple"]]);
      await page.keyboard.press("Escape");
      expect(await sent(page, calls)).toEqual([["fruit", "Cherry"], ["fruit", "Apple"]]);
    });

    test("picking a match clears the text and closes", async ({ page, visit }) => {
      await visit("combobox/MultipleAuto");
      const input = field(page, "Fruits");
      await input.click();
      await expect(page.getByRole("toolbar")).toHaveCount(0);
      await page.keyboard.type("ch");
      await page.keyboard.press("Enter");
      await expect(chip(page)).toHaveText(["Cherry"]);
      await expect(input).toHaveValue("");
      await expect(list(page)).toBeHidden();
      await expect(input).toBeFocused();
    });

    test("the button of a chip takes it away", async ({ page, visit, calls }) => {
      await visit("combobox/MultipleTwo");
      await chip(page).filter({ hasText: "Apple" }).getByRole("button").click();
      await expect(chip(page)).toHaveText(["Cherry", "Banana"]);
      await expect(field(page, "Fruits")).toBeFocused();
      expect(await calls("change")).toEqual([[["Cherry", "Banana"]]]);
    });

    test("Backspace in an empty input takes the last away", async ({ page, visit }) => {
      await visit("combobox/MultipleTwo");
      const input = field(page, "Fruits");
      await input.fill("a");
      await page.keyboard.press("Backspace");
      await expect(chip(page)).toHaveCount(3);
      await page.keyboard.press("Backspace");
      await expect(chip(page)).toHaveText(["Cherry", "Apple"]);
      await expect(input).toBeFocused();
    });

    for (const [name, back, forward] of [["MultipleTwo", "ArrowLeft", "ArrowRight"], ["MultipleRtl", "ArrowRight", "ArrowLeft"]] as const) {
      test(`the arrows walk over the chips in ${name}`, async ({ page, visit }) => {
        await visit(`combobox/${name}`);
        const input = field(page, "Fruits");
        await input.press(back);
        await expect(chip(page).last()).toBeFocused();
        await page.keyboard.press(back);
        await expect(chip(page).nth(-2)).toBeFocused();
        await page.keyboard.press(forward);
        await page.keyboard.press(forward);
        await expect(input).toBeFocused();
        for (let step = 0; step <= (await chip(page).count()); step += 1) await page.keyboard.press(back);
        await expect(input).toBeFocused();
      });
    }

    test("keys on a chip", async ({ page, visit }) => {
      await visit("combobox/MultipleTwo");
      const input = field(page, "Fruits");
      await input.press("ArrowLeft");
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("Delete");
      await expect(chip(page)).toHaveText(["Cherry", "Banana"]);
      await expect(chip(page).last()).toBeFocused();
      await page.keyboard.press("Backspace");
      await expect(chip(page)).toHaveText(["Cherry"]);
      await expect(chip(page)).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(input).toBeFocused();
      await input.press("ArrowLeft");
      await page.keyboard.press("ArrowDown");
      await expect(list(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await input.press("ArrowLeft");
      await page.keyboard.press("a");
      await expect(input).toHaveValue("a");
      await expect(input).toBeFocused();
    });

    test("a press between the chips focuses the input and opens", async ({ page, visit }) => {
      await visit("combobox/Multiple");
      const box = (await page.locator("[data-slot=combobox-chips]").boundingBox())!;
      await page.mouse.click(box.x + box.width - 3, box.y + 3);
      await expect(field(page, "Fruits")).toBeFocused();
      await expect(list(page)).toBeVisible();
    });

    for (const name of ["MultipleDisabled", "MultipleReadOnly"])
      test(`the button of a chip that stays is marked, not disabled, and dims nothing (${name})`, async ({ page, visit }) => {
        await visit(`combobox/${name}`);
        const remove = chip(page).getByRole("button");
        await expect(remove).toHaveAttribute("aria-disabled", "true");
        await expect(remove).not.toHaveAttribute("disabled");
        await expect(chip(page)).toHaveCSS("opacity", "1");
        await remove.click({ force: true });
        await expect(chip(page)).toHaveText(["Banana"]);
        await remove.focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");
        await expect(chip(page)).toHaveText(["Banana"]);
      });

    test("disabled and read-only chips stay", async ({ page, visit, calls }) => {
      await visit("combobox/MultipleDisabled");
      await expect(chip(page)).toHaveAttribute("aria-disabled", "true");
      await expect(chip(page).getByRole("button")).toBeDisabled();
      expect(await sent(page, calls)).toEqual([]);
      await visit("combobox/MultipleReadOnly");
      await chip(page).getByRole("button").click({ force: true });
      await field(page, "Fruits").press("Backspace");
      await expect(chip(page)).toHaveText(["Banana"]);
      expect(await sent(page, calls)).toEqual([["fruit", "Banana"]]);
    });

    test("required until one is picked", async ({ page, visit, calls }) => {
      await visit("combobox/MultipleRequired");
      expect(await sent(page, calls)).toBeUndefined();
      await field(page, "Fruits").click();
      await option(page, "Apple").click();
      await page.keyboard.press("Escape");
      expect(await sent(page, calls)).toEqual([["fruit", "Apple"]]);
    });
  });

  test("Escape in a dialog closes the list alone", async ({ page, visit }) => {
    await visit("combobox/InDialog");
    await page.getByRole("button", { name: "Open dialog" }).click();
    await field(page).click();
    await expect(list(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(page.getByRole("dialog")).toBeVisible();
    await field(page).press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(field(page)).toHaveValue("Apple");
  });

  test.describe("autoHighlight and the highlight", () => {
    test("comes back when the text is emptied", async ({ page, visit }) => {
      await visit("combobox/Auto");
      await field(page).click();
      await page.keyboard.type("ban");
      await expect(highlighted(page)).toHaveText("Banana");
      await field(page).fill("");
      await expect(list(page)).toBeVisible();
      await expect(highlighted(page)).toHaveText("Apple");
      await expect(page.getByRole("option")).toHaveCount(4);
    });

    test("one letter less than the value still finds it, and ArrowDown goes on from the first match", async ({ page, visit }) => {
      await visit("combobox/Auto");
      await field(page).click();
      await option(page, "Cherry").click();
      await field(page).click();
      await page.keyboard.press("Backspace");
      await expect(highlighted(page)).toHaveText("Cherry");
      await field(page).fill("ap");
      await expect(highlighted(page)).toHaveText("Apple");
      await page.keyboard.press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Apricot");
    });

    test("works on rows that the page writes itself", async ({ page, visit }) => {
      await visit("combobox/RowsAuto");
      await field(page).click();
      await page.keyboard.type("b");
      await expect(page.getByRole("option")).toHaveText(["Banana"]);
      await expect(highlighted(page)).toHaveText("Banana");
    });

    test("composed text counts when it is done", async ({ page, visit }) => {
      await visit("combobox/Auto");
      await field(page).click();
      const compose = (type: string, text: string): Promise<void> =>
        field(page).evaluate(
          (element: HTMLInputElement, [name, value]) => {
            element.value = value!;
            element.dispatchEvent(name === "input" ? new InputEvent("input", { bubbles: true, inputType: "insertCompositionText", isComposing: true }) : new CompositionEvent(name!, { bubbles: true, data: value }));
          },
          [type, text],
        );
      await compose("compositionstart", "");
      await compose("input", "ch");
      await expect(page.getByRole("option")).toHaveCount(4);
      await compose("compositionend", "ch");
      await expect(page.getByRole("option")).toHaveText(["Cherry"]);
      await expect(highlighted(page)).toHaveText("Cherry");
    });

    test("is told as it moves, and once when Enter clears it", async ({ page, visit }) => {
      await visit("combobox/Auto");
      const told = await heard(page, "select");
      await field(page).press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      expect(await told()).toEqual(["Apple", "Apricot"]);
      await field(page).fill("ch");
      expect((await told()).at(-1)).toBe("Cherry");
      const before = (await told()).length;
      await page.keyboard.press("Enter");
      await expect(field(page)).toHaveValue("Cherry");
      expect((await told()).slice(before)).toEqual([null]);
    });

    test("text that the page refuses changes nothing", async ({ page, visit, calls }) => {
      await visit("combobox/Quiet");
      await page.locator("select").evaluate((element) => element.addEventListener("input", (event) => event.preventDefault()));
      const opened = await heard(page, "beforetoggle");
      await field(page).pressSequentially("ap");
      await expect(field(page)).toHaveValue("");
      await expect(list(page)).toBeHidden();
      expect(await opened()).toEqual([]);
      expect(await calls("change")).toEqual([]);
    });
  });

  test.describe("limit", () => {
    test("counts over all groups, in order", async ({ page, visit }) => {
      await visit("combobox/LimitGroups");
      await field(page, "Zone").click();
      await expect(page.getByRole("option")).toHaveText(["New York", "Lima", "London"]);
    });

    test("0 shows none, -1 all", async ({ page, visit }) => {
      await visit("combobox/LimitNone");
      await field(page).click();
      await expect(page.getByRole("option")).toHaveCount(0);
      await visit("combobox/LimitAll");
      await field(page).click();
      await expect(page.getByRole("option")).toHaveCount(4);
    });

    test("counts what matches", async ({ page, visit }) => {
      await visit("combobox/Limit");
      await field(page).pressSequentially("e");
      await expect(page.getByRole("option")).toHaveText(["Apple", "Cherry"]);
    });

    test("does not touch rows that the page writes itself", async ({ page, visit }) => {
      await visit("combobox/Rows");
      await field(page).click();
      await expect(page.getByRole("option")).toHaveText(["Apple", "Banana", "Cherry", "Date"]);
    });
  });

  test.describe("inline", () => {
    test("the list is there and stays, Escape goes on to the page, Enter keeps the text", async ({ page, visit, calls }) => {
      await visit("combobox/Inline");
      await expect(list(page)).toBeVisible();
      await expect(field(page)).toHaveAttribute("aria-expanded", "true");
      await field(page).click();
      await page.keyboard.press("Escape");
      expect(await calls("escape")).toHaveLength(1);
      await page.keyboard.type("Ba");
      await expect(page.getByRole("option")).toHaveText(["Banana"]);
      await expect(field(page)).not.toHaveAttribute("aria-activedescendant");
      await page.keyboard.press("Enter");
      await expect(field(page)).toHaveValue("Ba");
      await page.mouse.click(2, 700);
      await expect(list(page)).toBeVisible();
    });

    test("goes on filtering after a choice", async ({ page, visit }) => {
      await visit("combobox/Inline");
      await field(page).pressSequentially("ap");
      await expect(option(page, "Banana")).toBeHidden();
      await option(page, "Apple").click();
      await expect(field(page)).toHaveValue("Apple");
      await expect(page.getByRole("option")).toHaveCount(4);
      await field(page).fill("");
      await page.keyboard.type("ba");
      await expect(page.getByRole("option")).toHaveText(["Banana"]);
    });

    test("in a dialog, picking several clears the text, the filter and the highlight", async ({ page, visit }) => {
      await visit("combobox/InlineInDialog");
      await page.getByRole("button", { name: "Open dialog" }).click();
      await field(page).pressSequentially("ap");
      await expect(page.getByRole("option")).toHaveText(["Apple", "Apricot"]);
      await option(page, "Apple").click();
      await expect(field(page)).toHaveValue("");
      await expect(page.getByRole("option")).toHaveCount(4);
      await expect(field(page)).not.toHaveAttribute("aria-activedescendant");
      await field(page).pressSequentially("ch");
      await expect(page.getByRole("option")).toHaveText(["Cherry"]);
    });

    test("in a dialog, the highlight stays on what is picked, leaves with the focus and comes back with it", async ({ page, visit }) => {
      await visit("combobox/InlineInDialog");
      await page.getByRole("button", { name: "Open dialog" }).click();
      await field(page).press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(option(page, "Apple")).toHaveAttribute("aria-selected", "true");
      await expect(highlighted(page)).toHaveText("Apple");
      await page.getByRole("button", { name: "Close" }).focus();
      await expect(highlighted(page)).toHaveCount(0);
      await expect(field(page)).not.toHaveAttribute("aria-activedescendant");
      await field(page).focus();
      await expect(highlighted(page)).toHaveText("Apple");
    });
  });

  test.describe("Escape", () => {
    test("goes on to the page when there is nothing to show", async ({ page, visit, calls }) => {
      await visit("combobox/Nothing");
      await field(page).click();
      await page.keyboard.press("Escape");
      expect(await calls("escape")).toHaveLength(1);
    });

    test("stays when the list says that it is empty", async ({ page, visit, calls }) => {
      await visit("combobox/NothingSaid");
      await field(page).click();
      await expect(page.getByRole("status")).toHaveText("No results.");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("status")).toBeHidden();
      expect(await calls("escape")).toEqual([]);
    });

    test("closes first and clears after, each time", async ({ page, visit, calls }) => {
      await visit("combobox/Default");
      await field(page).press("Escape");
      await expect(field(page)).toHaveValue("");
      await page.keyboard.type("app");
      await option(page, "Apple").click();
      await page.keyboard.type("x");
      await page.keyboard.press("Escape");
      await expect(list(page)).toBeHidden();
      await expect(field(page)).toHaveValue("Apple");
      await page.keyboard.press("Escape");
      await expect(field(page)).toHaveValue("");
      expect(await calls("change")).toEqual([[null], ["Apple"], [null]]);
    });

    test("without a highlight chooses nothing", async ({ page, visit, calls }) => {
      await visit("combobox/Basic");
      await field(page).click();
      await page.keyboard.press("Escape");
      await expect(list(page)).toBeHidden();
      await expect(field(page)).toHaveValue("");
      expect(await calls("change")).toEqual([]);
    });
  });

  test.describe("values that are objects", () => {
    test("are compared, named and sent by the functions of the page", async ({ page, visit, calls }) => {
      await visit("combobox/Compared");
      const film = field(page, "Film");
      await expect(film).toHaveValue("My Neighbor Totoro");
      await film.click();
      await expect(option(page, "Film 2")).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Escape");
      expect(await sent(page, calls)).toEqual([["film", "film-2"]]);
      await film.fill("mono");
      await option(page, "Film 3").click();
      await expect(film).toHaveValue("Princess Mononoke");
      expect(await calls("change")).toEqual([[{ id: 3, english: "Princess Mononoke" }]]);
      expect(await sent(page, calls)).toEqual([["film", "film-3"]]);
      await film.click();
      await expect(page.getByRole("option")).toHaveCount(3);
      await film.fill("");
      await expect(page.locator("select")).toHaveValue("");
    });

    test("several: an equal one is taken away, not added", async ({ page, visit, calls }) => {
      await visit("combobox/ComparedMultiple");
      expect(await sent(page, calls)).toEqual([["film", "film-1"], ["film", "film-2"]]);
      await field(page, "Film").click();
      await option(page, "Film 1").click();
      await expect(option(page, "Film 1")).toHaveAttribute("aria-selected", "false");
      expect(await calls("change")).toEqual([[[{ id: 2, english: "My Neighbor Totoro" }]]]);
    });

    test("the trigger shows the name", async ({ page, visit }) => {
      await visit("combobox/ComparedPopup");
      await expect(field(page, "Film")).toHaveText("My Neighbor Totoro");
      await expect(field(page, "Film")).not.toHaveAttribute("data-placeholder");
      await field(page, "Film").click();
      await option(page, "Film 1").click();
      await expect(field(page, "Film")).toHaveText("Spirited Away");
    });
  });

  test("ComboboxValue writes what is picked", async ({ page, visit }) => {
    await visit("combobox/Values");
    const words = {
      function: "Canada",
      "function-none": "null",
      fixed: "Custom text",
      "fixed-node": "Bold and italic",
      label: "Label",
      "label-node": "Bold",
      "label-null": "x",
      none: "None",
      "none-in-group": "None",
      "none-without-label": "Choose",
      twice: "First",
      "in-group": "A",
      several: "Canada, United States",
      "several-nodes": "Bold, Italic",
      "several-raw": "serif, mono",
      number: "42",
      boolean: "true",
      placeholder: "Choose",
      "placeholder-node": "Choose",
    };
    for (const [id, text] of Object.entries(words)) await expect(page.getByTestId(id).getByRole("combobox").first()).toHaveText(text);
    for (const [id, tag] of [["function", "b"], ["fixed-node", "strong"], ["label-node", "strong"], ["several-nodes", "em"], ["placeholder-node", "em"]] as const)
      await expect(page.getByTestId(id).locator(`button ${tag}`)).toHaveCount(1);
    for (const id of ["none", "placeholder", "placeholder-node"]) await expect(page.getByTestId(id).getByRole("combobox").first()).toHaveAttribute("data-placeholder", "");
    for (const id of ["label", "several"]) await expect(page.getByTestId(id).getByRole("combobox").first()).not.toHaveAttribute("data-placeholder");
  });

  test("ComboboxValue writes nodes again after a choice", async ({ page, visit }) => {
    await visit("combobox/Values");
    const node = page.getByTestId("label-node").getByRole("combobox").first();
    await node.click();
    await page.getByRole("option", { name: "Italic" }).click();
    await expect(node.locator("em")).toHaveText("Italic");
    await expect(node.locator("strong")).toHaveCount(0);
  });

  test.describe("rows that change", () => {
    test("a list that is written again keeps the choice", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).click();
      await option(page, "Cherry").click();
      await expect(list(page)).toBeHidden();
      await page.locator("[role=listbox]").evaluate((element) => {
        const fresh = [...element.children].map((child) => {
          const copy = child.cloneNode(true) as HTMLElement;
          copy.ariaSelected = "false";
          return copy;
        });
        element.replaceChildren(...fresh);
      });
      await field(page).click();
      await expect(option(page, "Cherry")).toHaveAttribute("aria-selected", "true");
      await expect(highlighted(page)).toHaveText("Cherry");
    });
  });

  test.describe("names and attributes", () => {
    test("the root names its control, the content its popup", async ({ page, visit }) => {
      await visit("combobox/Named");
      await expect(field(page)).toHaveAttribute("id", "mine");
      await field(page).click();
      await expect(page.locator("#own-popup")).toBeVisible();
      await page.locator("[data-slot=input-group-button]").click();
      await expect(page.locator("#own-popup")).toBeHidden();
      await visit("combobox/PopupNamed");
      await expect(field(page)).toHaveAttribute("id", "mine");
      await expect(field(page)).toHaveAttribute("aria-controls", "own-popup");
      await field(page).click();
      await expect(page.getByRole("dialog")).toHaveAttribute("id", "own-popup");
      await field(page).click();
      await expect(page.getByRole("dialog")).toBeHidden();
    });

    test("the field that is sent has the autocomplete, the input has none and no name", async ({ page, visit }) => {
      await visit("combobox/AutoComplete");
      await expect(page.locator("select")).toHaveAttribute("autocomplete", "country-name");
      await expect(page.locator("select")).toHaveAttribute("name", "fruit");
      await expect(field(page)).toHaveAttribute("autocomplete", "off");
      await expect(field(page)).not.toHaveAttribute("name");
    });

    test("the trigger with the input in the popup", async ({ page, visit }) => {
      await visit("combobox/PopupRequired");
      const trigger = field(page);
      await expect(trigger).toHaveAttribute("aria-required", "true");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).toHaveJSProperty("tabIndex", 0);
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(trigger).toHaveAttribute("aria-controls", (await page.getByRole("dialog").getAttribute("id"))!);
      await expect(field(page, "Search")).not.toHaveAttribute("aria-required");
      await field(page, "Search").fill("zzz");
      await expect(trigger).toHaveAttribute("data-empty", "");
      await field(page, "Search").fill("");
      await expect(trigger).not.toHaveAttribute("data-empty");
      await visit("combobox/Required");
      await expect(page.locator("[data-slot=input-group-button]")).not.toHaveAttribute("aria-required");
    });

    test("data-popup-side tells the side while it is open", async ({ page, visit }) => {
      for (const [name, control] of [["Basic", "[role=combobox]"], ["Popup", "[data-slot=combobox-trigger]"]] as const) {
        await visit(`combobox/${name}`);
        await expect(page.locator(control)).not.toHaveAttribute("data-popup-side");
        await page.locator(control).click();
        await expect(page.locator(control)).toHaveAttribute("data-popup-side", "bottom");
        await page.keyboard.press("Escape");
        await expect(page.locator(control)).not.toHaveAttribute("data-popup-side");
      }
    });

    test("data-placeholder says that nothing is picked", async ({ page, visit }) => {
      for (const [name, some] of [["Popup", false], ["PopupDefault", true], ["PopupMultiple", false], ["PopupTwo", true]] as const) {
        await visit(`combobox/${name}`);
        if (some) await expect(field(page)).not.toHaveAttribute("data-placeholder");
        else await expect(field(page)).toHaveAttribute("data-placeholder", "");
      }
      await expect(field(page)).toHaveText("Cherry, Apple");
    });

    test("the input takes disabled itself", async ({ page, visit }) => {
      await visit("combobox/InputDisabled");
      await expect(field(page)).toBeDisabled();
      await expect(page.locator("[data-slot=input-group-button]")).toBeDisabled();
      await visit("combobox/NotReadOnly");
      await field(page).click();
      await expect(list(page)).toBeVisible();
      await page.keyboard.type("ch");
      await expect(field(page)).toHaveValue("ch");
    });
  });

  test.describe("the trigger", () => {
    test("disabled and read-only ones do not open", async ({ page, visit }) => {
      await visit("combobox/PopupDisabled");
      await expect(field(page)).toBeDisabled();
      await field(page).click({ force: true });
      await expect(page.getByRole("dialog")).toBeHidden();
      await visit("combobox/PopupReadOnly");
      await expect(field(page)).toHaveAttribute("aria-readonly", "true");
      await field(page).click();
      await field(page).press("ArrowDown");
      await page.keyboard.press("c");
      await expect(page.getByRole("dialog")).toBeHidden();
      await expect(field(page)).toHaveText("Choose");
    });

    test("ArrowDown and ArrowUp open it", async ({ page, visit }) => {
      await visit("combobox/Popup");
      for (const [key, name] of [["ArrowDown", "Apple"], ["ArrowUp", "Cherry"]] as const) {
        await field(page).press(key);
        await expect(field(page, "Search")).toBeFocused();
        await expect(highlighted(page)).toHaveText(name);
        await page.keyboard.press("Escape");
        await expect(field(page)).toBeFocused();
      }
      await page.keyboard.press("b");
      await expect(field(page)).toHaveText("Banana");
    });

    for (const [name, button] of [["Basic", "[data-slot=input-group-button]"], ["Popup", "[data-slot=combobox-trigger]"]] as const) {
      test(`press, drag to an item and release picks it (${name})`, async ({ page, visit, calls }) => {
        await visit(`combobox/${name}`);
        await page.locator(button).hover();
        await page.mouse.down();
        await expect(list(page)).toBeVisible();
        await settled(page);
        const box = (await option(page, "Banana").boundingBox())!;
        await page.mouse.move(box.x + 20, box.y + 5);
        await page.mouse.move(box.x + 24, box.y + 9);
        await expect(highlighted(page)).toHaveText("Banana");
        await page.mouse.up();
        await expect(list(page)).toBeHidden();
        expect(await calls("change")).toEqual([["Banana"]]);
      });

      test(`a release over an item that the pointer never moved over picks nothing (${name})`, async ({ page, visit, calls }) => {
        await visit(`combobox/${name}`);
        await page.locator(button).hover();
        await page.mouse.down();
        await option(page, "Banana").dispatchEvent("pointerup", { bubbles: true, pointerType: "mouse" });
        await page.mouse.up();
        expect(await calls("change")).toEqual([]);
      });
    }

    test("press, drag outside and release closes, near the trigger it stays", async ({ page, visit }) => {
      await visit("combobox/Popup");
      const box = (await field(page).boundingBox())!;
      await page.mouse.move(box.x + 5, box.y + 5);
      await page.mouse.down();
      await expect(list(page)).toBeVisible();
      await page.mouse.move(box.x + 5, box.y - 1);
      await page.mouse.up();
      await expect(list(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await page.mouse.move(box.x + 5, box.y + 5);
      await page.mouse.down();
      await page.mouse.move(1200, 700);
      await page.mouse.up();
      await expect(list(page)).toBeHidden();
    });

    test("a form without a choice points at it", async ({ page, visit, calls }) => {
      await visit("combobox/PopupRequired");
      expect(await sent(page, calls)).toBeUndefined();
      await expect(field(page)).toBeFocused();
      await field(page).click();
      await option(page, "Apple").click();
      expect(await sent(page, calls)).toEqual([["fruit", "Apple"]]);
    });

    test("the rows stay as they are while it closes, and the text is gone when it opens again", async ({ page, visit }) => {
      await visit("combobox/PopupMultiple");
      await field(page).click();
      await page.keyboard.type("ch");
      await page.keyboard.press("Escape");
      await expect(page.locator("[role=option]:not([hidden])")).toHaveCount(1);
      await field(page).click();
      await expect(field(page, "Search")).toHaveValue("");
      await expect(page.getByRole("option")).toHaveCount(4);
    });

    test("a refused choice keeps the text", async ({ page, visit, calls }) => {
      await visit("combobox/PopupRefused");
      await field(page).click();
      const told = await heard(page, "input");
      await page.keyboard.type("app");
      expect(await told()).toEqual(["a", "ap", "app"]);
      await option(page, "Apple").click();
      expect(await calls("change")).toEqual([[["Apple"]]]);
      await expect(field(page, "Search")).toHaveValue("app");
      expect(await told()).toHaveLength(3);
    });
  });

  test("a press beside the input closes", async ({ page, visit }) => {
    await visit("combobox/Around");
    await page.locator("[data-slot=input-group-button]").click();
    await expect(list(page)).toBeVisible();
    await page.getByTestId("pad").click({ position: { x: 4, y: 4 } });
    await expect(list(page)).toBeHidden();
  });

  test("the popup is as wide as the field and opens under it", async ({ page, visit }) => {
    await visit("combobox/Multiple");
    await field(page, "Fruits").click();
    await settled(page);
    const [from, to] = [(await page.locator("[data-slot=combobox-chips]").boundingBox())!, (await page.locator("[data-slot=combobox-content]").boundingBox())!];
    expect(Math.abs(to.width - from.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(to.x - from.x)).toBeLessThanOrEqual(1);
    expect(to.y).toBeGreaterThanOrEqual(from.y + from.height);
  });

  test("Home and End scroll a text that is longer than the input", async ({ page, visit }) => {
    await visit("combobox/Long");
    const scrolled = (): Promise<number> => field(page).evaluate((element) => element.scrollLeft);
    await field(page).focus();
    await page.keyboard.press("End");
    expect(await scrolled()).toBeGreaterThan(100);
    await page.keyboard.press("Home");
    expect(await scrolled()).toBe(0);
  });

  test("clearing with the button leaves the list open", async ({ page, visit }) => {
    await visit("combobox/Clear");
    await field(page).click();
    await expect(list(page)).toBeVisible();
    await page.locator("[data-slot=combobox-clear]").click();
    await expect(list(page)).toBeVisible();
    await expect(field(page)).toHaveValue("");
  });

  test.describe("onClick and links in an item", () => {
    test("onClick runs by pointer and by Enter, and refuses with preventDefault()", async ({ page, visit, calls }) => {
      await visit("combobox/Clicks");
      await field(page).click();
      await option(page, "Banana").click();
      await expect(list(page)).toBeVisible();
      expect(await calls("change")).toEqual([]);
      await option(page, "Apple").click();
      await expect(field(page)).toHaveValue("Apple");
      await field(page).press("ArrowDown");
      await page.keyboard.press("Enter");
      expect(await calls("click")).toEqual([["Banana"], ["Apple"], ["Apple"]]);
    });

    test("a link goes its way, a link in the page closes, an anchor without address chooses", async ({ page, visit, calls }) => {
      await visit("combobox/Clicks");
      await field(page).click();
      await page.getByRole("link", { name: "Page" }).click();
      await expect(list(page)).toBeVisible();
      await page.getByRole("link", { name: "Place" }).click();
      await expect(list(page)).toBeHidden();
      expect(await calls("change")).toEqual([]);
      await field(page).click();
      await option(page, "Plain").locator("a").click();
      await expect(list(page)).toBeHidden();
      expect(await calls("change")).toEqual([["Plain"]]);
    });
  });

  test.describe("what the browser fills in", () => {
    const fill = (page: Page, value: string, inputType?: string): Promise<void> =>
      field(page).evaluate(
        (element: HTMLInputElement, [text, type]) => {
          element.value = text!;
          element.dispatchEvent(type ? new InputEvent("input", { bubbles: true, inputType: type }) : new Event("input", { bubbles: true }));
        },
        [value, inputType],
      );

    for (const [name, type] of [["a plain event", undefined], ["insertReplacementText", "insertReplacementText"]] as const)
      test(`does not open or close, and all rows show after it (${name})`, async ({ page, visit }) => {
        await visit("combobox/Basic");
        await fill(page, "Cherry", type);
        await expect(list(page)).toBeHidden();
        await expect(page.locator("select")).toHaveValue("Cherry");
        await field(page).click();
        await expect(page.getByRole("option")).toHaveCount(4);
        await expect(option(page, "Cherry")).toHaveAttribute("aria-selected", "true");
      });

    test("the value counts before a name, and a row without a name is passed over", async ({ page, visit }) => {
      await visit("combobox/Overlap");
      await fill(page, "CA");
      await expect(page.locator("select")).toHaveValue("ca");
      await expect(field(page)).toHaveValue("ca");
      await fill(page, "canada");
      await expect(page.locator("select")).toHaveValue("ca");
    });

    test("an object is found by its value and by its name", async ({ page, visit, calls }) => {
      await visit("combobox/Objects");
      const type = (text: string): Promise<void> =>
        field(page, "Country").evaluate((element: HTMLInputElement, value) => {
          element.value = value;
          element.dispatchEvent(new Event("input", { bubbles: true }));
        }, text);
      await type("united-states");
      await expect(field(page, "Country")).toHaveValue("United States");
      await type("Canada");
      expect((await calls("change")).map(([value]) => (value as { code: string }).code)).toEqual(["us", "ca"]);
    });

    for (const name of ["Disabled", "ReadOnly"])
      test(`is not taken when ${name}`, async ({ page, visit, calls }) => {
        await visit(`combobox/${name}`);
        await page.locator("select").evaluate((element: HTMLSelectElement) => {
          element.value = "Cherry";
          element.dispatchEvent(new Event("change", { bubbles: true }));
        });
        await expect(page.locator("select")).toHaveValue("Banana");
        await expect(field(page)).toHaveValue("Banana");
        expect(await calls("change")).toEqual([]);
      });
  });

  test.describe("chips and presses", () => {
    test("a press on a chip focuses the input and opens, unless the page prevents it", async ({ page, visit, calls }) => {
      await visit("combobox/Multiple");
      await chip(page).click({ position: { x: 6, y: 6 } });
      await expect(field(page, "Fruits")).toBeFocused();
      await expect(list(page)).toBeVisible();
      await chip(page).click({ position: { x: 6, y: 6 } });
      await expect(list(page)).toBeVisible();
      await visit("combobox/ChipRefuse");
      await chip(page).click({ position: { x: 6, y: 6 } });
      expect(await calls("press")).toHaveLength(1);
      await expect(field(page, "Fruits")).not.toBeFocused();
      await expect(list(page)).toBeHidden();
      await visit("combobox/ChipsRefuse");
      const box = (await page.locator("[data-slot=combobox-chips]").boundingBox())!;
      await page.mouse.click(box.x + box.width - 3, box.y + 3);
      expect(await calls("press")).toHaveLength(1);
      await expect(field(page, "Fruits")).not.toBeFocused();
      await expect(list(page)).toBeHidden();
    });

    test("a right click on a chip does nothing", async ({ page, visit }) => {
      await visit("combobox/Multiple");
      await chip(page).dispatchEvent("contextmenu");
      await expect(chip(page)).toHaveCount(1);
      await expect(list(page)).toBeHidden();
    });

    test("the button of a chip neither opens nor closes the list, nor clicks the chip", async ({ page, visit, calls }) => {
      await visit("combobox/ChipClick");
      const remove = chip(page).getByRole("button");
      await expect(remove).toHaveAttribute("tabindex", "-1");
      await remove.click();
      await expect(chip(page)).toHaveCount(0);
      await expect(list(page)).toBeHidden();
      expect(await calls("chip")).toEqual([]);
      await field(page, "Fruits").click();
      await option(page, "Apple").click();
      await chip(page).getByRole("button").click();
      await expect(chip(page)).toHaveCount(0);
      await expect(list(page)).toBeVisible();
      await expect(field(page, "Fruits")).toBeFocused();
    });

    test("the button of a chip works by key, and not when read-only", async ({ page, visit, calls }) => {
      await visit("combobox/MultipleTwo");
      for (const [key, left] of [["Enter", ["Apple", "Banana"]], ["Space", ["Banana"]]] as const) {
        await chip(page).first().getByRole("button").focus();
        await page.keyboard.press(key);
        await expect(chip(page)).toHaveText([...left]);
      }
      expect(await calls("change")).toHaveLength(2);
      await visit("combobox/MultipleReadOnly");
      const remove = chip(page).getByRole("button");
      await remove.focus();
      await expect(remove).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(chip(page)).toHaveCount(1);
    });

    test("a chip that gets the focus closes the list", async ({ page, visit }) => {
      await visit("combobox/MultipleTwo");
      await field(page, "Fruits").click();
      await expect(list(page)).toBeVisible();
      await chip(page).first().focus();
      await expect(list(page)).toBeHidden();
      await expect(chip(page).first()).toBeFocused();
    });

    test("a disabled chip takes no focus and no key, a read-only one takes the focus alone", async ({ page, visit }) => {
      await visit("combobox/MultipleDisabled");
      await chip(page).click({ force: true, position: { x: 6, y: 6 } });
      await expect(chip(page)).not.toBeFocused();
      await chip(page).focus();
      for (const key of ["Delete", "ArrowRight"]) await page.keyboard.press(key);
      await expect(chip(page)).toHaveCount(1);
      await visit("combobox/MultipleReadOnly");
      await expect(chip(page)).toHaveAttribute("aria-readonly", "true");
      await chip(page).click({ position: { x: 6, y: 6 } });
      await expect(chip(page)).toBeFocused();
      await expect(list(page)).toBeHidden();
      for (const key of ["ArrowRight", "Delete", "Backspace"]) await page.keyboard.press(key);
      await expect(chip(page)).toBeFocused();
      await expect(chip(page)).toHaveCount(1);
      const box = (await page.locator("[data-slot=combobox-chips]").boundingBox())!;
      await page.mouse.click(box.x + box.width - 3, box.y + 3);
      await expect(field(page, "Fruits")).not.toBeFocused();
      await expect(list(page)).toBeHidden();
    });

    test("the arrows and Backspace go by the chips that are shown", async ({ page, visit, calls }) => {
      await visit("combobox/FewChips");
      const input = field(page, "Fruits");
      await expect(chip(page)).toHaveText(["Cherry", "Apple"]);
      await input.press("ArrowLeft");
      await expect(chip(page).filter({ hasText: "Apple" })).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(input).toBeFocused();
      await visit("combobox/NoChips");
      await input.click();
      await page.keyboard.press("Backspace");
      expect(await calls("change")).toEqual([[["Cherry", "Apple"]]]);
    });

    test("text that chose nothing goes away on closing", async ({ page, visit }) => {
      await visit("combobox/MultipleTwo");
      const input = field(page, "Fruits");
      await expect(input).toHaveValue("");
      const told = await heard(page, "input");
      await input.pressSequentially("ap");
      await page.keyboard.press("Escape");
      await expect(list(page)).toBeHidden();
      await expect(input).toHaveValue("");
      expect((await told()).at(-1)).toBe("");
    });

    test("the highlight stays on what Enter takes away, and ArrowDown goes on from there", async ({ page, visit }) => {
      await visit("combobox/MultipleTwo");
      await field(page, "Fruits").click();
      await option(page, "Apple").hover();
      await expect(highlighted(page)).toHaveText("Apple");
      await page.keyboard.press("Enter");
      await expect(option(page, "Apple")).toHaveAttribute("aria-selected", "false");
      await expect(highlighted(page)).toHaveText("Apple");
      await page.keyboard.press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Apricot");
      await page.keyboard.press("Enter");
      await expect(highlighted(page)).toHaveText("Apricot");
      await page.keyboard.press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Banana");
    });

    test("the highlight stays when the last one is taken away by the mouse", async ({ page, visit }) => {
      await visit("combobox/Multiple");
      await field(page, "Fruits").click();
      await option(page, "Banana").click();
      await expect(chip(page)).toHaveCount(0);
      await expect(highlighted(page)).toHaveText("Banana");
      await page.keyboard.press("ArrowDown");
      await expect(highlighted(page)).toHaveText("Cherry");
    });

    for (const [name, text] of [["MultipleTwo", ""], ["MultipleAuto", "ch"]] as const)
      test(`taking away the chip of the highlighted item clears the highlight (${name})`, async ({ page, visit }) => {
        await visit(`combobox/${name}`);
        const input = field(page, "Fruits");
        await input.click();
        if (text) {
          await option(page, "Cherry").click();
          await input.pressSequentially(text);
        } else await input.press("ArrowDown");
        await expect(highlighted(page)).toHaveText("Cherry");
        await chip(page).filter({ hasText: "Cherry" }).getByRole("button", { includeHidden: true }).click();
        await expect(highlighted(page)).toHaveCount(0);
        await expect(input).not.toHaveAttribute("aria-activedescendant");
      });
  });

  test("a pen opens at the press, as a mouse does", async ({ page, visit, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium lets a test press with a pen");
    await visit("combobox/Basic");
    const box = (await field(page).boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const at = { x: box.x + 20, y: box.y + box.height / 2, pointerType: "pen", button: "left", clickCount: 1 } as const;
    await session.send("Input.dispatchMouseEvent", { type: "mousePressed", ...at });
    await expect(list(page)).toBeVisible();
    await session.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...at });
    await settled(page);
    await expect(list(page)).toBeVisible();
  });

  test.describe("by touch", () => {
    test.use({ hasTouch: true });

    test("the input keeps the focus after a choice", async ({ page, visit }) => {
      await visit("combobox/Basic");
      await field(page).tap();
      await option(page, "Cherry").tap();
      await expect(field(page)).toHaveValue("Cherry");
      await expect(field(page)).toBeFocused();
    });

    for (const [name, locked] of [["Wide", true], ["Narrow", false]] as const)
      test(`a modal list ${locked ? "as wide as the screen locks" : "that is narrow leaves"} the scrolling (${name})`, async ({ page, visit }) => {
        await visit(`combobox/${name}`);
        await page.locator("[data-slot=input-group-button]").tap();
        await expect(list(page)).toBeVisible();
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY === "hidden")).toBe(locked);
      });
  });

  test("forwards props, class and style to every part", async ({ page, visit }) => {
    await visit("combobox/Parts");
    const roles = { input: "combobox", popup: "presentation", empty: "status", list: "listbox", group: "group", label: "presentation", item: "option", separator: "separator", chips: "toolbar", chip: null, "chips-input": "combobox", trigger: "combobox" };
    for (const [part, role] of Object.entries(roles)) {
      const one = page.getByTestId(part);
      await expect(one).toHaveAttribute("lang", "fr");
      if (part !== "input") await expect(one).toHaveClass(/(^| )custom( |$)/);
      await expect(one).toHaveCSS("color", "rgb(0, 128, 0)");
      if (role) await expect(one).toHaveAttribute("role", role);
    }
  });
});

test("ComboboxList takes a handler of the page", async ({ page, visit, calls }) => {
  await visit("combobox/ListHandler");
  await field(page).click();
  await option(page, "Banana").hover();
  await expect.poll(async () => (await calls("move")).length).toBeGreaterThan(0);
});

for (const [name, from] of [["Narrow", "opened by a press"], ["ModalFromStart", "open from the start"]] as const)
  test(`a modal list ${from} takes the press beside it`, async ({ page, visit }) => {
    await visit(`combobox/${name}`);
    if (name === "Narrow") await page.locator("[data-slot=input-group-button]").click();
    await expect(list(page)).toBeVisible();
    const beside = () => page.evaluate(() => document.elementFromPoint(innerWidth - 40, innerHeight - 40)?.hasAttribute("data-shield"));
    await expect.poll(beside).toBe(true);
    await page.mouse.click((await page.evaluate(() => innerWidth)) - 40, (await page.evaluate(() => innerHeight)) - 40);
    await expect(list(page)).toBeHidden();
    await expect.poll(beside).toBeFalsy();
  });

test("a list that is not modal lays no shield", async ({ page, visit }) => {
  await visit("combobox/Basic");
  await field(page).click();
  await expect(list(page)).toBeVisible();
  await expect(page.locator("[data-shield]")).toHaveCount(0);
});
