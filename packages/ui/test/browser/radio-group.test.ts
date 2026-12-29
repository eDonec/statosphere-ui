import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const radio = (page: Page, name: string) => page.getByRole("radio", { name, exact: true });
const submit = (page: Page) => page.getByRole("button", { name: "Submit" }).click();

test.describe("RadioGroup", () => {
  test("Base UI component API > forwards attributes, `style` and `class`", async ({ page, visit }) => {
    await visit("radio-group/Forwards");
    for (const id of ["root", "item"]) {
      const part = page.getByTestId(id);
      await expect(part).toHaveAttribute("lang", "fr");
      await expect(part).toHaveAttribute("data-foobar", "given");
      await expect(part).toHaveAttribute("style", /color:\s*green/);
      await expect(part).toHaveClass(/(^| )test-class( |$)/);
    }
  });

  test("extra props > can override the built-in attributes", async ({ page, visit }) => {
    await visit("radio-group/Role");
    await expect(page.getByTestId("group")).toHaveAttribute("role", "switch");
  });

  test("prop: id > is forwarded to the root element", async ({ page, visit }) => {
    await visit("radio-group/Id");
    await expect(page.getByRole("radiogroup")).toHaveAttribute("id", "group-id");
  });

  test("prop: onValueChange > should call onValueChange when an item is clicked", async ({ page, visit, calls }) => {
    await visit("radio-group/Changes");
    await radio(page, "a").click();
    expect(await calls("change")).toEqual([["a", false]]);
    await radio(page, "a").click();
    expect(await calls("change")).toHaveLength(1);
  });

  test("prop: onValueChange > should report keyboard modifier event properties when calling onCheckedChange", async ({ page, visit, calls }) => {
    await visit("radio-group/Changes");
    await radio(page, "a").click({ modifiers: ["Shift"] });
    expect(await calls("change")).toEqual([["a", true]]);
  });

  test("prop: onValueChange > should select an item with Space on keyup", async ({ page, visit, calls }) => {
    await visit("radio-group/Changes");
    await radio(page, "a").focus();
    await page.keyboard.down("Space");
    expect(await calls("change")).toEqual([]);
    await page.keyboard.up("Space");
    expect(await calls("change")).toEqual([["a", false]]);
  });

  test("prop: onValueChange > does not change state when canceled via a root click", async ({ page, visit }) => {
    await visit("radio-group/Cancels");
    await radio(page, "a").click();
    await expect(radio(page, "a")).not.toBeChecked();
    await expect(page.locator("input:checked")).toHaveCount(0);
  });

  test("prop: onValueChange > does not change state when canceled via arrow key navigation", async ({ page, visit }) => {
    await visit("radio-group/Cancels");
    await radio(page, "a").focus();
    await page.keyboard.press("ArrowDown");
    await expect(radio(page, "b")).toBeFocused();
    await expect(radio(page, "a")).not.toBeChecked();
    await expect(radio(page, "b")).not.toBeChecked();
  });

  test("prop: disabled > disables the group and its items", async ({ page, visit }) => {
    await visit("radio-group/Disabled");
    await expect(page.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
    await expect(radio(page, "a")).toBeDisabled();
    await expect(radio(page, "a")).toHaveAttribute("disabled");
  });

  test("prop: disabled > should not have the aria attribute when `disabled` is not set", async ({ page, visit }) => {
    await visit("radio-group/Empty");
    await expect(page.getByRole("radiogroup")).not.toHaveAttribute("aria-disabled");
  });

  test("prop: disabled > should not change its state when clicked", async ({ page, visit }) => {
    await visit("radio-group/Disabled");
    const last = page.getByRole("radio").last();
    await expect(last).not.toBeChecked();
    await last.click({ force: true });
    await last.evaluate((input: HTMLInputElement) => input.click());
    await expect(last).not.toBeChecked();
  });

  test("a disabled item is disabled alone", async ({ page, visit }) => {
    await visit("radio-group/DisabledItem");
    await expect(radio(page, "a")).toBeDisabled();
    await expect(radio(page, "b")).toBeEnabled();
    await page.keyboard.press("Tab");
    await expect(radio(page, "b")).toBeFocused();
  });

  test("prop: readOnly > should have the `aria-readonly` attribute", async ({ page, visit }) => {
    await visit("radio-group/ReadOnly");
    await expect(page.getByRole("radiogroup")).toHaveAttribute("aria-readonly", "true");
  });

  test("prop: readOnly > should not have the aria attribute when `readOnly` is not set", async ({ page, visit }) => {
    await visit("radio-group/Empty");
    await expect(page.getByRole("radiogroup")).not.toHaveAttribute("aria-readonly");
  });

  test("prop: readOnly > should not change its state when clicked", async ({ page, visit }) => {
    await visit("radio-group/ReadOnly");
    for (const item of await page.getByRole("radio").all()) {
      await item.click();
      await expect(item).not.toBeChecked();
    }
    await page.keyboard.press("ArrowUp");
    await expect(page.locator("input:checked")).toHaveCount(0);
  });

  test("should update its state if the underlying input is toggled", async ({ page, visit }) => {
    await visit("radio-group/EmptyValue");
    await page.locator("input").first().evaluate((input: HTMLInputElement) => input.click());
    await expect(radio(page, "none")).toBeChecked();
  });

  test("should place the states on the root and the items", async ({ page, visit }) => {
    await visit("radio-group/Hooks");
    const root = page.getByRole("radiogroup");
    for (const name of ["disabled", "readonly", "required"]) await expect(root).toHaveAttribute(`aria-${name}`, "true");
    await expect(radio(page, "1")).toBeChecked();
    await expect(radio(page, "1")).toBeDisabled();
    await expect(radio(page, "1")).toHaveJSProperty("required", true);
  });

  test("should set the name attribute on each radio input", async ({ page, visit }) => {
    await visit("radio-group/Named");
    await expect(radio(page, "a")).toHaveAttribute("name", "radio-group");
    await expect(radio(page, "a")).toHaveAttribute("value", "a");
  });

  test("should return null in form data when no radio is selected", async ({ page, visit, calls }) => {
    await visit("radio-group/InForm");
    expect(await page.getByTestId("form").evaluate((form: HTMLFormElement) => new FormData(form).get("field"))).toBeNull();
    await submit(page);
    expect(await calls("submit")).toEqual([[[], "submit"]]);
  });

  test("should include selected radio value in form data", async ({ page, visit, calls }) => {
    await visit("radio-group/InForm");
    await radio(page, "a").click();
    await submit(page);
    expect(await calls("submit")).toEqual([[["a"], "submit"]]);
  });

  test("a group without a name submits nothing", async ({ page, visit }) => {
    await visit("radio-group/InFormUnnamed");
    expect(await page.getByTestId("form").evaluate((form: HTMLFormElement) => [...new FormData(form).keys()])).toEqual([]);
    await radio(page, "c").click();
    await expect(radio(page, "b")).not.toBeChecked();
  });

  test("should automatically select radio upon navigation", async ({ page, visit }) => {
    await visit("radio-group/Plain");
    await radio(page, "a").focus();
    await expect(radio(page, "a")).not.toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(radio(page, "a")).not.toBeChecked();
    await expect(radio(page, "b")).toBeFocused();
    await expect(radio(page, "b")).toBeChecked();
  });

  for (const [direction, next, previous, name] of [
    ["ltr", "ArrowRight", "ArrowLeft", "Between"],
    ["rtl", "ArrowLeft", "ArrowRight", "BetweenRtl"],
  ] as const) {
    test(`should manage arrow key navigation > ${direction} > ${direction}`, async ({ page, visit }) => {
      await visit(`radio-group/${name}`);
      const press = async (key: string, on: string) => {
        await page.keyboard.press(key);
        await expect(radio(page, on)).toBeFocused();
      };
      await radio(page, "a").focus();
      await press("ArrowDown", "b");
      await press("ArrowDown", "c");
      await press("ArrowDown", "a");
      await press("ArrowUp", "c");
      await press("ArrowUp", "b");
      await press("ArrowUp", "a");
      await press(previous, "c");
      await press(next, "a");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("button", { name: "After" })).toBeFocused();
      await press("Shift+Tab", "a");
      await press(previous, "c");
      await page.keyboard.press("Shift+Tab");
      await expect(page.getByRole("button", { name: "Before" })).toBeFocused();
      await press("Tab", "c");
    });

    test(`should manage arrow key navigation > ${direction} > modifier keys > when Shift is pressed arrow keys move focus normally`, async ({ page, visit }) => {
      await visit(`radio-group/${name}`);
      await page.getByRole("button", { name: "Before" }).focus();
      await page.keyboard.press("Tab");
      await expect(radio(page, "a")).toBeFocused();
      await page.keyboard.press(`Shift+${next}`);
      await expect(radio(page, "b")).toBeFocused();
      await page.keyboard.press("Shift+ArrowDown");
      await expect(radio(page, "c")).toBeFocused();
    });
  }

  test("style hooks > shows which item is checked", async ({ page, visit }) => {
    await visit("radio-group/Plain");
    const marks = () => page.getByRole("radio").evaluateAll((items) => items.map((item) => getComputedStyle(item, "::before").display !== "none"));
    expect(await marks()).toEqual([false, false, false]);
    await radio(page, "a").click();
    expect(await marks()).toEqual([true, false, false]);
    await radio(page, "b").click();
    expect(await marks()).toEqual([false, true, false]);
    await radio(page, "a").click();
    expect(await marks()).toEqual([true, false, false]);
  });

  test("does not forward `value` prop", async ({ page, visit }) => {
    await visit("radio-group/Valued");
    await expect(page.getByTestId("group")).not.toHaveAttribute("value");
  });

  test("takes an empty value", async ({ page, visit }) => {
    await visit("radio-group/EmptyValue");
    await radio(page, "none").click();
    await expect(radio(page, "none")).toBeChecked();
    await radio(page, "a").click();
    await expect(radio(page, "none")).not.toBeChecked();
  });

  test("Tab goes to the selected item first", async ({ page, visit }) => {
    await visit("radio-group/Chosen");
    await page.keyboard.press("Tab");
    await expect(radio(page, "b")).toBeFocused();
  });

  for (const [title, name] of [
    ["implicitly", "LabelsWrapping"],
    ["explicitly", "LabelsLinked"],
  ])
    test(`with native <label> > associates ${title}`, async ({ page, visit, calls }) => {
      await visit(`radio-group/${name}`);
      await page.getByText("Apple").click();
      expect(await calls("change")).toEqual([["apple"]]);
      await page.getByText("Banana").click();
      expect(await calls("change")).toEqual([["apple"], ["banana"]]);
    });

  test("an item is named by a sibling label, also when its id changes", async ({ page, visit }) => {
    await visit("radio-group/LabelMoves");
    await expect(page.getByRole("radio")).toHaveAccessibleName("Label A");
    await page.getByRole("button", { name: "Move" }).click();
    await expect(page.getByRole("radio")).toHaveAccessibleName("Label B");
  });

  test("a controlled value follows its owner", async ({ page, visit }) => {
    await visit("radio-group/Controlled");
    await expect(radio(page, "a")).toBeChecked();
    await radio(page, "b").click();
    await expect(radio(page, "b")).toBeChecked();
    await expect(page.getByRole("status")).toHaveText("b");
    await page.getByRole("button", { name: "Choose c" }).click();
    await expect(radio(page, "c")).toBeChecked();
    await expect(radio(page, "b")).not.toBeChecked();
  });

  test("Form > submits to an external form when `form` is provided", async ({ page, visit, calls }) => {
    await visit("radio-group/ExternalForm");
    await submit(page);
    expect(await calls("submit")).toEqual([[["b"], "submit"]]);
  });

  test("Form > triggers native HTML validation on submit and clears it when a value is selected", async ({ page, visit, calls }) => {
    await visit("radio-group/InFormRequired");
    await submit(page);
    expect(await calls("submit")).toEqual([]);
    await expect(radio(page, "a")).toBeFocused();
    for (const name of ["a", "b", "c"]) await expect(radio(page, name)).toHaveJSProperty("validity.valueMissing", true);
    await radio(page, "a").press("ArrowDown");
    await expect(radio(page, "b")).toBeChecked();
    for (const name of ["a", "b", "c"]) await expect(radio(page, name)).toHaveJSProperty("validity.valid", true);
    await submit(page);
    expect(await calls("submit")).toEqual([[["b"], "submit"]]);
  });

  test("Form > excludes an initially disabled selected radio to match native form data", async ({ page, visit, calls }) => {
    await visit("radio-group/InFormDisabledChosen");
    await submit(page);
    expect(await calls("submit")).toEqual([[[], "submit"]]);
  });

  test("Form > excludes a selected radio while it is disabled and includes it again", async ({ page, visit, calls }) => {
    await visit("radio-group/InFormToggledItem");
    const toggle = page.getByRole("button", { name: "Toggle disabled" });
    await toggle.click();
    await submit(page);
    await toggle.click();
    await submit(page);
    expect((await calls("submit")).map(([values]) => values)).toEqual([[], ["a"]]);
  });

  test("Form > focuses the first enabled radio when all radios start disabled", async ({ page, visit, calls }) => {
    await visit("radio-group/InFormAllDisabled");
    await page.getByRole("button", { name: "Enable" }).click();
    await expect(page.getByTestId("a")).toBeEnabled();
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page.getByTestId("a")).toBeFocused();
    expect(await calls("submit")).toEqual([]);
  });

  test("a reset brings the first value back", async ({ page, visit }) => {
    await visit("radio-group/InFormDefault");
    await radio(page, "c").click();
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(radio(page, "b")).toBeChecked();
    await radio(page, "c").click();
    await expect(radio(page, "c")).toBeChecked();
  });
});
