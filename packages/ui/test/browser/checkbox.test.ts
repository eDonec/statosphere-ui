import { checks } from "./check-suite.ts";
import { expect, test } from "./support.ts";

checks("Checkbox", "checkbox", "checkbox");

const mixed = async (page: import("@playwright/test").Page) => {
  const box = page.getByRole("checkbox", { name: "Box" });
  await expect(box).toBeChecked({ indeterminate: true });
  await expect(box).toHaveJSProperty("indeterminate", true);
  await expect(box).toHaveAttribute("data-indeterminate");
  return box;
};

test.describe("Checkbox", () => {
  test("Base UI component API > forwards attributes, `style` and `class`", async ({ page, visit }) => {
    await visit("checkbox/Forwards");
    for (const id of ["root"]) {
      const part = page.getByTestId(id);
      await expect(part).toHaveAttribute("lang", "fr");
      await expect(part).toHaveAttribute("data-foobar", "given");
      await expect(part).toHaveAttribute("style", /color:\s*green/);
      await expect(part).toHaveClass(/(^| )test-class( |$)/);
    }
  });

  test("interactions > does not activate with Enter key", async ({ page, visit }) => {
    await visit("checkbox/Plain");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("checkbox")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("checkbox")).not.toBeChecked();
  });

  test("the mark is drawn when it is checked and not before", async ({ page, visit }) => {
    await visit("checkbox/Plain");
    const mark = () => page.getByRole("checkbox").evaluate((box) => getComputedStyle(box, "::before").display);
    expect(await mark()).toBe("none");
    await page.getByRole("checkbox").click();
    expect(await mark()).not.toBe("none");
    await page.getByRole("checkbox").click();
    expect(await mark()).toBe("none");
    await visit("checkbox/Indeterminate");
    expect(await mark()).not.toBe("none");
  });

  test("prop: indeterminate > is mixed for assistive technology, for the platform and for styles", async ({ page, visit }) => {
    await visit("checkbox/Indeterminate");
    await mixed(page);
    await visit("checkbox/Plain");
    await expect(page.getByRole("checkbox")).toHaveJSProperty("indeterminate", false);
  });

  test("prop: indeterminate > should not change its state when clicked", async ({ page, visit }) => {
    await visit("checkbox/Indeterminate");
    const box = await mixed(page);
    await box.click();
    await mixed(page);
    await box.click();
    await mixed(page);
  });

  test("prop: indeterminate > should not be overridden by `checked` prop", async ({ page, visit }) => {
    await visit("checkbox/IndeterminateChecked");
    await mixed(page);
  });

  test("prop: indeterminate > follows its owner", async ({ page, visit }) => {
    await visit("checkbox/IndeterminateToggles");
    const box = await mixed(page);
    await page.getByRole("button", { name: "Toggle" }).click();
    await expect(box).toHaveJSProperty("indeterminate", false);
    await expect(box).not.toHaveAttribute("data-indeterminate");
    await page.getByRole("button", { name: "Toggle" }).click();
    await mixed(page);
  });

  const enter = async (page: import("@playwright/test").Page) => {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("checkbox")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("checkbox")).not.toBeChecked();
  };

  test("Form > submits the form when Enter is pressed while focused", async ({ page, visit, calls }) => {
    await visit("checkbox/InForm");
    await enter(page);
    expect(await calls("submit")).toEqual([[[], "submit"]]);
    expect(await calls("submit-click")).toHaveLength(1);
  });

  test("Form > does not submit the form with Enter when the consumer prevents default", async ({ page, visit, calls }) => {
    await visit("checkbox/KeyPrevented");
    await enter(page);
    expect(await calls("submit")).toEqual([]);
  });

  test("Form > does not submit the form with Enter when an ancestor prevents default", async ({ page, visit, calls }) => {
    await visit("checkbox/AncestorPrevents");
    await enter(page);
    expect((await calls("keydown")).at(-1)).toEqual([false]);
    expect(await calls("submit")).toEqual([]);
  });

  test("Form > submits the form with Enter when readOnly", async ({ page, visit, calls }) => {
    await visit("checkbox/InFormReadOnly");
    await enter(page);
    expect(await calls("submit")).toEqual([[[], "submit"]]);
  });

  test("Form > does not submit the form with Enter when there is no submit button", async ({ page, visit, calls }) => {
    await visit("checkbox/InFormWithoutSubmit");
    await enter(page);
    expect(await calls("submit")).toEqual([]);
  });

  test("Form > Enter does what it does on a native checkbox when the default button is disabled", async ({ page, visit, calls }) => {
    await visit("checkbox/InFormDefaultDisabled");
    await page.getByRole("checkbox").evaluate((box) => {
      const native = document.createElement("input");
      native.type = "checkbox";
      native.ariaLabel = "Native";
      box.after(native);
    });
    await page.getByRole("checkbox", { name: "Native" }).press("Enter");
    const expected = await calls("submit");
    await page.getByRole("checkbox", { name: "Box" }).press("Enter");
    expect(await calls("submit")).toEqual([...expected, ...expected]);
    await expect(page.getByRole("checkbox", { name: "Box" })).not.toBeChecked();
  });

  test("Form > submits to an external form with Enter when `form` is provided", async ({ page, visit, calls }) => {
    await visit("checkbox/ExternalForm");
    await page.getByRole("checkbox").press("Enter");
    expect(await calls("submit")).toEqual([[[], "submit"]]);
  });
});
