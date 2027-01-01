import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const list = (page: Page): Locator => page.getByRole("listbox");
const option = (page: Page, name: string): Locator => page.getByRole("option", { name, exact: true });
const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const said = (page: Page): Locator => page.locator("output");

const change = (element: Element): boolean => element.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));

const slowly = (page: Page) =>
  page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync("@keyframes slow { from { opacity: 0.2 } } [data-slot$=-content] { animation: slow 60s !important; transition: none !important }");
    document.adoptedStyleSheets.push(sheet);
    for (const popup of document.querySelectorAll(".cn-menu-translucent")) popup.classList.remove("cn-menu-translucent");
  });

test.describe("Select from the page", () => {
  const trigger = (page: Page): Locator => page.getByRole("combobox", { name: "Font" });

  test("shows the value, and follows it before the popup was ever open", async ({ page, visit }) => {
    await visit("controlled/SelectValues");
    await expect(trigger(page)).toHaveText("Serif");
    await button(page, "Mono").click();
    await expect(trigger(page)).toHaveText("Monospace");
    await trigger(page).click();
    await expect(option(page, "Monospace")).toHaveAttribute("aria-selected", "true");
    await expect(option(page, "Serif")).toHaveAttribute("aria-selected", "false");
  });

  test("reports a choice once, and the page takes it", async ({ page, visit, calls }) => {
    await visit("controlled/SelectValues");
    await trigger(page).click();
    await option(page, "Sans-serif").click();
    await expect(said(page)).toHaveText("sans");
    await expect(trigger(page)).toHaveText("Sans-serif");
    await expect(list(page)).toHaveCount(0);
    expect(await calls("value")).toEqual([["sans"]]);
  });

  test("null empties it, and nothing is selected", async ({ page, visit, calls }) => {
    await visit("controlled/SelectValues");
    await button(page, "None").click();
    await expect(trigger(page)).toHaveText("Choose");
    await expect(trigger(page)).toHaveAttribute("data-placeholder", "");
    await trigger(page).click();
    await expect(page.locator("[role=option][aria-selected=true]")).toHaveCount(0);
    expect(await calls("value")).toEqual([]);
  });

  test("keeps the value when the page does not take the choice", async ({ page, visit, calls }) => {
    await visit("controlled/SelectFixed");
    await trigger(page).click();
    await option(page, "Monospace").click();
    expect(await calls("value")).toEqual([["mono"]]);
    await expect(trigger(page)).toHaveText("Sans-serif");
    await button(page, "Serif").click();
    await expect(trigger(page)).toHaveText("Serif");
  });

  test("open follows the page and reports what the reader asks for", async ({ page, visit, calls }) => {
    await visit("controlled/SelectOpen");
    await button(page, "Toggle").click();
    await expect(list(page)).toBeVisible();
    expect(await calls("open")).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(list(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("closed");
    await trigger(page).click();
    await expect(list(page)).toBeVisible();
    await expect(said(page)).toHaveText("open");
    expect(await calls("open")).toEqual([[false], [true]]);
  });

  test("open on the first render, with its value selected", async ({ page, visit }) => {
    await visit("controlled/SelectBegins");
    await expect(list(page)).toBeVisible();
    await expect(option(page, "Monospace")).toHaveAttribute("aria-selected", "true");
    await option(page, "Serif").click();
    await expect(list(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("closed");
    await expect(trigger(page)).toHaveText("serif");
  });

  test("without state it reports opening and closing once each", async ({ page, visit, calls }) => {
    await visit("controlled/SelectReports");
    await trigger(page).click();
    await expect(list(page)).toBeVisible();
    expect(await calls("open")).toEqual([[true]]);
    await option(page, "Serif").click();
    await expect(list(page)).toHaveCount(0);
    expect(await calls("open")).toEqual([[true], [false]]);
    expect(await calls("value")).toEqual([["serif"]]);
  });

  test("preventDefault() keeps it closed", async ({ page, visit, calls }) => {
    await visit("controlled/SelectRefuses");
    await trigger(page).click();
    await expect.poll(() => calls("open")).toEqual([[true]]);
    await expect(list(page)).toHaveCount(0);
    await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("disabled follows the page", async ({ page, visit }) => {
    await visit("controlled/SelectDisabled");
    await expect(trigger(page)).toBeDisabled();
    await button(page, "Toggle").click();
    await expect(trigger(page)).toBeEnabled();
    await trigger(page).click();
    await expect(list(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await button(page, "Toggle").click();
    await expect(trigger(page)).toBeDisabled();
  });

  test("several values follow the page, also while it is open", async ({ page, visit, calls }) => {
    await visit("controlled/SelectSeveral");
    await trigger(page).click();
    await option(page, "Serif").click();
    await expect(said(page)).toHaveText("sans serif");
    expect(await calls("value")).toEqual([[["sans", "serif"]]]);
    await button(page, "Two").evaluate(change);
    await expect(option(page, "Sans-serif")).toHaveAttribute("aria-selected", "false");
    await expect(option(page, "Serif")).toHaveAttribute("aria-selected", "true");
    await expect(option(page, "Monospace")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Escape");
    await expect(trigger(page)).toHaveText("Serif, Monospace");
  });

  test("a press outside and Escape do not close what the page holds open, and are reported once each", async ({ page, visit, calls }) => {
    await visit("controlled/SelectHeld");
    await expect(list(page)).toBeVisible();
    await settled(page);
    await page.mouse.click(900, 600);
    await expect.poll(() => calls("open")).toEqual([[false]]);
    await settled(page);
    await expect(list(page)).toBeVisible();
    await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect.poll(() => calls("open")).toEqual([[false], [false]]);
    await settled(page);
    await expect(list(page)).toBeVisible();
    await button(page, "Close").evaluate(change);
    await expect(list(page)).toHaveCount(0);
    expect(await calls("open")).toEqual([[false], [false]]);
  });

  test("opened by the page inside a popover it gives the focus back to what opened it", async ({ page, visit }) => {
    await visit("controlled/SelectInPopover");
    await expect(page.getByTestId("popover")).toBeVisible();
    await button(page, "Open select").focus();
    await page.keyboard.press("Enter");
    await expect(list(page)).toBeVisible();
    await option(page, "Serif").click();
    await expect(list(page)).toHaveCount(0);
    await expect(button(page, "Open select")).toBeFocused();
    await expect(page.getByTestId("popover")).toBeVisible();
  });

  test("inside a popover the focus is back before the list has told that it closed", async ({ page, visit }) => {
    await visit("controlled/SelectInPopover");
    await button(page, "Open select").focus();
    await page.keyboard.press("Enter");
    await expect(list(page)).toBeVisible();
    await page.evaluate(() => {
      const note = (event: Event): void => {
        if ((event as ToggleEvent).newState === "closed") Object.assign(window, { focused: document.activeElement?.textContent });
      };
      document.addEventListener("toggle", note, true);
    });
    await option(page, "Serif").click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { focused?: string }).focused)).toBe("Open select");
  });

  test("reports the end of opening and closing, and nothing at the start", async ({ page, visit, calls }) => {
    await visit("controlled/SelectComplete");
    expect(await calls("done")).toEqual([]);
    await trigger(page).click();
    await expect.poll(() => calls("done")).toEqual([[true]]);
    await page.keyboard.press("Escape");
    await expect.poll(() => calls("done")).toEqual([[true], [false]]);
  });

  test("reports the end of opening after the animation", async ({ page, visit, calls }) => {
    await visit("controlled/SelectComplete");
    await slowly(page);
    await trigger(page).click();
    await expect.poll(() => page.evaluate(() => document.getAnimations().some((one) => (one as CSSAnimation).animationName === "slow"))).toBe(true);
    expect(await calls("done")).toEqual([]);
    await page.evaluate(() => document.getAnimations().forEach((one) => one.finish()));
    await expect.poll(() => calls("done")).toEqual([[true]]);
  });
});

test.describe("Combobox from the page", () => {
  const field = (page: Page): Locator => page.getByRole("combobox", { name: "Fruit", exact: true });

  test("the text comes from the first value and follows it", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxValues");
    await expect(field(page)).toHaveValue("Apple");
    await button(page, "Cherry").click();
    await expect(field(page)).toHaveValue("Cherry");
    await field(page).click();
    await expect(option(page, "Cherry")).toHaveAttribute("aria-selected", "true");
    await option(page, "Banana").click();
    await expect(said(page)).toHaveText("Banana");
    await expect(field(page)).toHaveValue("Banana");
    expect(await calls("value")).toEqual([["Banana"]]);
    await button(page, "None").click();
    await expect(field(page)).toHaveValue("");
  });

  test("the caret stays where a letter was put in the middle of the text of the page", async ({ page, visit }) => {
    await visit("controlled/ComboboxText");
    await field(page).click();
    await page.keyboard.type("abcd");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.type("X");
    await expect(field(page)).toHaveValue("abXcd");
    await expect(said(page)).toHaveText("abXcd");
    expect(await field(page).evaluate((input: HTMLInputElement) => input.selectionStart)).toBe(3);
  });

  test("the text of the page filters", async ({ page, visit }) => {
    await visit("controlled/ComboboxText");
    await button(page, "Ban").click();
    await expect(field(page)).toHaveValue("Ban");
    await field(page).click();
    await expect(option(page, "Banana")).toBeVisible();
    await expect(page.getByRole("option")).toHaveCount(1);
  });

  test("open follows the page and reports what the reader asks for", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxOpen");
    await field(page).click();
    await expect(list(page)).toBeVisible();
    await expect(said(page)).toHaveText("open");
    await option(page, "Apple").click();
    await expect(list(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("closed");
    expect(await calls("open")).toEqual([[true], [false]]);
    await button(page, "Toggle").click();
    await expect(list(page)).toBeVisible();
  });

  test("a choice does not close what the page holds open", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxStays");
    await expect(list(page)).toBeVisible();
    await option(page, "Apple").click();
    expect(await calls("value")).toEqual([["Apple"]]);
    expect(await calls("open")).toEqual([[false]]);
    await expect(list(page)).toBeVisible();
    await page.getByRole("button", { name: "Close", exact: true, includeHidden: true }).evaluate(change);
    await expect(list(page)).toHaveCount(0);
  });

  test("open={false} wins over defaultOpen", async ({ page, visit }) => {
    await visit("controlled/ComboboxShut");
    await expect(list(page)).toHaveCount(0);
    await button(page, "Open it").click();
    await expect(list(page)).toBeVisible();
  });

  test("several values can be emptied by the page", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxSeveral");
    const chips = page.locator("[data-slot=combobox-chip]");
    await expect(chips).toHaveText(["Apple"]);
    await page.getByRole("combobox", { name: "Fruits" }).click();
    await option(page, "Banana").click();
    await expect(chips).toHaveText(["Apple", "Banana"]);
    expect(await calls("value")).toEqual([[["Apple", "Banana"]]]);
    await page.getByRole("button", { name: "None", exact: true, includeHidden: true }).evaluate(change);
    await expect(chips).toHaveCount(0);
    await expect(page.locator("[role=option][aria-selected=true]")).toHaveCount(0);
  });

  test("without state it reports each thing once", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxReports");
    await field(page).click();
    await page.keyboard.type("b");
    await expect(page.getByRole("option")).toHaveCount(1);
    await option(page, "Banana").click();
    await expect(list(page)).toHaveCount(0);
    expect(await calls("open")).toEqual([[true], [false]]);
    expect(await calls("value")).toEqual([["Banana"]]);
    expect(await calls("input")).toEqual([["b"], ["Banana"]]);
  });

  test("reports the end of opening and closing, and nothing at the start", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxComplete");
    expect(await calls("done")).toEqual([]);
    await field(page).click();
    await expect.poll(() => calls("done")).toEqual([[true]]);
    await page.keyboard.press("Escape");
    await expect.poll(() => calls("done")).toEqual([[true], [false]]);
  });

  test("reports the end of opening after the animation", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxComplete");
    await slowly(page);
    await field(page).click();
    await expect.poll(() => page.evaluate(() => document.getAnimations().some((one) => (one as CSSAnimation).animationName === "slow"))).toBe(true);
    expect(await calls("done")).toEqual([]);
    await page.evaluate(() => document.getAnimations().forEach((one) => one.finish()));
    await expect.poll(() => calls("done")).toEqual([[true]]);
  });

  test("the text of the page wins over that of the value", async ({ page, visit }) => {
    await visit("controlled/ComboboxBoth");
    await expect(field(page)).toHaveValue("x");
    await button(page, "Banana").click();
    await expect(field(page)).toHaveValue("x");
  });

  test("a value that is in no list shows its own label", async ({ page, visit }) => {
    await visit("controlled/ComboboxUnknown");
    await expect(page.getByRole("combobox")).toHaveValue("Japan");
  });

  test("a value that is in no list shows its own label when the page gives it again", async ({ page, visit }) => {
    await visit("controlled/ComboboxUnknownAgain");
    for (const label of ["Japan", "Canada", "Japan"]) {
      await expect(page.getByRole("combobox")).toHaveValue(label);
      await button(page, "Other").click();
    }
    await visit("controlled/SelectUnknownAgain");
    for (const label of ["Japan", "Canada", "Japan"]) {
      await expect(page.getByRole("combobox")).toHaveText(label);
      await button(page, "Other").click();
    }
  });

  test("a value from the page that is in no list is written and sent as Base UI does", async ({ page, visit, calls }) => {
    const strangers = [["Japan", "jp"], ["no", '{"value":"no"}'], ['{"code":"PE"}', '{"code":"PE"}'], ['{"code":"CL"}', '{"code":"CL"}'], ["7", "7"], ["", ""], ["Japan", "jp"]] as const;
    for (const name of ["SelectStrangers", "ComboboxStrangers"]) {
      await visit(`controlled/${name}`);
      const shown = page.getByRole("combobox");
      for (const [at, [text, sent]] of strangers.entries()) {
        if (name === "SelectStrangers") await expect(shown).toHaveText(text);
        else await expect(shown).toHaveValue(text);
        await button(page, "Send").click();
        expect((await calls("submit"))[at]).toEqual([[sent]]);
        await button(page, "Other").click();
      }
    }
    await visit("controlled/SelectSeveralStrangers");
    await button(page, "Other").click();
    await expect(page.getByRole("combobox")).toHaveText('{"code":"PE"}, {"code":"CL"}');
    await button(page, "Send").click();
    expect(await calls("submit")).toEqual([[['{"code":"PE"}', '{"code":"CL"}']]]);
  });

  test("a value from the page that is in no list is named by the functions of the page", async ({ page, visit, calls }) => {
    for (const name of ["SelectNamedStranger", "ComboboxNamedStranger"]) {
      await visit(`controlled/${name}`);
      await button(page, "Other").click();
      if (name === "SelectNamedStranger") await expect(page.getByRole("combobox")).toHaveText("Peru");
      else await expect(page.getByRole("combobox")).toHaveValue("Peru");
      await button(page, "Send").click();
      expect(await calls("submit")).toEqual([[["PE"]]]);
    }
  });

  test("goes with the form that `form` names, one value or several", async ({ page, visit, calls }) => {
    await visit("controlled/ComboboxForms");
    await button(page, "Send").click();
    expect(await calls("submit")).toEqual([[[["country", "US"]]]]);
    await visit("controlled/ComboboxFormsSeveral");
    await button(page, "Send").click();
    expect((await calls("submit")).at(-1)).toEqual([[["country", "US"], ["country", "CA"]]]);
  });

  test("the limit follows the page", async ({ page, visit }) => {
    await visit("controlled/ComboboxLimit");
    await expect(page.getByRole("option")).toHaveText(["apple", "banana"]);
    await page.getByRole("button", { name: "Three", exact: true, includeHidden: true }).evaluate(change);
    await expect(page.getByRole("option")).toHaveText(["apple", "banana", "cherry"]);
  });
});

test("letters typed on a closed Select go on from the value that the page gave", async ({ page, visit }) => {
  await visit("controlled/SelectTyped");
  const control = page.getByRole("combobox", { name: "Animal" });
  await expect(control).toContainText("dog");
  await page.getByRole("button", { name: "Set car" }).click();
  await expect(control).toContainText("car");
  await control.focus();
  await page.keyboard.press("c");
  await expect(control).toContainText("cat");
  await page.keyboard.press("a");
  await expect(control).toContainText("cat");
});

test("a Combobox of several values empties its text after a choice while filtering", async ({ page, visit, calls }) => {
  await visit("controlled/ComboboxManyTyped");
  const control = page.getByRole("combobox", { name: "Fruit" });
  await control.click();
  await page.keyboard.type("ban");
  await page.getByRole("option", { name: "Banana" }).click();
  await expect(control).toHaveValue("");
  expect(await calls("value")).toEqual([[["Banana"]]]);
});

test("a Combobox with an empty list from the page leaves the scrolling of the page alone", async ({ page, visit }) => {
  await visit("controlled/ComboboxManyNone");
  const locked = () => page.evaluate(() => [document.documentElement, document.body].some((element) => getComputedStyle(element).overflowY === "hidden"));
  await page.getByRole("button", { name: "Clicks" }).click();
  await expect(page.getByRole("button", { name: "Clicks 1" })).toBeVisible();
  expect(await locked()).toBe(false);
  await page.getByRole("combobox", { name: "Fruit" }).click();
  await expect(page.getByRole("option", { name: "Apple" })).toBeVisible();
  expect(await locked()).toBe(false);
});
