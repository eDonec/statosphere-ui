import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const popup = (page: Page) => page.getByTestId("content");
const trigger = (page: Page, name: string) => page.locator("[data-slot$=-trigger]", { hasText: name });
const middle = (page: Page, name: string) => trigger(page, name).evaluate((element) => element.getBoundingClientRect().left + element.getBoundingClientRect().width / 2);
const under = async (page: Page, name: string) =>
  expect
    .poll(async () => Math.abs((await popup(page).evaluate((element) => element.getBoundingClientRect().left + element.getBoundingClientRect().width / 2)) - (await middle(page, name))))
    .toBeLessThan(3);

for (const name of ["Dialog", "Drawer"])
  test(`${name}: triggers that stand elsewhere open it by its handle`, async ({ page, visit }) => {
    await visit(`handles/${name}Apart`);
    for (const [one, other] of [["First", "Second"], ["Second", "First"]] as const) {
      await trigger(page, one).click();
      await expect(popup(page)).toBeVisible();
      await expect(trigger(page, one)).toHaveAttribute("aria-expanded", "true");
      await expect(trigger(page, other)).toHaveAttribute("aria-expanded", "false");
      await page.keyboard.press("Escape");
      await expect(popup(page)).toBeHidden();
      await expect(trigger(page, one)).toBeFocused();
    }
  });

test("Alert Dialog: a trigger that stands elsewhere opens it by its handle", async ({ page, visit }) => {
  await visit("handles/AlertHandle");
  await trigger(page, "First").click();
  await expect(page.getByRole("alertdialog", { name: "Title" })).toBeVisible();
});

test("Popover: triggers that stand elsewhere open it at themselves, one of them on hover", async ({ page, visit }) => {
  await visit("handles/PopoverApart");
  await trigger(page, "First").click();
  await expect(popup(page)).toBeVisible();
  await under(page, "First");
  await page.keyboard.press("Escape");
  await expect(popup(page)).toBeHidden();
  await trigger(page, "Second").hover();
  await expect(popup(page)).toBeVisible();
  await under(page, "Second");
  await page.mouse.move(0, 0);
  await expect(popup(page)).toBeHidden();
  await trigger(page, "First").click();
  await expect(popup(page)).toBeVisible();
  await under(page, "First");
});

for (const [name, first, second] of [["PopoverPair", "First", "Second"], ["PopoverSpans", "One", "Two"]] as const)
  test(`${name}: an open popover goes to the other trigger that is pressed, and closes at its own`, async ({ page, visit }) => {
    await visit(`handles/${name}`);
    for (const [own, other] of [[first, second], [second, first]] as const) {
      await trigger(page, own).click();
      await expect(popup(page)).toBeVisible();
      await under(page, own);
      await trigger(page, other).click();
      await expect(popup(page)).toBeVisible();
      await under(page, other);
      await expect(trigger(page, other)).toHaveAttribute("aria-expanded", "true");
      await expect(trigger(page, own)).toHaveAttribute("aria-expanded", "false");
      await popup(page).getByRole("button").focus();
      await page.keyboard.press("Escape");
      await expect(popup(page)).toBeHidden();
      await expect(trigger(page, other)).toBeFocused();
      await trigger(page, other).click();
      await expect(popup(page)).toBeVisible();
      await trigger(page, other).click();
      await expect(popup(page)).toBeHidden();
    }
  });

test("Dropdown Menu: triggers that stand elsewhere open it at themselves and name it", async ({ page, visit }) => {
  await visit("handles/MenuApart");
  for (const one of ["First", "Second", "First"]) {
    await trigger(page, one).click();
    await expect(page.getByRole("menu", { name: one })).toBeVisible();
    await expect(trigger(page, one)).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    await expect(trigger(page, one)).toBeFocused();
  }
});

test("Dropdown Menu: starts open at the trigger that the page names, and is free after that", async ({ page, visit }) => {
  await visit("handles/MenuFirst");
  await expect(page.getByRole("menu", { name: "Second" })).toBeVisible();
  await expect(trigger(page, "Second")).toHaveAttribute("aria-expanded", "true");
  await expect(trigger(page, "First")).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");
  await expect(popup(page)).toBeHidden();
  await trigger(page, "First").click();
  await expect(page.getByRole("menu", { name: "First" })).toBeVisible();
  await expect(trigger(page, "Second")).toHaveAttribute("aria-expanded", "false");
});

for (const name of ["HoverCard", "Tooltip"])
  test(`${name}: triggers that stand elsewhere open it at themselves`, async ({ page, visit }) => {
    await visit(`handles/${name}Apart`);
    for (const one of ["First", "Second"]) {
      await trigger(page, one).hover();
      await expect(popup(page)).toBeVisible();
      await under(page, one);
    }
  });

for (const name of ["Dialog", "Popover", "HoverCard", "Tooltip"])
  test(`${name}: starts open at the trigger that the page names, and is free after that`, async ({ page, visit }) => {
    await visit(`handles/${name}Starts`);
    await expect(popup(page)).toBeVisible();
    await expect(trigger(page, "Second")).toHaveAttribute("data-popup-open", "");
    await expect(trigger(page, "First")).not.toHaveAttribute("data-popup-open", "");
    if (name !== "Dialog") await under(page, "Second");
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    if (name === "Dialog" || name === "Popover") {
      await expect(trigger(page, "Second")).toBeFocused();
      await trigger(page, "First").click();
    } else await trigger(page, "First").hover();
    await expect(popup(page)).toBeVisible();
    await expect(trigger(page, "First")).toHaveAttribute("data-popup-open", "");
    await expect(trigger(page, "Second")).not.toHaveAttribute("data-popup-open", "");
    if (name !== "Dialog") await under(page, "First");
  });

test("Dialog: the overlay of a nested one is seen only where the page forces it", async ({ page, visit }) => {
  await visit("handles/Overlays");
  await trigger(page, "Open plain").click();
  await expect(page.getByTestId("plain")).toHaveCSS("opacity", "0");
  await page.keyboard.press("Escape");
  await page.locator("[data-slot=dialog-trigger]", { hasText: /^Open$/ }).click();
  await expect(page.getByTestId("forced")).toHaveCSS("opacity", "1");
});

test("Combobox: compares letters in the language it is given", async ({ page, visit }) => {
  for (const [name, found] of [["Letters", 2], ["SwedishLetters", 1]] as const) {
    await visit(`handles/${name}`);
    await page.getByRole("combobox").click();
    await page.keyboard.type("a");
    await expect(page.locator("[role=option]:visible")).toHaveCount(found);
  }
});
