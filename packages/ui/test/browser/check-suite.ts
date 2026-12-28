import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

export const checks = (component: string, file: string, role: "checkbox" | "switch") => {
  const other = role === "checkbox" ? "switch" : "checkbox";
  const boxOf = (page: Page) => page.getByRole(role, { name: "Box" });
  const submit = (page: Page) => page.getByRole("button", { name: "Submit" }).click();

  const starts = async (page: Page, visit: (path: string) => Promise<void>, name: string) => {
    await visit(`${file}/${name}`);
    await expect(boxOf(page)).not.toBeChecked();
    return boxOf(page);
  };

  test.describe(component, () => {
    test(role === "checkbox" ? "extra props > can override the built-in attributes" : "extra props > should override the built-in attributes", async ({ page, visit }) => {
      await visit(`${file}/Role`);
      await expect(page.getByTestId("box")).toHaveAttribute("role", other);
    });

    test("interactions > should change its state when clicked", async ({ page, visit }) => {
      const box = await starts(page, visit, "Plain");
      await box.click();
      await expect(box).toBeChecked();
      await box.click();
      await expect(box).not.toBeChecked();
    });

    test("interactions > should update its state when changed from outside", async ({ page, visit }) => {
      const box = await starts(page, visit, "Outside");
      const toggle = page.getByRole("button", { name: "Toggle" });
      await toggle.click();
      await expect(box).toBeChecked();
      await toggle.click();
      await expect(box).not.toBeChecked();
    });

    test("a controlled value that its owner does not change stays", async ({ page, visit }) => {
      const box = await starts(page, visit, "Outside");
      await box.click();
      await expect(box).not.toBeChecked();
      await page.getByRole("button", { name: "Toggle" }).click();
      await expect(box).toBeChecked();
      await box.click();
      await expect(box).toBeChecked();
    });

    test("a controlled value follows its owner", async ({ page, visit }) => {
      const box = await starts(page, visit, "Controlled");
      await box.click();
      await expect(box).toBeChecked();
      await expect(page.getByRole("status")).toHaveText("on");
      await box.click();
      await expect(box).not.toBeChecked();
      await expect(page.getByRole("status")).toHaveText("off");
    });

    test("prop: onCheckedChange > should call onCheckedChange when clicked", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "Changes");
      await box.click();
      expect(await calls("change")).toEqual([[true, false]]);
    });

    test("prop: onClick > should call onClick when clicked", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "Changes");
      await box.click();
      expect(await calls("click")).toHaveLength(1);
    });

    test("does not change state when onCheckedChange cancels the event", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "Cancels");
      await box.click();
      expect(await calls("change")).toEqual([[true]]);
      await expect(box).not.toBeChecked();
      await box.click();
      expect(await calls("change")).toEqual([[true], [true]]);
      await expect(box).not.toBeChecked();
    });

    test("should report keyboard modifier event properties when calling onCheckedChange", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "Changes");
      await box.click({ modifiers: ["Shift"] });
      expect(await calls("change")).toEqual([[true, true]]);
    });

    test("should update its state if the underlying input is toggled", async ({ page, visit }) => {
      const box = await starts(page, visit, "Plain");
      await page.locator("input[type=checkbox]").evaluate((input: HTMLInputElement) => input.click());
      await expect(box).toBeChecked();
    });

    test("interactions > can be activated with Space key", async ({ page, visit }) => {
      const box = await starts(page, visit, "Plain");
      await page.keyboard.press("Tab");
      await expect(box).toBeFocused();
      await page.keyboard.press("Space");
      await expect(box).toBeChecked();
    });

    test("prop: disabled > is disabled and does not change when clicked", async ({ page, visit }) => {
      const box = await starts(page, visit, "Disabled");
      await expect(box).toBeDisabled();
      await box.evaluate((input: HTMLInputElement) => input.click());
      await expect(box).not.toBeChecked();
      await box.click({ force: true });
      await expect(box).not.toBeChecked();
      await visit(`${file}/Plain`);
      await expect(boxOf(page)).toBeEnabled();
      await expect(boxOf(page)).not.toHaveAttribute("disabled");
    });

    test("prop: readOnly > should have the `aria-readonly` attribute", async ({ page, visit }) => {
      await visit(`${file}/ReadOnly`);
      await expect(boxOf(page)).toHaveAttribute("aria-readonly", "true");
    });

    test("prop: readOnly > should not have the aria attribute when `readOnly` is not set", async ({ page, visit }) => {
      await visit(`${file}/Plain`);
      await expect(boxOf(page)).not.toHaveAttribute("aria-readonly");
    });

    test("prop: readOnly > should not change its state when clicked", async ({ page, visit }) => {
      const box = await starts(page, visit, "ReadOnly");
      await box.click();
      await expect(box).not.toBeChecked();
    });

    test("prop: readOnly > should not change its state when its label is clicked", async ({ page, visit }) => {
      await visit(`${file}/LabelWrappingReadOnly`);
      await expect(page.getByRole(role)).not.toBeChecked();
      await page.getByText("Toggle").click();
      await expect(page.getByRole(role)).not.toBeChecked();
    });

    test("prop: required > is required only when it is set", async ({ page, visit }) => {
      await visit(`${file}/Required`);
      await expect(boxOf(page)).toHaveJSProperty("required", true);
      await expect(boxOf(page)).toHaveJSProperty("validity.valueMissing", true);
      await visit(`${file}/Plain`);
      await expect(boxOf(page)).toHaveJSProperty("required", false);
      await expect(boxOf(page)).not.toHaveAttribute("aria-required");
    });

    test("should place the states on the control and take them away", async ({ page, visit }) => {
      await visit(`${file}/Hooks`);
      const box = boxOf(page);
      await expect(box).toBeChecked();
      await expect(box).toBeDisabled();
      await expect(box).toHaveAttribute("aria-readonly", "true");
      await expect(box).toHaveJSProperty("required", true);
      await visit(`${file}/Unlocked`);
      await expect(box).toBeChecked();
      await expect(box).toBeDisabled();
      await page.getByRole("button", { name: "Unlock" }).click();
      await expect(box).toBeEnabled();
      await expect(box).not.toHaveAttribute("aria-readonly");
      await box.click();
      await expect(box).not.toBeChecked();
    });

    test("should set the name attribute on the input", async ({ page, visit }) => {
      await visit(`${file}/Named`);
      await expect(page.locator("[name=field]")).toHaveCount(1);
      await expect(boxOf(page)).toHaveAttribute("name", "field");
    });

    test("should set the value attribute only when it is given", async ({ page, visit }) => {
      await visit(`${file}/Plain`);
      await expect(boxOf(page)).not.toHaveAttribute("value");
      await visit(`${file}/Valued`);
      await expect(boxOf(page)).toHaveAttribute("value", "1");
    });

    test(`with native <label> > should toggle the ${role} when a wrapping <label> is clicked`, async ({ page, visit }) => {
      await visit(`${file}/LabelWrapping`);
      await expect(page.getByRole(role, { name: "Toggle" })).not.toBeChecked();
      await page.getByText("Toggle").click();
      await expect(page.getByRole(role)).toBeChecked();
    });

    test(`with native <label> > should toggle the ${role} when a explicitly linked <label> is clicked`, async ({ page, visit }) => {
      await visit(`${file}/LabelLinked`);
      await expect(page.getByRole(role)).not.toBeChecked();
      await page.getByTestId("label").click();
      await expect(page.getByRole(role)).toBeChecked();
    });

    test("is named by a sibling label, also when its id changes", async ({ page, visit }) => {
      await visit(`${file}/LabelMoves`);
      await expect(page.getByRole(role)).toHaveAccessibleName("Label A");
      await page.getByRole("button", { name: "Move" }).click();
      await expect(page.getByRole(role)).toHaveAccessibleName("Label B");
    });

    test("Form > triggers native HTML validation on submit", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "InFormRequired");
      await submit(page);
      expect(await calls("submit")).toEqual([]);
      await expect(box).toBeFocused();
      await expect(box).toHaveJSProperty("validity.valueMissing", true);
      await box.click();
      await expect(box).toHaveJSProperty("validity.valid", true);
      await submit(page);
      expect(await calls("submit")).toEqual([[["on"], "submit"]]);
    });

    test(`Form > should include the ${role} value in form submission, matching native checkbox behavior`, async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "InForm");
      await submit(page);
      expect(await calls("submit")).toEqual([[[], "submit"]]);
      await box.click();
      await submit(page);
      expect((await calls("submit"))[1]).toEqual([["on"], "submit"]);
    });

    test("Form > submits to an external form when `form` is provided", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "ExternalForm");
      await box.click();
      await submit(page);
      expect(await calls("submit")).toEqual([[["on"], "submit"]]);
    });

    test("Form > submits uncheckedValue to an external form when unchecked", async ({ page, visit, calls }) => {
      await starts(page, visit, "ExternalFormUnchecked");
      await submit(page);
      expect(await calls("submit")).toEqual([[["off"], "submit"]]);
    });

    test("Form > matches native checkbox form submission behavior", async ({ page, visit, calls }) => {
      await visit(`${file}/BesideNative`);
      for (const box of [page.getByRole("checkbox", { name: "Native" }), boxOf(page)]) {
        const before = (await calls("submit")).length;
        const button = page.locator("form").filter({ has: box }).getByRole("button", { name: "Submit" });
        await button.click();
        await box.click();
        await button.click();
        expect((await calls("submit")).slice(before)).toEqual([
          [[], "submit"],
          [["on"], "submit"],
        ]);
      }
    });

    test("Form > should submit uncheckedValue when it is unchecked and uncheckedValue is specified", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "InFormUnchecked");
      for (let round = 0; round < 3; round += 1) {
        await submit(page);
        await box.click();
      }
      expect((await calls("submit")).map(([values]) => values)).toEqual([["off"], ["on"], ["off"]]);
    });

    test("Form > does not submit uncheckedValue when disabled", async ({ page, visit, calls }) => {
      await starts(page, visit, "InFormUncheckedDisabled");
      await submit(page);
      expect(await calls("submit")).toEqual([[[], "submit"]]);
    });

    test("Form > submits custom value and uncheckedValue across an off/on/off cycle", async ({ page, visit, calls }) => {
      const box = await starts(page, visit, "InFormUncheckedCustom");
      for (let round = 0; round < 3; round += 1) {
        await submit(page);
        await box.click();
      }
      expect((await calls("submit")).map(([values]) => values)).toEqual([["no"], ["yes"], ["no"]]);
    });

    test("a reset brings the first value back", async ({ page, visit }) => {
      await visit(`${file}/InFormDefaultChecked`);
      await boxOf(page).click();
      await expect(boxOf(page)).not.toBeChecked();
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(boxOf(page)).toBeChecked();
      await boxOf(page).click();
      await expect(boxOf(page)).not.toBeChecked();
    });
  });
};
