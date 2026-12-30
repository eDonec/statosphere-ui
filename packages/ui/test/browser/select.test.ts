import type { Locator, Page } from "@playwright/test";
import { expect, restyle, settled, test } from "./support.ts";

const trigger = (page: Page, name = "Fruit"): Locator => page.getByRole("combobox", { name });
const option = (page: Page, name: string): Locator => page.getByRole("option", { name, exact: true });
const list = (page: Page): Locator => page.getByRole("listbox");
const store = (page: Page): Locator => page.locator("select");
const sent = async (page: Page, calls: (name: string) => Promise<unknown[][]>): Promise<unknown> => {
  await page.getByRole("button", { name: "Send" }).click();
  return (await calls("submit")).at(-1)?.[0];
};
const open = async (page: Page, name = "Fruit"): Promise<void> => {
  await trigger(page, name).focus();
  await page.keyboard.press("ArrowDown");
  await expect(list(page)).toBeVisible();
};
const middle = async (part: Locator): Promise<{ x: number; y: number; left: number; right: number }> => {
  const box = (await part.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, left: box.x, right: box.x + box.width };
};

test.describe("Select", () => {
  test("says what it is", async ({ page, visit }) => {
    await visit("select/Default");
    await expect(trigger(page)).toHaveAttribute("aria-haspopup", "listbox");
    await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
    await expect(trigger(page)).not.toHaveAttribute("data-placeholder");
    await expect(trigger(page)).toHaveText("Banana");
    await open(page);
    await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
    await expect(trigger(page)).toHaveAttribute("aria-controls", (await list(page).getAttribute("id"))!);
    await expect(option(page, "Banana")).toHaveAttribute("aria-selected", "true");
    await expect(option(page, "Apple")).toHaveAttribute("aria-selected", "false");
    await expect(page.getByRole("group", { name: "Fruits" })).toBeVisible();
  });

  test("shows its value without script", async ({ browser, baseURL }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto(`${baseURL}/select/Default/`);
    await expect(trigger(page)).toHaveText("Banana");
    await expect(store(page)).toHaveValue("banana");
    await page.close();
  });

  test.describe("opening", () => {
    test("a press opens, focuses the selected item and a second press outside closes", async ({ page, visit }) => {
      await visit("select/DefaultBelow");
      await trigger(page).click();
      await expect(option(page, "Banana")).toBeFocused();
      await page.mouse.click(2, 2);
      await expect(list(page)).toBeHidden();
      await expect(trigger(page)).toBeFocused();
    });

    test("a press on the trigger closes", async ({ page, visit }) => {
      await visit("select/NotModal");
      await trigger(page).click();
      await expect(list(page)).toBeVisible();
      await trigger(page).click();
      await expect(list(page)).toBeHidden();
    });

    for (const [key, name] of [["ArrowDown", "Apple"], ["ArrowUp", "Cherry"], ["Enter", "Apple"], [" ", "Apple"]] as const) {
      test(`${key} opens on ${name} when nothing is selected`, async ({ page, visit }) => {
        await visit("select/PlaceholderBelow");
        await trigger(page).focus();
        await page.keyboard.press(key);
        await expect(option(page, name)).toBeFocused();
      });
    }

    test("Escape closes and focus returns", async ({ page, visit, calls }) => {
      await visit("select/Default");
      await open(page);
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Escape");
      await expect(list(page)).toBeHidden();
      await expect(trigger(page)).toBeFocused();
      expect(await calls("change")).toEqual([]);
    });

    test("Tab closes and leaves no option in the order", async ({ page, visit, browserName }) => {
      await visit("select/Default");
      await open(page);
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      await expect(list(page)).toBeHidden();
      await expect(page.getByRole("button", { name: "Send" })).toBeFocused();
    });

    test("a disabled select cannot be focused or opened, and is not sent", async ({ page, visit, calls }) => {
      await visit("select/DisabledRoot");
      await expect(trigger(page)).toBeDisabled();
      await trigger(page).click({ force: true });
      await expect(list(page)).toBeHidden();
      expect(await sent(page, calls)).toEqual([]);
    });

    test("a read-only select does not open or change", async ({ page, visit, calls }) => {
      await visit("select/ReadOnly");
      await expect(trigger(page)).toHaveAttribute("aria-readonly", "true");
      await trigger(page).click();
      await expect(list(page)).toBeHidden();
      for (const key of ["ArrowDown", "Enter", " ", "b"]) await page.keyboard.press(key);
      await expect(list(page)).toBeHidden();
      expect(await calls("change")).toEqual([]);
    });
  });

  test.describe("choosing", () => {
    for (const [name, held, moved] of [["a click of 50 ms leaves it open", 50, 0], ["a press of 600 ms at one place leaves it open", 600, 0], ["a press of 600 ms chooses the option at its end", 600, 5]] as const)
      test(`${name}, also when the page is blocked for 600 ms`, async ({ page, visit, calls }) => {
        await visit("select/Basic");
        await trigger(page).evaluate((button, [held, moved]) => {
          const block = (time: number): void => {
            const end = performance.now() + time;
            while (performance.now() < end) {}
          };
          const mouse = { bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true };
          const press = new PointerEvent("pointerdown", { ...mouse, buttons: 1 });
          block(held);
          const release = new PointerEvent("pointerup", { ...mouse, clientY: moved });
          button.addEventListener("pointerdown", () => block(600));
          button.dispatchEvent(press);
          block(600);
          document.querySelector("[popover]:popover-open [role=option][data-value=banana]")!.dispatchEvent(release);
        }, [held, moved] as const);
        await expect(list(page)).toBeVisible({ visible: !moved });
        expect(await calls("change")).toHaveLength(moved ? 1 : 0);
      });

    test("a click selects, reports once and closes", async ({ page, visit, calls }) => {
      await visit("select/Below");
      await trigger(page).click();
      await option(page, "Cherry").click();
      await expect(list(page)).toBeHidden();
      await expect(trigger(page)).toHaveText("Cherry");
      await expect(trigger(page)).not.toHaveAttribute("data-placeholder");
      expect(await calls("change")).toEqual([["cherry"]]);
      expect(await sent(page, calls)).toEqual([["fruit", "cherry"]]);
      await trigger(page).click();
      await expect(option(page, "Cherry")).toBeFocused();
      await option(page, "Pick one").click();
      await expect(trigger(page)).toHaveText("Pick one");
      await expect(trigger(page)).toHaveAttribute("data-placeholder", "");
      expect(await calls("change")).toEqual([["cherry"], [null]]);
    });

    for (const key of ["Enter", " "]) {
      test(`'${key}' selects`, async ({ page, visit, calls }) => {
        await visit("select/PlaceholderBelow");
        await open(page);
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press(key);
        await expect(list(page)).toBeHidden();
        await expect(trigger(page)).toHaveText("Banana");
        expect(await calls("change")).toEqual([["banana"]]);
      });
    }

    test("arrows stop at the ends", async ({ page, visit }) => {
      await visit("select/PlaceholderBelow");
      await open(page);
      await page.keyboard.press("ArrowUp");
      await expect(option(page, "Apple")).toBeFocused();
      await page.keyboard.press("End");
      await page.keyboard.press("ArrowDown");
      await expect(option(page, "Cherry")).toBeFocused();
      await page.keyboard.press("Home");
      await expect(option(page, "Apple")).toBeFocused();
    });

    test("a disabled item takes focus and is not selected", async ({ page, visit, calls }) => {
      await visit("select/DisabledItem");
      await open(page);
      await page.keyboard.press("ArrowDown");
      await expect(option(page, "Banana")).toBeFocused();
      await page.keyboard.press("Enter");
      await option(page, "Banana").dispatchEvent("click");
      await expect(list(page)).toBeVisible();
      expect(await calls("change")).toEqual([]);
    });

    test("a refused change is not made", async ({ page, visit, calls }) => {
      await visit("select/Refused");
      await open(page);
      await page.keyboard.press("End");
      await page.keyboard.press("Enter");
      await expect(trigger(page)).toHaveText("Pick one");
      await expect(store(page)).toHaveValue("");
      expect(await calls("change")).toEqual([["cherry"]]);
    });

    test("an item has its own onClick, which can refuse", async ({ page, visit, calls }) => {
      await visit("select/Handler");
      await trigger(page).click();
      await option(page, "Banana").click();
      await expect(list(page)).toBeVisible();
      await option(page, "Apple").click();
      await expect(trigger(page)).toHaveText("Apple");
      expect(await calls("click")).toEqual([["apple"]]);
    });
  });

  test.describe("the pointer", () => {
    test("moving highlights, leaving takes it away", async ({ page, visit }) => {
      await visit("select/PlaceholderBelow");
      await trigger(page).click();
      await expect(page.locator("[role=option]:focus")).toHaveCount(0);
      await option(page, "Banana").hover();
      await expect(option(page, "Banana")).toBeFocused();
      await page.mouse.move(2, 2);
      await expect(page.locator("[role=option]:focus")).toHaveCount(0);
    });

    test("highlightItemOnHover={false} leaves the highlight to the keys", async ({ page, visit }) => {
      await visit("select/NoHover");
      await open(page);
      const first = page.locator("[role=option]:focus");
      await expect(first).toHaveText("Pick one");
      await option(page, "Banana").hover();
      await expect(first).toHaveText("Pick one");
      await page.mouse.move(2, 2);
      await expect(first).toHaveText("Pick one");
      await option(page, "Banana").click();
      await expect(trigger(page)).toHaveText("Banana");
    });

    test("a quick release over an item does not select it", async ({ page, visit, calls }) => {
      await visit("select/Aligned");
      const { x, y } = await middle(trigger(page));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.up();
      await expect(list(page)).toBeVisible();
      await expect(trigger(page)).toHaveText("Banana");
    });

    test("press, drag to an item and release selects", async ({ page, visit, calls }) => {
      await visit("select/Below");
      const { x, y } = await middle(trigger(page));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await settled(page);
      const to = await middle(option(page, "Cherry"));
      await page.mouse.move(to.x, to.y, { steps: 8 });
      await page.mouse.up();
      await expect(trigger(page)).toHaveText("Cherry");
      expect(await calls("change")).toEqual([["cherry"]]);
    });

    test("press, drag outside and release closes", async ({ page, visit }) => {
      await visit("select/Below");
      const { x, y } = await middle(trigger(page));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await expect(list(page)).toBeVisible();
      await page.mouse.move(x + 500, y + 300, { steps: 4 });
      await page.mouse.up();
      await expect(list(page)).toBeHidden();
    });

    test("modal locks scrolling and the page, not modal does not", async ({ page, visit }) => {
      const overflow = (): Promise<string> => page.evaluate(() => getComputedStyle(document.documentElement).overflowY);
      await visit("select/Below");
      await open(page);
      expect(await overflow()).toBe("hidden");
      await visit("select/NotModal");
      await open(page);
      expect(await overflow()).toBe("visible");
    });
  });

  test.describe("typing", () => {
    test("finds an item in the open list", async ({ page, visit }) => {
      await visit("select/PlaceholderBelow");
      await open(page);
      await page.keyboard.type("ch");
      await expect(option(page, "Cherry")).toBeFocused();
    });

    test("selects on the closed trigger", async ({ page, visit, calls }) => {
      await visit("select/Placeholder");
      await trigger(page).focus();
      await page.keyboard.press("b");
      await expect(trigger(page)).toHaveText("Banana");
      await expect(list(page)).toBeHidden();
      expect(await calls("change")).toEqual([["banana"]]);
    });

    test("skips a disabled item", async ({ page, visit, calls }) => {
      await visit("select/DisabledItem");
      await trigger(page).focus();
      await page.keyboard.press("b");
      expect(await calls("change")).toEqual([]);
      await open(page);
      await page.waitForTimeout(550);
      await page.keyboard.press("b");
      await expect(option(page, "Apple")).toBeFocused();
    });

    test("does nothing on the closed trigger of a multiple select", async ({ page, visit, calls }) => {
      await visit("select/Multiple");
      await trigger(page).focus();
      await page.keyboard.press("b");
      expect(await calls("change")).toEqual([]);
    });
  });

  test.describe("several values", () => {
    test("adds, takes away and stays open", async ({ page, visit, calls }) => {
      await visit("select/Multiple");
      await expect(trigger(page)).toHaveText("Choose");
      await open(page);
      await expect(list(page)).toHaveAttribute("aria-multiselectable", "true");
      await option(page, "Cherry").click();
      await option(page, "Apple").click();
      await expect(list(page)).toBeVisible();
      await expect(trigger(page)).toHaveText("Cherry, Apple");
      await option(page, "Cherry").click();
      await expect(option(page, "Cherry")).toBeFocused();
      await expect(trigger(page)).toHaveText("Apple");
      await option(page, "Apple").click();
      await expect(trigger(page)).toHaveText("Choose");
      expect(await calls("change")).toEqual([[["cherry"]], [["cherry", "apple"]], [["apple"]], [[]]]);
    });

    test("starts with its values and sends each", async ({ page, visit, calls }) => {
      await visit("select/MultipleDefault");
      await expect(trigger(page)).toHaveText("Cherry, Apple");
      expect(await sent(page, calls)).toEqual([["fruit", "cherry"], ["fruit", "apple"]]);
    });

    test("is required until one is picked", async ({ page, visit, calls }) => {
      await visit("select/MultipleRequired");
      expect(await sent(page, calls)).toBeUndefined();
      await open(page);
      await option(page, "Apple").click();
      await page.keyboard.press("Escape");
      expect(await sent(page, calls)).toEqual([["fruit", "apple"]]);
    });
  });

  test.describe("values and labels", () => {
    test("a value that is not among the items is shown as it is", async ({ page, visit }) => {
      await visit("select/Unknown");
      await expect(trigger(page)).toHaveText("durian");
    });

    test("without items the value itself is shown, and keeps its type", async ({ page, visit, calls }) => {
      await visit("select/Numbers");
      await expect(trigger(page, "Any")).toHaveText("2");
      await open(page, "Any");
      await option(page, "One").click();
      await expect(trigger(page, "Any")).toHaveText("1");
      expect(await calls("change")).toEqual([[1]]);
    });

    test("an object is shown by its label and sent by its value", async ({ page, visit, calls }) => {
      await visit("select/Objects");
      await expect(trigger(page, "Any")).toHaveText("Canada");
      await open(page, "Any");
      await option(page, "USA").click();
      await expect(trigger(page, "Any")).toHaveText("United States");
      expect(await calls("change")).toEqual([[{ value: "us", label: "United States" }]]);
      expect(await sent(page, calls)).toEqual([["any", "us"]]);
    });

    test("itemToStringLabel, itemToStringValue and isItemEqualToValue", async ({ page, visit, calls }) => {
      await visit("select/Custom");
      expect(await sent(page, calls)).toEqual([["person", "person-2"]]);
      await open(page, "Person");
      await expect(option(page, "Grace")).toHaveAttribute("aria-selected", "true");
      await option(page, "Ada").click();
      await expect(trigger(page, "Person")).toHaveText("ADA");
      expect(await sent(page, calls)).toEqual([["person", "person-1"]]);
    });

    test("labels may be elements", async ({ page, visit }) => {
      await visit("select/Rich");
      await expect(trigger(page, "Rich").locator("b")).toHaveText("Bold");
      await open(page, "Rich");
      await option(page, "B").click();
      await expect(trigger(page, "Rich").locator("i")).toHaveText("Slanted");
      await expect(trigger(page, "Rich").locator("b")).toHaveCount(0);
    });

    test("items may be a record", async ({ page, visit }) => {
      await visit("select/Record");
      await expect(trigger(page, "Letter")).toHaveText("Letter A");
      await open(page, "Letter");
      await option(page, "B").click();
      await expect(trigger(page, "Letter")).toHaveText("Letter B");
    });

    test("children as a function write the value", async ({ page, visit }) => {
      await visit("select/Written");
      await expect(trigger(page)).toHaveText("It is apple");
      await open(page);
      await option(page, "Cherry").click();
      await expect(trigger(page)).toHaveText("It is cherry");
    });

    test("fixed children stay", async ({ page, visit }) => {
      await visit("select/Fixed");
      await open(page);
      await option(page, "Cherry").click();
      await expect(trigger(page)).toHaveText("Always");
    });
  });

  test.describe("in a form", () => {
    test("reset brings the first value back", async ({ page, visit }) => {
      await visit("select/Placeholder");
      await open(page);
      await option(page, "Cherry").click();
      await expect(trigger(page)).toHaveText("Cherry");
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(trigger(page)).toHaveText("Choose");
      await expect(trigger(page)).toHaveAttribute("data-placeholder", "");
      await open(page);
      await expect(option(page, "Cherry")).toHaveAttribute("aria-selected", "false");
    });

    test("required stops the form and points at the trigger", async ({ page, visit, calls }) => {
      await visit("select/Required");
      await expect(trigger(page)).toHaveAttribute("aria-required", "true");
      expect(await sent(page, calls)).toBeUndefined();
      await expect(trigger(page)).toBeFocused();
    });

    test("what the browser fills in is taken over", async ({ page, visit, calls }) => {
      await visit("select/Basic");
      await store(page).evaluate((element: HTMLSelectElement) => {
        element.value = "cherry";
        element.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await expect(trigger(page)).toHaveText("Cherry");
      expect(await calls("change")).toEqual([["cherry"]]);
    });

    test("a refused fill is put back", async ({ page, visit }) => {
      await visit("select/Refused");
      await store(page).evaluate((element: HTMLSelectElement) => {
        element.value = "cherry";
        element.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await expect(trigger(page)).toHaveText("Pick one");
      await expect(store(page)).toHaveValue("");
    });

    test("a label points at the trigger and names the list", async ({ page, visit }) => {
      await visit("select/Labelled");
      await expect(trigger(page, "Your fruit")).toHaveAttribute("aria-invalid", "true");
      await page.getByText("Your fruit").click();
      await open(page, "Your fruit");
      await expect(page.getByRole("listbox", { name: "Your fruit" })).toBeVisible();
    });
  });

  test.describe("placing", () => {
    for (const [name, edge] of [["Aligned", "left"], ["AlignedRtl", "right"]] as const) {
      test(`the selected text lies on the value in ${name}, again after reopening`, async ({ page, visit }) => {
        await visit(`select/${name}`);
        const value = await middle(trigger(page).locator("[data-slot=select-value]"));
        for (let round = 0; round < 2; round += 1) {
          await trigger(page).click();
          const text = option(page, "Banana").locator("div");
          const words = await text.evaluate((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            const box = range.getBoundingClientRect();
            return { left: box.left, right: box.right, y: box.top + box.height / 2 };
          });
          expect(Math.abs(words.y - value.y)).toBeLessThan(1);
          expect(Math.abs(words[edge] - value[edge])).toBeLessThan(1);
          expect((await page.locator("[data-slot=select-content]").boundingBox())!.height).toBeLessThan(150);
          await page.keyboard.press("Escape");
          await expect(list(page)).toBeHidden();
        }
      });
    }

    test("a list that has no room over its trigger goes to its side without a try", async ({ page, visit }) => {
      await visit("select/NearTop");
      const popup = page.locator("[data-slot=select-content]");
      await popup.evaluate((element) => {
        new MutationObserver((changes) => (element.dataset.changes = `${+(element.dataset.changes ?? 0) + changes.length}`)).observe(element, { attributeFilter: ["data-over"] });
      });
      await page.getByRole("combobox").click();
      await expect(popup).toBeVisible();
      await expect(popup).not.toHaveAttribute("data-over");
      await expect(popup).not.toHaveAttribute("data-changes");
    });

    test("a long list shows its selected row over the trigger, with arrows that scroll", async ({ page, visit }) => {
      await visit("select/LongMiddle");
      const value = await middle(trigger(page, "Row"));
      await trigger(page, "Row").click();
      expect(Math.abs((await middle(option(page, "Row 30"))).y - value.y)).toBeLessThan(2);
      const down = page.locator("[data-slot=select-scroll-down-button]");
      const up = page.locator("[data-slot=select-scroll-up-button]");
      await expect(up).toBeVisible();
      const to = await middle(down);
      await page.mouse.move(to.x, to.y - 30);
      await page.mouse.move(to.x, to.y, { steps: 3 });
      await expect(option(page, "Row 60")).toBeInViewport({ timeout: 15000 });
      await expect(down).toBeHidden();
      const back = await middle(up);
      await page.mouse.move(back.x, back.y + 30);
      await page.mouse.move(back.x, back.y, { steps: 3 });
      await expect(option(page, "Row 1")).toBeInViewport({ timeout: 15000 });
      await expect(up).toBeHidden();
    });

    for (const [name, row, arrow] of [["LongTop", "Row 1", "up"], ["LongEnd", "Row 60", "down"]] as const) {
      test(`${name} grows as it is scrolled and stays in the window`, async ({ page, visit }) => {
        await visit(`select/${name}`);
        const value = await middle(trigger(page, "Row"));
        await trigger(page, "Row").click();
        const popup = page.locator("[data-slot=select-content]");
        expect(Math.abs((await middle(option(page, row))).y - value.y)).toBeLessThan(2);
        await expect(page.locator(`[data-slot=select-scroll-${arrow}-button]`)).toBeHidden();
        const before = (await popup.boundingBox())!.height;
        await list(page).evaluate((element, down) => element.scrollBy(0, down ? 120 : -120), arrow === "up");
        await expect.poll(async () => (await popup.boundingBox())!.height).toBeGreaterThan(before);
        const box = (await popup.boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(9);
        expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height - 9);
      });
    }

    test("too near the edge it opens below", async ({ page, visit }) => {
      await visit("select/NearTop");
      await trigger(page, "Row").click();
      const from = (await trigger(page, "Row").boundingBox())!;
      await settled(page);
      expect((await page.locator("[data-slot=select-content]").boundingBox())!.y).toBeGreaterThanOrEqual(from.y + from.height);
      await expect(option(page, "Row 30")).toBeInViewport();
    });

    test("side, align and offsets", async ({ page, visit }) => {
      await visit("select/Offset");
      await trigger(page).click();
      await settled(page);
      const from = (await trigger(page).boundingBox())!;
      const to = (await page.locator("[data-slot=select-content]").boundingBox())!;
      expect(to.x).toBeCloseTo(from.x + from.width + 12, 0);
      expect(to.y).toBeCloseTo(from.y + 7, 0);
    });

    test("a new size of the window closes an aligned list", async ({ page, visit }) => {
      await visit("select/Aligned");
      await trigger(page).click();
      await expect(list(page)).toBeVisible();
      await page.setViewportSize({ width: 900, height: 600 });
      await expect(list(page)).toBeHidden();
    });
  });

  test.describe("more of the sources", () => {
    test("defaultOpen opens, and a click selects and closes", async ({ page, visit, calls }) => {
      await visit("select/Open");
      await expect(list(page)).toBeVisible();
      await option(page, "Banana").click();
      await expect(list(page)).toBeHidden();
      expect(await calls("change")).toEqual([["banana"]]);
    });

    test("form and autoComplete reach the control", async ({ page, visit, calls }) => {
      await visit("select/External");
      await expect(store(page).first()).toHaveAttribute("autocomplete", "country-name");
      await page.getByRole("button", { name: "Send other" }).click();
      expect(await calls("other")).toEqual([[[["fruit", "apple"], ["more", "cherry"], ["more", "apple"]]]]);
      await page.getByRole("button", { name: "Send", exact: true }).click();
      expect(await calls("submit")).toEqual([[[]]]);
    });

    test("a disabled multiple select is not sent", async ({ page, visit, calls }) => {
      await visit("select/DisabledMultiple");
      await expect(trigger(page)).toHaveText("Cherry, Apple");
      expect(await sent(page, calls)).toEqual([]);
    });

    test("several objects with itemToStringValue and isItemEqualToValue", async ({ page, visit, calls }) => {
      await visit("select/PeopleMultiple");
      await expect(trigger(page, "People")).not.toHaveAttribute("data-placeholder");
      await expect(trigger(page, "People")).toHaveText("?");
      await open(page, "People");
      await expect(option(page, "Grace")).toHaveAttribute("aria-selected", "true");
      await expect(option(page, "Ada")).toHaveAttribute("aria-selected", "false");
      await option(page, "Ada").click();
      await page.keyboard.press("Escape");
      expect(await sent(page, calls)).toEqual([["person", "person-2"], ["person", "person-1"]]);
    });

    for (const [name, text] of [["RecordUnknown", "z"], ["RecordNull", "None"], ["RecordMultiple", "Letter B, Letter A"], ["RawMultiple", "b, a"], ["WrittenMultiple", "2 letters"], ["FixedMultiple", "Always"]] as const) {
      test(`${name} shows ${text}`, async ({ page, visit }) => {
        await visit(`select/${name}`);
        await expect(trigger(page, "Letter")).toHaveText(text);
      });
    }

    test("labels of a record and of several values, and the placeholder, may be elements", async ({ page, visit }) => {
      const letter = trigger(page, "Letter");
      await visit("select/RecordRich");
      await expect(letter.locator("b")).toHaveText("Bold");
      await visit("select/RichMultiple");
      await expect(letter.locator("b")).toHaveText("Bold");
      await expect(letter.locator("i")).toHaveText("Slanted");
      await expect(letter).toHaveText("Bold, Slanted");
      await visit("select/RecordEmpty");
      await expect(letter.locator("u")).toHaveText("Choose");
      await expect(letter).toHaveAttribute("data-placeholder", "");
    });

    test("Space while typing belongs to the text", async ({ page, visit, calls }) => {
      await visit("select/Towns");
      await open(page);
      await page.keyboard.type("new y");
      await expect(option(page, "New York")).toBeFocused();
      await expect(list(page)).toBeVisible();
      expect(await calls("change")).toEqual([]);
      await option(page, "Boston").click();
      await expect(trigger(page)).toHaveText("Boston");
    });

    test("the same letter goes round and skips what is disabled", async ({ page, visit }) => {
      await visit("select/Towns");
      await open(page);
      for (const name of ["Boston", "Baltimore", "Boston", "Baltimore"]) {
        await page.keyboard.press("b");
        await expect(option(page, name)).toBeFocused();
      }
    });

    test("the closed trigger skips what is disabled, and starts over after a reset", async ({ page, visit, calls }) => {
      await visit("select/Towns");
      await trigger(page).focus();
      await page.keyboard.press("b");
      await page.keyboard.press("b");
      expect(await calls("change")).toEqual([["bo"], ["ba"]]);
      await page.getByRole("button", { name: "Reset" }).click();
      await expect(trigger(page)).toHaveText("");
      await trigger(page).focus();
      await page.waitForTimeout(550);
      await page.keyboard.press("b");
      await expect(trigger(page)).toHaveText("Boston");
    });

    test("press, drag and release selects without highlighting on hover, and calls onClick", async ({ page, visit, calls }) => {
      for (const [name, row] of [["NoHover", "Banana"], ["Handler", "Apple"]] as const) {
        await visit(`select/${name}`);
        const { x, y } = await middle(trigger(page));
        await page.mouse.move(x, y);
        await page.mouse.down();
        await settled(page);
        const to = await middle(option(page, row));
        await page.mouse.move(to.x, to.y, { steps: 8 });
        await page.mouse.up();
        await expect(trigger(page)).toHaveText(row);
      }
      expect(await calls("click")).toEqual([["apple"]]);
    });

    test("press, drag and release on an item that refuses does not select", async ({ page, visit, calls }) => {
      await visit("select/Handler");
      const { x, y } = await middle(trigger(page));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await settled(page);
      const to = await middle(option(page, "Banana"));
      await page.mouse.move(to.x, to.y, { steps: 8 });
      await page.mouse.up();
      await expect(trigger(page)).toHaveText("Choose");
      expect(await calls("change")).toEqual([]);
    });

    test("a small movement selects only after the opening delay", async ({ page, visit, calls }) => {
      await visit("select/Aligned");
      const { x, y } = await middle(trigger(page));
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + 2);
      await page.mouse.up();
      await expect(list(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(list(page)).toBeHidden();
      await page.mouse.move(x, y);
      await page.mouse.down();
      await expect(list(page)).toBeVisible();
      await page.waitForTimeout(450);
      await page.mouse.move(x, y + 2);
      await page.mouse.up();
      await expect(list(page)).toBeHidden();
    });

    test("in a popover, a choice and Escape leave it open, and one press outside closes it", async ({ page, visit }) => {
      await visit("select/InPopover");
      const popover = page.getByRole("dialog");
      await page.getByRole("button", { name: "Open popover" }).click();
      await trigger(page).click();
      await expect(list(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(list(page)).toBeHidden();
      await expect(popover).toBeVisible();
      await trigger(page).click();
      await option(page, "Banana").click();
      await expect(trigger(page)).toHaveText("Banana");
      await expect(popover).toBeVisible();
      await page.mouse.click(2, 600);
      await expect(popover).toBeHidden();
    });
  });

  test("Escape in a dialog closes the list alone", async ({ page, visit }) => {
    await visit("select/InDialog");
    await page.getByRole("button", { name: "Open dialog" }).click();
    await trigger(page).click();
    await expect(list(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(page.getByRole("dialog")).toBeVisible();
    await trigger(page).click();
    await option(page, "Cherry").click();
    await expect(trigger(page)).toHaveText("Cherry");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test.describe("rows that change", () => {
    const drop = (page: Page, value: string): Promise<void> => list(page).evaluate((element, key) => element.querySelector(`[data-value="${key}"]`)!.remove(), value);
    const dropHidden = (page: Page, value: string): Promise<void> => page.locator(`[role=option][data-value="${value}"]`).evaluate((element) => element.remove());

    test("the keys go over the rows that are left", async ({ page, visit }) => {
      await visit("select/LongTop");
      await open(page, "Row");
      await list(page).evaluate((element) => [...element.querySelectorAll("[role=option]")].slice(1, 58).forEach((row) => row.remove()));
      for (const name of ["Row 59", "Row 60", "Row 60"]) {
        await page.keyboard.press("ArrowDown");
        await expect(option(page, name)).toBeFocused();
      }
    });

    test("a value whose row goes away falls back to the first value, then to none", async ({ page, visit, calls }) => {
      await visit("select/Rest");
      await trigger(page).click();
      await option(page, "Cherry").click();
      await dropHidden(page, "cherry");
      await expect(trigger(page)).toHaveText("Banana");
      await open(page);
      await expect(option(page, "Banana")).toHaveAttribute("aria-selected", "true");
      await drop(page, "banana");
      await expect(trigger(page)).toHaveAttribute("data-placeholder", "");
      await expect(trigger(page)).toHaveText("");
      await expect(page.locator("[role=option][aria-selected=true]")).toHaveCount(0);
      expect(await calls("change")).toEqual([["cherry"], ["banana"], [null]]);
    });

    test("a value whose row goes away is not picked again when the row comes back", async ({ page, visit }) => {
      await visit("select/PlaceholderBelow");
      await open(page);
      await option(page, "Apple").click();
      await open(page);
      await list(page).evaluate((element) => {
        const row = element.querySelector<HTMLElement>("[data-value=apple]")!;
        row.remove();
        setTimeout(() => element.append(row), 50);
      });
      await expect(option(page, "Apple")).toBeVisible();
      await expect(option(page, "Apple")).toHaveAttribute("aria-selected", "false");
      await expect(trigger(page)).toHaveText("Choose");
    });

    test("several values lose what goes away", async ({ page, visit, calls }) => {
      await visit("select/MultipleDefault");
      await dropHidden(page, "cherry");
      await expect(trigger(page)).toHaveText("Apple");
      await dropHidden(page, "apple");
      await expect(trigger(page)).toHaveAttribute("data-placeholder", "");
      await expect(page.locator("[role=option][aria-selected=true]")).toHaveCount(0);
      expect(await calls("change")).toEqual([[["apple"]], [[]]]);
    });
  });

  test.describe("names and attributes", () => {
    test("the root names the trigger, the content the popup, and the field that is sent has a name of its own", async ({ page, visit }) => {
      await visit("select/Named");
      await expect(trigger(page)).toHaveId("mine");
      await trigger(page).click();
      await expect(page.locator("#own-popup")).toBeVisible();
      await expect(list(page)).toHaveAttribute("aria-labelledby", "mine");
      await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
      await option(page, "Banana").click();
      await expect(page.locator("#own-popup")).toBeHidden();
      await expect(trigger(page)).toHaveText("Banana");
      await expect(store(page)).toHaveAttribute("name", "fruit");
      await expect(store(page)).toHaveAttribute("id", /-store$/);
      await visit("select/Bare");
      await expect(store(page)).not.toHaveAttribute("name");
      await expect(store(page)).toHaveAttribute("id", /-store$/);
    });

    test("an empty value counts as none, and shows its label or the placeholder", async ({ page, visit }) => {
      for (const [name, text] of [["EmptyKey", "Default"], ["Basic", "Pick one"], ["NullLabel", "Choose"]] as const) {
        await visit(`select/${name}`);
        await expect(trigger(page)).toHaveAttribute("data-placeholder", "");
        await expect(trigger(page)).toHaveText(text);
      }
    });

    test("data-popup-side tells the side while it is open", async ({ page, visit }) => {
      await visit("select/Offset");
      await expect(trigger(page)).not.toHaveAttribute("data-popup-side");
      await trigger(page).click();
      await expect(trigger(page)).toHaveAttribute("data-popup-side", "right");
      await page.keyboard.press("Escape");
      await expect(trigger(page)).not.toHaveAttribute("data-popup-side");
      await visit("select/Aligned");
      await trigger(page).click();
      await expect(trigger(page)).toHaveAttribute("data-popup-side", "none");
    });

    test("forwards props, class and style to every part", async ({ page, visit }) => {
      await visit("select/Parts");
      const roles = { trigger: "combobox", value: null, popup: "presentation", group: "group", label: "presentation", item: "option", separator: "separator" };
      for (const [part, role] of Object.entries(roles)) {
        const one = page.getByTestId(part);
        await expect(one).toHaveAttribute("lang", "fr");
        await expect(one).toHaveClass(/(^| )custom( |$)/);
        await expect(one).toHaveCSS("color", "rgb(0, 128, 0)");
        if (role) await expect(one).toHaveAttribute("role", role);
      }
    });
  });

  test.describe("clicks that are no press", () => {
    test("a click selects without a highlight, a click by a program does not", async ({ page, visit, calls }) => {
      await visit("select/NoHover");
      await trigger(page).click();
      await expect(option(page, "Apple")).not.toBeFocused();
      await option(page, "Apple").evaluate((element: HTMLElement) => element.click());
      expect(await calls("change")).toEqual([]);
      await expect(list(page)).toBeVisible();
      await option(page, "Banana").click();
      await expect(trigger(page)).toHaveText("Banana");
    });

    for (const name of ["DisabledRoot", "ReadOnly"])
      test(`nothing is chosen in a list that must not open (${name})`, async ({ page, visit, calls }) => {
        await visit(`select/${name}`);
        const before = await trigger(page).textContent();
        await page.locator("[role=option][data-value=cherry]").dispatchEvent("click", { detail: 1 });
        await store(page).evaluate((element: HTMLSelectElement) => {
          element.value = "cherry";
          element.dispatchEvent(new Event("change", { bubbles: true }));
        });
        await expect(trigger(page)).toHaveText(before!);
        await expect(store(page)).not.toHaveValue("cherry");
        expect(await calls("change")).toEqual([]);
      });

    test("a quick release over the first item keeps the placeholder", async ({ page, visit, calls }) => {
      await visit("select/Placeholder");
      const at = await middle(trigger(page));
      await page.mouse.move(at.x, at.y);
      await page.mouse.down();
      await expect(option(page, "Apple")).toBeFocused();
      await page.mouse.move(at.x + 2, at.y + 1);
      await page.mouse.up();
      expect(await calls("change")).toEqual([]);
      await expect(trigger(page)).toHaveText("Choose");
    });

    test("small movements over several items add up to a drag", async ({ page, visit, calls }) => {
      await visit("select/DefaultBelow");
      const at = await middle(trigger(page));
      await page.mouse.move(at.x, at.y);
      await page.mouse.down();
      await settled(page);
      const to = await middle(option(page, "Cherry"));
      await page.mouse.move(to.x, to.y - 6);
      await page.mouse.move(to.x, to.y - 2);
      await page.mouse.move(to.x, to.y + 3);
      await page.mouse.up();
      expect(await calls("change")).toEqual([["cherry"]]);
    });
  });

  test.describe("placing under odd conditions", () => {
    const words = (part: Locator): Promise<{ left: number; right: number; y: number }> =>
      part.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const box = range.getBoundingClientRect();
        return { left: box.left, right: box.right, y: box.top + box.height / 2 };
      });

    for (const zoom of [0.9, 1.25])
      test(`the selected text lies on the value at a zoom of ${zoom}, and the list grows`, async ({ page, visit }) => {
        await visit("select/Aligned");
        await page.evaluate((factor) => (document.documentElement.style.zoom = `${factor}`), zoom);
        await trigger(page).click();
        await expect(trigger(page)).toHaveAttribute("data-popup-side", "none");
        const [text, value] = [await words(option(page, "Banana").locator("div")), await words(trigger(page).locator("[data-slot=select-value]"))];
        expect(Math.abs(text.y - value.y)).toBeLessThan(1.5);
        expect(Math.abs(text.left - value.left)).toBeLessThan(1.5);
        await visit("select/LongMiddle");
        await page.evaluate((factor) => (document.documentElement.style.zoom = `${factor}`), zoom);
        await trigger(page, "Row").click();
        await expect(trigger(page, "Row")).toHaveAttribute("data-popup-side", "none");
        await list(page).evaluate((element) => element.scrollTo(0, element.scrollHeight));
        await expect(option(page, "Row 60")).toBeInViewport();
        await expect.poll(() => list(page).evaluate((element) => element.scrollHeight - element.clientHeight - element.scrollTop)).toBeLessThan(2);
        const box = (await page.locator("[data-slot=select-content]").boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
      });

    test("a padding of the popup does not shift the text", async ({ page, visit }) => {
      await visit("select/Aligned");
      await restyle(page, "[data-slot=select-content] [role=option] { padding-inline-start: 37px !important; }");
      await trigger(page).click();
      const [text, value] = [await words(option(page, "Banana").locator("div")), await words(trigger(page).locator("[data-slot=select-value]"))];
      expect(Math.abs(text.left - value.left)).toBeLessThan(1);
    });

    for (const [name, edge] of [["AlignedNone", "left"], ["AlignedNoneRtl", "right"]] as const)
      test(`without a selected row the popup begins where the trigger begins (${name})`, async ({ page, visit }) => {
        await visit(`select/${name}`);
        await trigger(page).click();
        const [popup, from] = [await middle(page.locator("[data-slot=select-content]")), await middle(trigger(page))];
        expect(Math.abs(popup[edge] - from[edge])).toBeLessThan(1);
      });

    test("rows of a broken height: a short list stays on the value, a long one scrolls to its true ends", async ({ page, visit }) => {
      const css = "[role=option] { height: 28.4px !important; }";
      await visit("select/Aligned");
      await restyle(page, css);
      await trigger(page).click();
      await expect(trigger(page)).toHaveAttribute("data-popup-side", "none");
      const [text, value] = [await words(option(page, "Banana").locator("div")), await words(trigger(page).locator("[data-slot=select-value]"))];
      expect(Math.abs(text.y - value.y)).toBeLessThan(1.5);
      for (const way of ["up", "down"]) await expect(page.locator(`[data-slot=select-scroll-${way}-button]`)).toBeHidden();
      await visit("select/LongMiddle");
      await restyle(page, css);
      await trigger(page, "Row").click();
      const rest = (): Promise<number> => list(page).evaluate((element) => element.scrollHeight - element.clientHeight - element.scrollTop);
      for (const [way, row, away] of [["down", "Row 60", -30], ["up", "Row 1", 30]] as const) {
        const arrow = page.locator(`[data-slot=select-scroll-${way}-button]`);
        const to = await middle(arrow);
        await page.mouse.move(to.x, to.y + away);
        await page.mouse.move(to.x, to.y, { steps: 3 });
        await expect(option(page, row)).toBeInViewport({ timeout: 15000 });
        await expect(arrow).toBeHidden();
        expect(way === "down" ? await rest() : await list(page).evaluate((element) => element.scrollTop)).toBeLessThan(1);
      }
    });
  });

  test.describe("by touch", () => {
    test.use({ hasTouch: true });

    const locked = (page: Page): Promise<boolean> => page.evaluate(() => getComputedStyle(document.documentElement).overflowY === "hidden");

    test("it opens below, again after closing, and leaves the scrolling", async ({ page, visit }) => {
      await visit("select/Aligned");
      const popup = page.locator("[data-slot=select-content]");
      for (let round = 0; round < 2; round += 1) {
        await trigger(page).tap();
        await expect(list(page)).toBeVisible();
        await expect(trigger(page)).toHaveAttribute("data-popup-side", "bottom");
        const from = (await trigger(page).boundingBox())!;
        expect((await popup.boundingBox())!.y).toBeGreaterThanOrEqual(from.y + from.height);
        expect(await locked(page)).toBe(false);
        await trigger(page).tap();
        await expect(list(page)).toBeHidden();
        await expect(popup).not.toHaveAttribute("data-over");
      }
    });

    test("a list as wide as the screen locks the scrolling", async ({ page, visit }) => {
      await visit("select/TouchWide");
      await trigger(page).tap();
      await expect(list(page)).toBeVisible();
      expect(await locked(page)).toBe(true);
    });

    test("the selected item has the highlight when it opens again", async ({ page, visit }) => {
      await visit("select/Rest");
      await trigger(page).tap();
      await option(page, "Cherry").tap();
      await expect(list(page)).toBeHidden();
      await trigger(page).tap();
      await expect(option(page, "Cherry")).toBeFocused();
    });

    test("it follows a trigger that moved between two openings", async ({ page, visit }) => {
      await visit("select/Aligned");
      const popup = page.locator("[data-slot=select-content]");
      await trigger(page).tap();
      await page.touchscreen.tap(4, 4);
      await expect(list(page)).toBeHidden();
      await restyle(page, "body { padding-top: 330px; }");
      await trigger(page).tap();
      await expect(list(page)).toBeVisible();
      await settled(page);
      const [from, to] = [(await trigger(page).boundingBox())!, (await popup.boundingBox())!];
      const gap = to.y > from.y ? to.y - from.y - from.height : from.y - to.y - to.height;
      expect(gap).toBeCloseTo(4, 0);
      expect(to.y).toBeGreaterThanOrEqual(0);
      expect(to.y + to.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    });
  });

  test.describe("in a popover that the pointer uses", () => {
    test("after opening it again by a held press, one press outside closes the popover", async ({ page, visit }) => {
      await visit("select/ModalInPopover");
      const popover = page.getByRole("dialog");
      await page.getByRole("button", { name: "Open popover" }).click();
      await trigger(page).hover();
      await page.mouse.down();
      await expect(option(page, "Banana")).toBeFocused();
      await page.mouse.up();
      await option(page, "Cherry").click();
      await expect(list(page)).toBeHidden();
      await expect(popover).toBeVisible();
      await page.mouse.move(600, 600);
      await page.mouse.down();
      await page.waitForTimeout(100);
      await page.mouse.up();
      await expect(popover).toBeHidden();
    });

    test("a press that ends outside closes the list alone, the next one the popover", async ({ page, visit }) => {
      await visit("select/ModalInPopover");
      const popover = page.getByRole("dialog");
      await page.getByRole("button", { name: "Open popover" }).click();
      await trigger(page).hover();
      await page.mouse.down();
      await expect(list(page)).toBeVisible();
      await page.mouse.move(900, 600, { steps: 4 });
      await page.mouse.up();
      await expect(list(page)).toBeHidden();
      await expect(popover).toBeVisible();
      await page.mouse.click(900, 600);
      await expect(popover).toBeHidden();
    });

    test("a modal popover stays when an item is chosen", async ({ page, visit }) => {
      await visit("select/InModalPopover");
      await page.getByRole("button", { name: "Open popover" }).click();
      await trigger(page).click();
      await option(page, "Banana").click();
      await expect(list(page)).toBeHidden();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(trigger(page)).toHaveText("Banana");
    });
  });
});
