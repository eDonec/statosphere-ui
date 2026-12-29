import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const field = (page: Page, name = "Fruit"): Locator => page.getByRole("combobox", { name, exact: true });
const option = (page: Page, name: string): Locator => page.getByRole("option", { name, exact: true });
const list = (page: Page): Locator => page.getByRole("listbox");
const highlighted = (page: Page): Locator => page.locator("[role=option][data-highlighted]");
const chip = (page: Page): Locator => page.locator("[data-slot=combobox-chip]");
const sent = async (page: Page, calls: (name: string) => Promise<unknown[][]>): Promise<unknown> => {
  await page.getByRole("button", { name: "Send" }).click();
  return (await calls("submit")).at(-1)?.[0];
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

    test("disabled and read-only chips stay", async ({ page, visit, calls }) => {
      await visit("combobox/MultipleDisabled");
      await expect(chip(page)).toHaveAttribute("aria-disabled", "true");
      await expect(chip(page).getByRole("button")).toBeDisabled();
      expect(await sent(page, calls)).toEqual([]);
      await visit("combobox/MultipleReadOnly");
      await chip(page).getByRole("button").click();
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
});
