import type { Page } from "@playwright/test";
import { expect, restyle, settled, test } from "./support.ts";

const popups = ["Popover", "DropdownMenu", "Tooltip", "HoverCard", "Select"] as const;
type Popup = (typeof popups)[number];

const popup = (page: Page) => page.getByTestId("content");

async function open(page: Page, name: Popup, left: number, top: number) {
  await restyle(page, `[data-testid=trigger]{left:${left}px;top:${top}px;margin:0} [popover]{animation:none!important;box-sizing:border-box!important}`);
  const trigger = page.getByTestId("trigger");
  if (name === "Tooltip" || name === "HoverCard") await trigger.hover();
  else await trigger.click();
  await expect(popup(page)).toBeVisible();
  await settled(page);
  return (await popup(page).boundingBox())!;
}

test.describe("an offset that the page works out", () => {
  test.use({ viewport: { width: 800, height: 600 } });

  for (const name of popups) {
    test(`${name}: sideOffset gets the sizes of the popup and its trigger`, async ({ page, visit }) => {
      await visit(`given-functions/${name}Side`);
      const side = name === "Tooltip" ? 400 : 100;
      const { x, y } = await open(page, name, 100, side);
      expect(x).toBeCloseTo(100, 0);
      expect(y).toBeCloseTo(name === "Tooltip" ? side - 52 - 72 - 24 : side + 36 + 52 + 72, 0);
    });

    test(`${name}: alignOffset gets them too`, async ({ page, visit }) => {
      await visit(`given-functions/${name}Align`);
      expect((await open(page, name, 100, 200)).x).toBeCloseTo(152, 0);
    });

    for (const by of ["Side", "Align"]) {
      test(`${name}: ${by.toLowerCase()}Offset reads the side that the popup took`, async ({ page, visit, calls }) => {
        await visit(`given-functions/${name}LeftBy${by}`);
        await open(page, name, 10, 200);
        await expect.poll(async () => (await calls("data")).at(-1)?.[0]).toBe("right");
      });

      test(`${name}: ${by.toLowerCase()}Offset reads the alignment that the popup took`, async ({ page, visit, calls }) => {
        await visit(`given-functions/${name}RightBy${by}`);
        await restyle(page, "[data-testid=content]{height:120px!important}");
        await open(page, name, 100, 550);
        await expect.poll(async () => (await calls("data")).at(-1)).toEqual(["right", "end"]);
      });

      test(`${name}: ${by.toLowerCase()}Offset reads a side of the writing direction`, async ({ page, visit, calls }) => {
        await visit(`given-functions/${name}InlineBy${by}`);
        await open(page, name, 10, 200);
        await expect.poll(async () => (await calls("data")).at(-1)?.[0]).toBe("inline-end");
      });
    }
  }

  test("Popover: sideOffset reads a side of the writing direction in a page from right to left", async ({ page, visit, calls }) => {
    await visit("given-functions/PopoverInlineBySide");
    await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
    await open(page, "Popover", 10, 200);
    await expect.poll(async () => (await calls("data")).at(-1)?.[0]).toBe("inline-start");
  });
});

test.describe("a focus that the page works out", () => {
  const field = (page: Page, id: string) => page.locator(`#${id}`);

  test("Dialog with modal={false}: initialFocus that gives nothing leaves the focus on the trigger", async ({ page, visit }) => {
    await visit("given-functions/DialogFocusByKeyLoose");
    const trigger = page.getByRole("button", { name: "Open" });
    await trigger.click();
    await expect(popup(page)).toBeVisible();
    await expect(trigger).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(field(page, "two")).toBeFocused();
  });

  for (const name of ["Dialog", "Popover"]) {
    const trigger = (page: Page) => page.getByRole("button", { name: "Open" });
    const shut = (page: Page) => page.getByRole("button", { name: "Close" });

    test(`${name}: initialFocus gives the element`, async ({ page, visit }) => {
      await visit(`given-functions/${name}FocusElement`);
      await trigger(page).click();
      await expect(field(page, "two")).toBeFocused();
    });

    test(`${name}: initialFocus gives an element or nothing by how it was opened`, async ({ page, visit, browserName }) => {
      await visit(`given-functions/${name}FocusByKey`);
      await trigger(page).click();
      await expect(popup(page)).toBeVisible();
      await expect(field(page, "one")).not.toBeFocused();
      await expect(field(page, "two")).not.toBeFocused();
      if (name === "Popover" && browserName !== "webkit") await expect(trigger(page)).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(popup(page)).toBeHidden();
      await trigger(page).focus();
      await page.keyboard.press("Enter");
      await expect(field(page, "two")).toBeFocused();
    });

    test(`${name}: initialFocus hears how it was opened, each time, and is not asked when it closes`, async ({ page, visit, calls }) => {
      await visit(`given-functions/${name}FocusNoted`);
      await trigger(page).focus();
      await page.keyboard.press("Enter");
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => calls("first")).toEqual([["keyboard"]]);
      await page.keyboard.press("Escape");
      await expect(popup(page)).toBeHidden();
      expect(await calls("first")).toEqual([["keyboard"]]);
      await trigger(page).dispatchEvent("pointerdown", { pointerType: "touch", bubbles: true });
      await trigger(page).dispatchEvent("click", { detail: 1 });
      await expect(popup(page)).toBeVisible();
      await expect.poll(() => calls("first")).toEqual([["keyboard"], ["touch"]]);
    });

    for (const form of ["Yes", "Nothing"])
      test(`${name}: initialFocus that answers ${form === "Yes" ? "true" : "null"} leaves the focus as it is without it`, async ({ page, visit }) => {
        await visit(`given-functions/${name}Focus${form}`);
        await trigger(page).click();
        await expect(field(page, "one")).toBeFocused();
      });

    test(`${name}: finalFocus gives an element or the trigger by how it was closed`, async ({ page, visit }) => {
      await visit(`given-functions/${name}FocusLastByKey`);
      await trigger(page).click();
      await page.keyboard.press("Escape");
      await expect(field(page, "outside")).toBeFocused();
      await trigger(page).click();
      await shut(page).click();
      await expect(trigger(page)).toBeFocused();
    });
  }

  for (const name of ["Dialog", "Popover", "DropdownMenu", "Select"]) {
    const trigger = (page: Page) => page.locator("[data-slot$=-trigger]");
    const shut = (page: Page) => popup(page).getByText("Close", { exact: true });

    test(`${name}: finalFocus gives the element`, async ({ page, visit }) => {
      await visit(`given-functions/${name}FocusLast`);
      await trigger(page).click();
      await shut(page).click();
      await expect(field(page, "outside")).toBeFocused();
    });

    for (const form of ["Yes", "Nothing"])
      test(`${name}: finalFocus that answers ${form === "Yes" ? "true" : "null"} gives the focus to the trigger`, async ({ page, visit }) => {
        await visit(`given-functions/${name}FocusLast${form}`);
        await trigger(page).click();
        await shut(page).click();
        await expect(trigger(page)).toBeFocused();
      });
  }
});

test.describe("a filter that the page gives", () => {
  const shown = (page: Page) => page.getByRole("option").filter({ visible: true });

  test("Combobox: shows only what the filter keeps", async ({ page, visit }) => {
    await visit("given-functions/ComboboxFilter");
    await page.getByTestId("input").pressSequentially("alp");
    await expect(shown(page)).toHaveText(["alpha", "alphabet", "alpine"]);
  });

  test("Combobox: a filter that reads more than the label, and all items again after a choice", async ({ page, visit }) => {
    await visit("given-functions/ComboboxFilterMovies");
    const input = page.getByTestId("input");
    await input.click();
    await input.pressSequentially("tonari");
    await expect(shown(page)).toHaveText(["My Neighbor Totoro"]);
    await shown(page).click();
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(input).toHaveValue("My Neighbor Totoro");
    await input.click();
    await expect(shown(page)).toHaveText(["Spirited Away", "My Neighbor Totoro", "Princess Mononoke"]);
  });

  test("Command: shows only what the filter ranks above nothing, and gives it the keywords", async ({ page, visit, calls }) => {
    await visit("given-functions/CommandFilter");
    await page.getByPlaceholder("Search").pressSequentially("ant");
    await expect(shown(page)).toHaveCount(2);
    await expect(shown(page).and(page.locator('[data-value="ant"]'))).toHaveCount(1);
    await expect(shown(page).and(page.locator('[data-value="lion"]'))).toHaveCount(1);
    expect(await calls("filter")).toContainEqual(["lion", "ant", ["big cat", "elephant"]]);
  });
});

test("DropdownMenuContent has no keepMounted: the type check of the cases holds it, and the menu opens", async ({ page, visit }) => {
  await visit("given-functions/MenuTypes");
  await page.getByRole("button", { name: "Open" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
});
