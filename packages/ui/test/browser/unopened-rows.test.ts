import type { Locator, Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const option = (page: Page, name: string): Locator => page.getByRole("option", { name, exact: true });
const box = (page: Page, name: string, row = 0): Locator => page.locator("section").nth(row).getByRole("combobox", { name, exact: true });
const sent = (page: Page) => page.locator("form").evaluate((form: HTMLFormElement) => Object.fromEntries(new FormData(form)));

test.describe("a new row whose list was never opened", () => {
  test("a Select sends its value, is required and comes back at a reset", async ({ page, visit }) => {
    await visit("unopened-rows/SelectForm");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveText("Rome");
    expect(await sent(page)).toEqual({ "city-0": "r", "need-0": "" });
    const valid = () => page.locator("form").evaluate((form: HTMLFormElement) => form.checkValidity());
    expect(await valid()).toBe(false);
    await button(page, "Reset").click();
    await expect(box(page, "City")).toHaveText("Rome");
    await expect(box(page, "Needed")).toHaveText("Pick one");
    await box(page, "Needed").focus();
    await page.keyboard.press("o");
    await expect(box(page, "Needed")).toHaveText("Oslo");
    expect(await sent(page)).toEqual({ "city-0": "r", "need-0": "o" });
    expect(await valid()).toBe(true);
    await button(page, "Reset").click();
    await expect(box(page, "Needed")).toHaveText("Pick one");
    expect(await sent(page)).toEqual({ "city-0": "r", "need-0": "" });
  });

  for (const [key, name] of [["ArrowDown", "Rome"], ["ArrowUp", "Rome"], ["Enter", "Rome"], [" ", "Rome"]] as const)
    test(`a Select opens at its choice with ${key === " " ? "Space" : key}`, async ({ page, visit }) => {
      await visit("unopened-rows/SelectForm");
      await button(page, "Add").click();
      await box(page, "City").focus();
      await page.keyboard.press(key);
      await expect(option(page, name)).toBeFocused();
      await expect(option(page, name)).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(box(page, "City")).toHaveText("Oslo");
      await expect(box(page, "City")).toBeFocused();
    });

  test("arrows open a Select without a choice at its first and last option", async ({ page, visit }) => {
    await visit("unopened-rows/SelectForm");
    await button(page, "Add").click();
    await button(page, "Add").click();
    await box(page, "Needed").press("ArrowDown");
    await expect(option(page, "Paris")).toBeFocused();
    await page.keyboard.press("Escape");
    await box(page, "Needed", 1).press("ArrowUp");
    await expect(page.getByRole("listbox")).toBeVisible();
    await expect(page.locator("[role=option]:focus")).toHaveCount(1);
  });

  test("letters choose in a closed Select, one after the other", async ({ page, visit }) => {
    await visit("unopened-rows/SelectForm");
    await button(page, "Add").click();
    await box(page, "City").focus();
    await page.keyboard.type("os");
    await expect(box(page, "City")).toHaveText("Oslo");
    await expect(page.locator("[popover]:popover-open")).toHaveCount(0);
  });

  test("rows with a Select turn round and leave", async ({ page, visit }) => {
    await visit("unopened-rows/SelectForm");
    for (let at = 0; at < 3; at += 1) await button(page, "Add").click();
    await button(page, "Turn round").click();
    await button(page, "Remove first").click();
    expect(await sent(page)).toEqual({ "city-1": "r", "need-1": "", "city-0": "r", "need-0": "" });
    await box(page, "City", 1).click();
    await expect(option(page, "Rome")).toHaveAttribute("aria-selected", "true");
    await option(page, "Paris").click();
    await expect(box(page, "City", 1)).toHaveText("Paris");
    await expect(box(page, "City", 0)).toHaveText("Rome");
    expect(await sent(page)).toMatchObject({ "city-0": "p", "city-1": "r" });
  });

  test("a Select that is added and opened at once shows its options", async ({ page, visit }) => {
    await visit("unopened-rows/SelectHeld");
    await page.evaluate(() => {
      for (const name of ["Add", "Open"]) [...document.querySelectorAll("button")].find((one) => one.textContent === name)!.click();
    });
    await expect(option(page, "Rome")).toBeFocused();
    await expect(option(page, "Rome")).toHaveAttribute("aria-selected", "true");
    await option(page, "Oslo").click();
    await expect(box(page, "City")).toHaveText("Oslo");
  });

  test("a Select takes another value from the page", async ({ page, visit, calls }) => {
    await visit("unopened-rows/SelectHeld");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveText("Rome");
    await button(page, "Set Oslo").click();
    await expect(box(page, "City")).toHaveText("Oslo");
    await button(page, "Set none").click();
    await expect(box(page, "City")).toHaveText("Pick a city");
    await expect(box(page, "City")).toHaveAttribute("data-placeholder", "");
    expect(await calls("value")).toEqual([]);
    await box(page, "City").click();
    await expect(page.locator("[role=option][aria-selected=true]")).toHaveCount(0);
    await expect(page.getByRole("option")).toHaveText(["Paris", "Rome", "Oslo"]);
  });

  test("a Select asks for null when its option leaves, and only then", async ({ page, visit, calls }) => {
    await visit("unopened-rows/SelectHeld");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveText("Rome");
    await button(page, "Drop Paris").click();
    await button(page, "More").click();
    await expect(box(page, "City")).toHaveText("Rome");
    expect(await calls("value")).toEqual([]);
    await button(page, "Drop Rome").click();
    await expect(box(page, "City")).toHaveText("Pick a city");
    await expect.poll(() => calls("value")).toEqual([[null]]);
    await box(page, "City").click();
    await expect(page.getByRole("option")).toHaveText(["Oslo", "Bonn"]);
  });

  test("a Select asks for null when its option is the first change", async ({ page, visit, calls }) => {
    await visit("unopened-rows/SelectHeld");
    await button(page, "Add").click();
    await button(page, "Drop Rome").click();
    await expect(box(page, "City")).toHaveText("Pick a city");
    await expect.poll(() => calls("value")).toEqual([[null]]);
    await expect(page.locator("[role=option][data-value=r]")).toHaveCount(0);
  });

  test("a Select takes a new list together with its value", async ({ page, visit, calls }) => {
    await visit("unopened-rows/SelectHeld");
    await button(page, "Add").click();
    await button(page, "Replace").click();
    await expect(box(page, "City")).toHaveText(/^(b|Bonn)$/);
    expect(await calls("value")).toEqual([]);
    await box(page, "City").click();
    await expect(page.getByRole("option")).toHaveText(["Bonn"]);
    await expect(option(page, "Bonn")).toHaveAttribute("aria-selected", "true");
  });

  test("a Select without a list of names and one of several values show their choice", async ({ page, visit }) => {
    await visit("unopened-rows/SelectBare");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveText("Rome");
    await box(page, "City").focus();
    await page.keyboard.press("p");
    await expect(box(page, "City")).toHaveText("Paris");
    await box(page, "Cities").click();
    await option(page, "Oslo").click();
    await expect(box(page, "Cities")).toContainText("Oslo");
  });

  test("a Combobox sends its value, is required, clears and comes back at a reset", async ({ page, visit }) => {
    await visit("unopened-rows/ComboboxForm");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveValue("Rome");
    await expect(box(page, "City")).not.toHaveAttribute("data-empty");
    expect(await sent(page)).toEqual({ "city-0": "r", "need-0": "" });
    expect(await page.locator("form").evaluate((form: HTMLFormElement) => form.checkValidity())).toBe(false);
    await page.locator("[data-slot=combobox-clear]").first().click();
    await expect(box(page, "City")).toHaveValue("");
    expect(await sent(page)).toEqual({ "city-0": "", "need-0": "" });
    await button(page, "Reset").click();
    await expect(box(page, "City")).toHaveValue("Rome");
    expect(await sent(page)).toEqual({ "city-0": "r", "need-0": "" });
  });

  test("the first letter filters a Combobox", async ({ page, visit }) => {
    await visit("unopened-rows/ComboboxForm");
    await button(page, "Add").click();
    await box(page, "City").focus();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("o");
    await expect(page.locator("[role=option]:visible")).toHaveText(["Rome", "Oslo"]);
    await page.keyboard.type("s");
    await expect(page.locator("[role=option]:visible")).toHaveText(["Oslo"]);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(box(page, "City")).toHaveValue("Oslo");
    expect(await sent(page)).toEqual({ "city-0": "o", "need-0": "" });
  });

  test("arrows and letters work on a Combobox that is closed", async ({ page, visit }) => {
    await visit("unopened-rows/ComboboxForm");
    await button(page, "Add").click();
    await box(page, "Needed").focus();
    await page.keyboard.press("p");
    await expect(box(page, "Needed")).toHaveText("Paris");
    await button(page, "Add").click();
    await box(page, "City", 1).focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("[role=option][data-highlighted]")).toHaveText("Rome");
    await page.keyboard.press("Escape");
    await box(page, "Needed", 1).press("ArrowDown");
    await expect(page.getByRole("combobox", { name: "Search" })).toBeFocused();
    await expect(page.locator("[role=option][data-highlighted]")).toHaveText("Paris");
  });

  test("a Combobox takes another value and a longer list from the page", async ({ page, visit, calls }) => {
    await visit("unopened-rows/ComboboxHeld");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveValue("Rome");
    await expect(page.locator("[data-slot=combobox-chip]")).toHaveText(["Rome", "Oslo"]);
    await button(page, "Set").click();
    await expect(box(page, "City")).toHaveValue("Oslo");
    expect(await calls("value")).toEqual([]);
    await button(page, "More").click();
    await box(page, "City").click();
    await expect(page.locator("[role=option]:visible")).toHaveText(["Paris", "Rome", "Oslo", "Bonn"]);
    await expect(page.locator("[role=option]:visible[aria-selected=true]")).toHaveText(["Oslo"]);
  });

  test("a chip leaves a Combobox", async ({ page, visit }) => {
    await visit("unopened-rows/ComboboxHeld");
    await button(page, "Add").click();
    await page.locator("[data-slot=combobox-chip-remove]").first().click();
    await expect(page.locator("output")).toHaveText("Oslo");
    await expect(page.locator("[data-slot=combobox-chip]")).toHaveText(["Oslo"]);
  });

  test("the closed controls have the roles and relations of a page without rows", async ({ page, visit }) => {
    const read = () =>
      page.locator("section").evaluate((section) =>
        [...section.querySelectorAll("[role=combobox], [role=listbox], [popover]")].map((one) => {
          const text = (id: string) => document.getElementById(id)?.role ?? null;
          return [one.role, one.getAttribute("aria-label"), one.ariaExpanded, one.ariaHasPopup, one.ariaMultiSelectable, one.hasAttribute("data-empty"), text(one.getAttribute("aria-controls") ?? ""), text(one.getAttribute("aria-labelledby") ?? ""), one.getAttribute("aria-activedescendant")];
        }),
      );
    await visit("unopened-rows/Fixed");
    const fixed = await read();
    const seen = await page.locator("section").ariaSnapshot();
    await visit("unopened-rows/Added");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveText("Rome");
    await expect(box(page, "Town")).toHaveValue("Rome");
    expect(await read()).toEqual(fixed);
    expect(await page.locator("section").ariaSnapshot()).toBe(seen);
  });

  test("a named Select gives the browser its options, and takes one that the browser fills in", async ({ page, visit }) => {
    await visit("unopened-rows/SelectForm");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveText("Rome");
    await expect.poll(() => page.locator("select[name=city-0]").evaluate((store: HTMLSelectElement) => [...store.options].map(({ value }) => value).toSorted())).toEqual(["o", "p", "r"]);
    await page.locator("select[name=city-0]").evaluate((store: HTMLSelectElement) => {
      store.value = "p";
      store.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await expect(box(page, "City")).toHaveText("Paris");
    expect(await sent(page)).toMatchObject({ "city-0": "p" });
  });

  test("a Select without a list of names shows its value, before and after it was open", async ({ page, visit }) => {
    await visit("unopened-rows/Named");
    await button(page, "Add").click();
    await expect(box(page, "City")).toHaveText("r");
    await box(page, "City").click();
    await expect(option(page, "Rome")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Escape");
    await expect(box(page, "City")).toHaveText("r");
  });
});

for (const [place, fresh] of ["PlacedStart", "PlacedCenter", "PlacedEnd"].flatMap((place) => [[place, true], [place, false]] as const))
  test(`a Combobox lands where all its positions would put it: ${place}, ${fresh ? "a new page" : "one page"} for each width`, async ({ page, visit }) => {
    test.slow();
    const walk = async () => {
      const boxes: Record<string, number[]> = {};
      let held = 0;
      const wide = (width: number) => page.setViewportSize({ width, height: 560 });
      const note = async (state: string) => {
        await settled(page);
        const [box, none] = await page.locator("[data-slot=combobox-content]").evaluate((popup: HTMLElement) => {
          const { x, y, width, height } = popup.getBoundingClientRect();
          return [[x, y, width, height].map(Math.round), popup.style.positionTryFallbacks === "none"] as const;
        });
        boxes[state] = box;
        held += Number(none);
      };
      await visit(`unopened-rows/${place}`);
      for (const width of ["180px", "340px", "380px", "394px", "397px", "398px", "399px", "400px", "404px", "440px"]) {
        await wide(400);
        if (fresh) await visit(`unopened-rows/${place}`);
        await page.evaluate(() => scrollTo(0, 0));
        await page.locator("#field").evaluate((element: HTMLElement, to) => (element.style.width = to), width);
        await page.getByRole("combobox").focus();
        await page.keyboard.press("ArrowDown");
        await expect(page.locator("[role=option]:visible")).toHaveCount(5);
        await note(`${width} opened`);
        await page.keyboard.type("Bo");
        await expect(page.locator("[role=option]:visible")).toHaveCount(1);
        await note(`${width} with one option`);
        await page.keyboard.press("Backspace");
        await page.keyboard.press("Backspace");
        await expect(page.locator("[role=option]:visible")).toHaveCount(5);
        await note(`${width} with all again`);
        await page.evaluate(() => scrollTo(0, 300));
        await note(`${width} scrolled`);
        await wide(900);
        await note(`${width} in a wide window`);
        await page.evaluate(() => scrollTo(0, 0));
        await note(`${width} scrolled back`);
        await page.locator("#field").evaluate((element: HTMLElement) => (element.style.marginLeft = "60px"));
        await wide(410);
        await note(`${width} moved to the right`);
        await page.evaluate(() => scrollTo(40, 0));
        await note(`${width} scrolled to the side`);
        await page.evaluate(() => scrollTo(0, 0));
        await page.locator("#field").evaluate((element: HTMLElement) => (element.style.marginLeft = "-13px"));
        await wide(400);
        await note(`${width} in a narrow window`);
        await page.keyboard.press("Escape");
        await expect(page.locator("[role=option]:visible")).toHaveCount(0);
      }
      return { boxes, held };
    };
    const own = await walk();
    await page.addInitScript(() => {
      const { getPropertyValue } = CSSStyleDeclaration.prototype;
      CSSStyleDeclaration.prototype.getPropertyValue = function (name) {
        return name === "position-anchor" ? "" : getPropertyValue.call(this, name);
      };
    });
    const free = await walk();
    expect(free.held).toBe(0);
    expect(own.boxes).toEqual(free.boxes);
    if (fresh && place === "PlacedStart" && (await page.evaluate(() => CSS.supports("position-try-fallbacks", "flip-block")))) expect(own.held).toBeGreaterThan(0);
  });
