import type { Page } from "@playwright/test";
import { expect, finish, restyle, test } from "./support.ts";

const popup = (page: Page) => page.getByTestId("content");
const trigger = (page: Page, name: string) => page.locator("[data-slot$=-trigger]", { hasText: name });
const away = (page: Page) => page.mouse.move(1200, 700);
const left = (page: Page, name: string) => trigger(page, name).evaluate((element) => element.getBoundingClientRect().left);

test.describe("an Alert Dialog whose triggers stand elsewhere", () => {
  test("marks the trigger that the page names while it is open from the start", async ({ page, visit }) => {
    await visit("apart/Alert");
    const id = await page.getByRole("alertdialog").getAttribute("id");
    await expect(page.locator("#trigger")).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#trigger")).toHaveAttribute("aria-controls", id!);
    await expect(trigger(page, "Other")).toHaveAttribute("aria-expanded", "false");
    await page.mouse.click(5, 5);
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    await trigger(page, "Other").click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expect(trigger(page, "Other")).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#trigger")).toHaveAttribute("aria-expanded", "false");
  });

  test("keeps its trigger marked when the page refuses to close it", async ({ page, visit, calls }) => {
    await visit("apart/AlertVetoed");
    await trigger(page, "Open").click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expect(trigger(page, "Open")).toHaveAttribute("data-popup-open", "");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect.poll(() => calls("open")).toEqual([[true], [false]]);
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expect(trigger(page, "Open")).toHaveAttribute("data-popup-open", "");
  });
});

test.describe("a Hover Card whose triggers stand elsewhere", () => {
  const slow = "[data-slot=hover-card-content]{animation-duration:5s!important;transition-duration:5s!important}";
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  const fading = async (page: Page, name: string): Promise<void> => {
    await trigger(page, name).hover();
    await expect(popup(page)).toBeVisible();
    await finish(page);
    await away(page);
    await expect(popup(page)).toHaveCSS("animation-name", "exit");
  };
  const wait = (page: Page, name: string) =>
    trigger(page, name).evaluate(async (element) => {
      const card = document.querySelector("[data-slot=hover-card-content]")!;
      const { left, top } = element.getBoundingClientRect();
      const start = performance.now();
      const opened = new Promise((done) => card.addEventListener("beforetoggle", done, { once: true }));
      element.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse", clientX: left + 2, clientY: top + 2 }));
      await opened;
      return performance.now() - start;
    });

  test("stands at the other trigger when it opens again", async ({ page, visit }) => {
    await visit("apart/Cards");
    for (const name of ["Quick", "Slow", "Quick"]) {
      await trigger(page, name).hover();
      await expect(popup(page)).toBeVisible();
      await expect.poll(async () => Math.abs((await popup(page).evaluate((element) => element.getBoundingClientRect().left)) - (await left(page, name)))).toBeLessThan(6);
      await away(page);
      await expect(popup(page)).toBeHidden();
    }
  });

  test("opens at once at another trigger while it fades out", async ({ page, visit }) => {
    await visit("apart/Cards");
    await restyle(page, slow);
    await fading(page, "Quick");
    expect(await wait(page, "Slow")).toBeLessThan(200);
    await expect(trigger(page, "Slow")).toHaveAttribute("data-popup-open", "");
  });

  test("opens at once at its own trigger while it fades out, and waits after that", async ({ page, visit }) => {
    await visit("apart/Cards");
    await restyle(page, slow);
    await fading(page, "Slow");
    expect(await wait(page, "Slow")).toBeLessThan(200);
    await finish(page);
    await page.evaluate(() => document.body.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX: 1200, clientY: 700 })));
    await expect(popup(page)).toHaveCSS("animation-name", "exit");
    await finish(page);
    await expect(popup(page)).toBeHidden();
    expect(await wait(page, "Slow")).toBeGreaterThan(550);
  });

  test("waits for the delay of the other trigger once it is gone", async ({ page, visit }) => {
    await visit("apart/Cards");
    await trigger(page, "Quick").hover();
    await expect(popup(page)).toBeVisible();
    await away(page);
    await expect(popup(page)).toBeHidden();
    expect(await wait(page, "Slow")).toBeGreaterThan(550);
  });
});

test.describe("a Tooltip whose triggers stand elsewhere", () => {
  test("closes when the pointer goes to a disabled trigger", async ({ page, visit }) => {
    await visit("apart/Tips");
    await trigger(page, "One").hover();
    await expect(popup(page)).toBeVisible();
    await trigger(page, "Off").hover();
    await expect(popup(page)).toBeHidden();
    await expect(trigger(page, "Off")).not.toHaveAttribute("data-popup-open");
  });

  test("closes when the focus goes to a disabled trigger", async ({ page, visit, browserName }) => {
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    await visit("apart/Tips");
    await page.getByRole("button", { name: "Before" }).focus();
    await page.keyboard.press(tab);
    await expect(trigger(page, "One")).toBeFocused();
    await expect(popup(page)).toBeVisible();
    await page.keyboard.press(tab);
    await expect(trigger(page, "Off")).toBeFocused();
    await expect(popup(page)).toBeHidden();
    await expect(trigger(page, "Off")).not.toHaveAttribute("data-popup-open");
  });

  test("moves to a trigger that is a disabled button", async ({ page, visit }) => {
    await visit("apart/Tips");
    await trigger(page, "One").hover();
    await expect(popup(page)).toBeVisible();
    await trigger(page, "Disabled button").hover();
    await expect(trigger(page, "Disabled button")).toHaveAttribute("data-popup-open", "");
    await expect(popup(page)).toBeVisible();
  });

  test("stays closed while the pointer is on another trigger inside its own", async ({ page, visit }) => {
    await visit("apart/Nested");
    await trigger(page, "Inner").last().hover();
    await expect(page.getByTestId("inner")).toBeVisible();
    await page.waitForTimeout(300);
    await expect(popup(page)).toBeHidden();
    await page.getByText("Row", { exact: true }).hover();
    await expect(popup(page)).toBeVisible();
    await expect(page.getByTestId("inner")).toBeHidden();
  });
});
