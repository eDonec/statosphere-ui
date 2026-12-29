import type { Locator, Page } from "@playwright/test";
import { expect, finish, restyle, settled, test } from "./support.ts";

const dialog = (page: Page): Locator => page.getByRole("dialog");
const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const corner = [1270, 710] as const;
const isOpen = (page: Page, id: string): Promise<boolean> =>
  page.getByTestId(id).evaluate((element) => element.closest("dialog")!.matches(":is([open],:popover-open)"));

async function opened(page: Page, name = "Open"): Promise<void> {
  await button(page, name).click();
  await expect(dialog(page)).toBeVisible();
  await settled(page);
}

test.describe("Dialog", () => {
  test("opens from its trigger, focuses inside and is named by its title and description", async ({ page, visit }) => {
    await visit("dialog/Basic");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Open" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName("Title");
    await expect(dialog).toHaveAccessibleDescription("Description");
    await expect(page.getByLabel("Name")).toBeFocused();
  });

  test("closes with Escape and returns focus to the trigger", async ({ page, visit }) => {
    await visit("dialog/Basic");
    await page.getByRole("button", { name: "Open" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open" })).toBeFocused();
  });

  test("closes from the close button and from a DialogClose", async ({ page, visit }) => {
    await visit("dialog/Basic");
    for (const name of ["Close", "Cancel"]) {
      await page.getByRole("button", { name: "Open" }).click();
      await page.getByRole("button", { name }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  });

  test("closes on a press outside and not on a press inside", async ({ page, visit }) => {
    await visit("dialog/Basic");
    await page.getByRole("button", { name: "Open" }).click();
    await page.getByText("Description").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("the page does not scroll while a modal dialog is open", async ({ page, visit }) => {
    await visit("dialog/Tall");
    await page.getByRole("button", { name: "Open" }).click();
    for (const [x, y] of [[10, 10], [640, 360]] as const) {
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(200);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(200);
    }
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.keyboard.press("Escape");
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });

  for (const kind of ["Contained", "Detached", "Several"] as const) {
    test.describe(`with ${{ Contained: "a trigger inside", Detached: "a trigger elsewhere", Several: "several triggers elsewhere" }[kind]}`, () => {
      test("closes and opens again, each time by Escape, a press outside and the button", async ({ page, visit }) => {
        await visit(`dialog/${kind}`);
        const ways = [() => page.keyboard.press("Escape"), () => page.mouse.click(...corner), () => button(page, "Close").click()];
        for (const close of [...ways, ...ways]) {
          await opened(page);
          await close();
          await expect(dialog(page)).toHaveCount(0);
        }
      });

      test("says what the trigger opens and whether it is open", async ({ page, visit }) => {
        await visit(`dialog/${kind}`);
        const trigger = page.locator("button", { hasText: /^Open$/ });
        const other = page.locator("button", { hasText: "Open another" });
        const id = await page.locator("dialog").getAttribute("id");
        await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
        await expect(trigger).toHaveAttribute("aria-controls", id!);
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(trigger).not.toHaveAttribute("data-popup-open");
        await opened(page);
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(trigger).toHaveAttribute("data-popup-open", "");
        if (kind === "Several") {
          await expect(other).toHaveAttribute("aria-expanded", "false");
          await expect(other).not.toHaveAttribute("data-popup-open");
        }
        await page.keyboard.press("Escape");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(trigger).not.toHaveAttribute("data-popup-open");
        if (kind !== "Several") return;
        await opened(page, "Open another");
        await expect(other).toHaveAttribute("aria-expanded", "true");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await page.keyboard.press("Escape");
        await expect(dialog(page)).toHaveCount(0);
        await expect(other).toHaveAttribute("aria-expanded", "false");
        await expect(other).toBeFocused();
      });

      test("modal: the rest of the page is out of reach", async ({ page, visit }) => {
        await visit(`dialog/${kind}`);
        await opened(page);
        await expect(page.getByRole("button", { name: "After" })).toHaveCount(1);
        await page.locator("button", { hasText: "After" }).evaluate((element) => element.focus());
        await expect(page.locator("button", { hasText: "After" })).not.toBeFocused();
        const box = (await page.locator("button", { hasText: "After" }).boundingBox())!;
        expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest("dialog") !== null, [box.x + 2, box.y + 2])).toBe(true);
      });

      test("modal={false}: the rest of the page stays in reach, and has no layer over it", async ({ page, visit, browserName }) => {
        await visit(`dialog/Loose${kind}`);
        await opened(page);
        await expect(page.locator("[data-slot=dialog-overlay]")).toBeHidden();
        const box = (await button(page, "After").boundingBox())!;
        expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.textContent, [box.x + 2, box.y + 2])).toBe("After");
        await button(page, "After").click();
        await expect(dialog(page)).toHaveCount(0);
        if (browserName !== "webkit") await expect(button(page, "After")).toBeFocused();
      });

      for (const [option, closes] of [["Stay", false], ["False", true], ["", true]] as const)
        test(`a press outside ${closes ? "closes" : "does not close"} with disablePointerDismissal={${{ Stay: "true", False: "false", "": "undefined" }[option]}}`, async ({ page, visit }) => {
          await visit(`dialog/${option}${kind}`);
          await opened(page);
          await page.mouse.click(...corner);
          if (closes) return expect(dialog(page)).toHaveCount(0);
          await page.waitForTimeout(100);
          await expect(dialog(page)).toBeVisible();
          await page.keyboard.press("Escape");
          await expect(dialog(page)).toHaveCount(0);
        });

      test("modal: closes when the press ends, by the main button only", async ({ page, visit }) => {
        await visit(`dialog/${kind}`);
        await opened(page);
        await page.mouse.click(...corner, { button: "right" });
        await page.mouse.click(...corner, { button: "middle" });
        await expect(dialog(page)).toBeVisible();
        await page.mouse.move(...corner);
        await page.mouse.down();
        await page.waitForTimeout(50);
        await expect(dialog(page)).toBeVisible();
        await page.mouse.up();
        await expect(dialog(page)).toHaveCount(0);
      });

      test("modal={false}: closes when the press ends", async ({ page, visit }) => {
        await visit(`dialog/Loose${kind}`);
        await opened(page);
        await page.mouse.move(...corner);
        await page.mouse.down();
        await page.waitForTimeout(50);
        await expect(dialog(page)).toBeVisible();
        await page.mouse.up();
        await expect(dialog(page)).toHaveCount(0);
      });

      test("closes at once without an exit animation", async ({ page, visit }) => {
        await visit(`dialog/${kind}`);
        await restyle(page, "*,*::before{--tw-duration:0s!important;animation:none!important;transition:none!important}");
        await opened(page);
        await page.keyboard.press("Escape");
        await expect(page.getByTestId("content")).toBeHidden({ timeout: 200 });
      });

      for (const [popup, open, role] of [
        ["menu", "Open menu", "menu"],
        ["select", "Fruit", "listbox"],
      ] as const)
        test(`a press outside a ${popup} in it closes that alone`, async ({ page, visit }) => {
          await visit(`dialog/Popups${kind}`);
          await opened(page);
          await page.getByRole(popup === "menu" ? "button" : "combobox", { name: open }).click();
          await expect(page.getByRole(role)).toBeVisible();
          await page.mouse.click(...corner);
          await expect(page.getByRole(role)).toHaveCount(0);
          await expect(dialog(page)).toBeVisible();
          await page.mouse.click(...corner);
          await expect(dialog(page)).toHaveCount(0);
        });

      test("Escape in a dialog of a menu leaves the menu open", async ({ page, visit }) => {
        await visit(`dialog/InMenu${kind}`);
        await button(page, "Open menu").click();
        await page.getByRole("menuitem", { name: "Open dialog" }).click();
        await expect(dialog(page)).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(dialog(page)).toHaveCount(0);
        await expect(page.getByRole("menu")).toBeVisible();
      });

      test("goes on when what had the focus goes away under the pointer", async ({ page, visit, browserName }) => {
        await visit(`dialog/Removal${kind}`);
        await opened(page);
        await expect(button(page, "Remove me")).toBeFocused();
        await button(page, "Remove me").dispatchEvent("pointerdown");
        await expect(button(page, "Remove me")).toHaveCount(0);
        await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
        await expect(page.getByRole("textbox", { name: "Field" })).toBeFocused();
        await page.mouse.click(...corner);
        await expect(dialog(page)).toHaveCount(0);
      });
    });
  }

  test.describe("exit animation", () => {
    test.use({ contextOptions: { reducedMotion: "no-preference" } });

    for (const kind of ["Contained", "Detached", "Several"])
      test(`stays on the screen until its exit animation ends, except in WebKit (${kind})`, async ({ page, visit, browserName }) => {
        await visit(`dialog/${kind}`);
        await restyle(page, "[data-slot^=dialog]{--tw-duration:5s!important;animation-duration:5s!important} dialog{--tw-duration:5s;transition-duration:5s!important}");
        await button(page, "Open").click();
        await finish(page);
        await page.keyboard.press("Escape");
        expect(await isOpen(page, "content")).toBe(false);
        await page.waitForTimeout(100);
        await expect(page.getByTestId("content")).toBeVisible({ visible: browserName !== "webkit" });
        await finish(page);
        await expect(page.getByTestId("content")).toBeHidden();
      });
  });

  test.describe("defaultOpen", () => {
    for (const name of ["DefaultOpen", "DefaultOpenLoose"])
      test(`${name} is open from the start and closes`, async ({ page, visit }) => {
        await visit(`dialog/${name}`);
        await expect(dialog(page)).toBeVisible();
        await expect(button(page, "Close")).toBeFocused();
        await button(page, "Close").click();
        await expect(dialog(page)).toHaveCount(0);
        await opened(page);
      });
  });

  test.describe("the focus on opening", () => {
    const field = (page: Page, name: string): Locator => page.getByLabel(name, { exact: true });

    for (const [name, first] of [["Focus", "First"], ["FocusModal", "First"], ["FocusSecond", "Second"], ["FocusSecondModal", "Second"], ["FocusElsewhere", "Elsewhere"], ["FocusInForm", "First"]] as const)
      test(`goes to ${first} in ${name}, each time`, async ({ page, visit }) => {
        await visit(`dialog/${name}`);
        for (let time = 0; time < 2; time += 1) {
          await opened(page);
          await expect(field(page, first)).toBeFocused();
          await page.keyboard.press("Escape");
          await expect(dialog(page)).toHaveCount(0);
        }
      });

    test("stays on the trigger with initialFocus={false}, by mouse and by key", async ({ page, visit }) => {
      await visit("dialog/FocusNone");
      await button(page, "Open").focus();
      await page.keyboard.press("Enter");
      await expect(dialog(page)).toBeVisible();
      await expect(button(page, "Open")).toBeFocused();
    });

    test("goes to a modal dialog itself with initialFocus={false}", async ({ page, visit }) => {
      await visit("dialog/FocusNoneModal");
      await opened(page);
      await expect(dialog(page)).toBeFocused();
    });

    test.describe("by touch", () => {
      test.use({ hasTouch: true });

      for (const name of ["Focus", "FocusModal"])
        test(`goes to the dialog, so that no keyboard comes up, and to the field by key (${name})`, async ({ page, visit }) => {
          await visit(`dialog/${name}`);
          await button(page, "Open").tap();
          await expect(dialog(page)).toBeFocused();
          await page.keyboard.press("Escape");
          await expect(dialog(page)).toHaveCount(0);
          await button(page, "Open").focus();
          await page.keyboard.press("Enter");
          await expect(field(page, "First")).toBeFocused();
        });
    });

    test("trap-focus goes round, with the page in reach of the pointer", async ({ page, visit, browserName }) => {
      const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
      const back = browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab";
      await visit("dialog/Trap");
      await expect(field(page, "First")).toBeFocused();
      await page.keyboard.press(tab);
      await expect(button(page, "Second")).toBeFocused();
      await page.keyboard.press(tab);
      await expect(field(page, "First")).toBeFocused();
      await page.keyboard.press(back);
      await expect(button(page, "Second")).toBeFocused();
      await expect(page.locator("[data-slot=dialog-overlay]")).toBeHidden();
    });

    test("trap-focus holds with nothing to focus but an area that does not scroll", async ({ page, visit, browserName }) => {
      const inside = (): Promise<boolean> => page.evaluate(() => !!document.activeElement?.closest("dialog"));
      await visit("dialog/TrapScrollArea");
      await expect.poll(inside).toBe(true);
      for (const key of ["Tab", "Tab", "Shift+Tab"]) {
        await page.keyboard.press(browserName === "webkit" ? `Alt+${key}` : key);
        expect(await inside()).toBe(true);
      }
    });
  });

  test.describe("the focus on closing", () => {
    test("goes back to the trigger", async ({ page, visit }) => {
      await visit("dialog/FocusModal");
      await opened(page);
      await button(page, "Close").click();
      await expect(button(page, "Open")).toBeFocused();
    });

    for (const name of ["FinalElsewhere", "FinalBoth"])
      test(`goes to the element of finalFocus (${name})`, async ({ page, visit }) => {
        await visit(`dialog/${name}`);
        await opened(page);
        await page.keyboard.press("Escape");
        await expect(page.getByLabel("Elsewhere")).toBeFocused();
      });

    test("goes to the trigger when initialFocus was outside the dialog", async ({ page, visit }) => {
      await visit("dialog/FocusElsewhere");
      await opened(page);
      await expect(page.getByLabel("Elsewhere")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(button(page, "Open")).toBeFocused();
    });

    test("does not go to the trigger with finalFocus={false}", async ({ page, visit }) => {
      await visit("dialog/FinalNone");
      await opened(page);
      await button(page, "Close").click();
      await expect(button(page, "Open")).not.toBeFocused();
      await page.waitForTimeout(100);
      await expect(button(page, "Open")).not.toBeFocused();
    });

    test("goes to the trigger of the menu that held the trigger", async ({ page, visit }) => {
      await visit("dialog/FromMenu");
      await button(page, "Open menu").click();
      await expect(page.getByRole("menu")).toBeFocused();
      await page.getByRole("menuitem", { name: "Open dialog" }).click();
      await expect(dialog(page)).toBeVisible();
      await expect(page.getByRole("menu")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(dialog(page)).toHaveCount(0);
      await expect(button(page, "Open menu")).toBeFocused();
    });

    test("does not go into another dialog that is not modal", async ({ page, visit }) => {
      await visit("dialog/Unrelated");
      await page.getByLabel("Field").click();
      await expect(page.getByLabel("Field")).toBeFocused();
      await button(page, "Surface").click();
      await expect(button(page, "Go back")).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("alertdialog")).toHaveCount(0);
      await page.waitForTimeout(100);
      await expect(page.getByLabel("Field")).not.toBeFocused();
    });
  });

  test.describe("a dialog in a dialog", () => {
    const count = (page: Page): Promise<string> => page.getByTestId("level-1").evaluate((element) => element.style.getPropertyValue("--nested-dialogs"));

    test("counts what is open inside, and marks it", async ({ page, visit }) => {
      await visit("dialog/Nested");
      const [one, two] = [page.getByTestId("level-1"), page.getByTestId("level-2")];
      await button(page, "Open 1").click();
      await expect.poll(() => count(page)).toBe("0");
      await expect(one).not.toHaveAttribute("data-nested");
      await expect(one).not.toHaveAttribute("data-nested-dialog-open");
      await button(page, "Open 2").click();
      await expect.poll(() => count(page)).toBe("1");
      await expect(one).toHaveAttribute("data-nested-dialog-open", "");
      await expect(two).toHaveAttribute("data-nested", "");
      await expect(two).not.toHaveAttribute("data-nested-dialog-open");
      await button(page, "Open 3").click();
      await expect.poll(() => count(page)).toBe("2");
      await expect(two).toHaveAttribute("data-nested-dialog-open", "");
      for (const left of ["1", "0"]) {
        await page.keyboard.press("Escape");
        await expect.poll(() => count(page)).toBe(left);
      }
      await expect(one).not.toHaveAttribute("data-nested-dialog-open");
    });

    for (const name of ["NestedAlert", "InAlert"])
      test(`counts across kinds (${name})`, async ({ page, visit }) => {
        await visit(`dialog/${name}`);
        await button(page, "Open 1").click();
        await button(page, "Open 2").click();
        await expect.poll(() => count(page)).toBe("1");
        await expect(page.getByTestId("level-1")).toHaveAttribute("data-nested-dialog-open", "");
        await expect(page.getByTestId("level-2")).toHaveAttribute("data-nested", "");
        await page.keyboard.press("Escape");
        await expect.poll(() => count(page)).toBe("0");
        await expect(page.getByTestId("level-1")).not.toHaveAttribute("data-nested-dialog-open");
      });

    test("only the first one darkens the page", async ({ page, visit }) => {
      await visit("dialog/Nested");
      for (const name of ["Open 1", "Open 2", "Open 3"]) await button(page, name).click();
      await settled(page);
      expect(await page.locator("[data-slot=dialog-overlay]").evaluateAll((all) => all.map((element) => getComputedStyle(element).opacity).sort())).toEqual(["0", "0", "1"]);
    });

    for (const name of ["Nested", "OneByOne"])
      test(`a press outside closes one at a time (${name})`, async ({ page, visit }) => {
        await visit(`dialog/${name}`);
        for (const level of ["1", "2", "3"]) {
          await button(page, `Open ${level}`).click();
          await expect.poll(() => isOpen(page, `level-${level}`)).toBe(true);
        }
        expect(await isOpen(page, "level-1")).toBe(true);
        expect(await isOpen(page, "level-2")).toBe(true);
        for (const level of [3, 2, 1]) {
          await settled(page);
          await page.mouse.click(...corner);
          await expect.poll(() => isOpen(page, `level-${level}`)).toBe(false);
          if (level > 1) expect(await isOpen(page, `level-${level - 1}`)).toBe(true);
        }
      });
  });

  test("a disabled trigger or close button does nothing", async ({ page, visit }) => {
    await visit("dialog/Disabled");
    for (const name of ["Plain", "Rendered"]) {
      await expect(button(page, name)).toBeDisabled();
      await button(page, name).click({ force: true });
      await page.waitForTimeout(50);
      await expect(dialog(page)).toHaveCount(0);
    }
    await opened(page);
    for (const name of ["Plain close", "Rendered close"]) {
      await expect(button(page, name)).toBeDisabled();
      await button(page, name).click({ force: true });
      await page.waitForTimeout(50);
      await expect(dialog(page)).toBeVisible();
    }
    await button(page, "Close").click();
    await expect(dialog(page)).toHaveCount(0);
  });

  test("forwards props, class and style to every part", async ({ page, visit }) => {
    await visit("dialog/Parts");
    await expect(page.locator("dialog")).toHaveId("parts");
    await page.getByTestId("trigger").click();
    for (const part of ["trigger", "popup", "title", "description", "close", "backdrop"]) {
      const one = page.getByTestId(part);
      await expect(one).toHaveAttribute("lang", "fr");
      await expect(one).toHaveClass(/(^| )custom( |$)/);
      await expect(one).toHaveCSS("color", "rgb(0, 128, 0)");
    }
    await expect(page.getByTestId("backdrop")).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByTestId("title")).toHaveJSProperty("tagName", "H2");
    await expect(page.getByTestId("description")).toHaveJSProperty("tagName", "P");
  });
});
