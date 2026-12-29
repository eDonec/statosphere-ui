import { type Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const looks = (page: Page, part: string) =>
  page.getByTestId(part).evaluate((root) =>
    [...root.querySelectorAll("*")]
      .filter((element) => !element.matches("template, script"))
      .map((element) => {
        const style = getComputedStyle(element);
        const edges = ["top", "right", "bottom", "left"].flatMap((side) => [`margin-${side}`, `padding-${side}`, `border-${side}-width`]);
        const corners = ["top-left", "top-right", "bottom-left", "bottom-right"].map((corner) => `border-${corner}-radius`);
        return `${element.localName} ${element.getAttribute("data-slot") ?? ""} ${[...edges, ...corners, "flex-grow", "text-overflow"].map((name) => `${name}: ${style.getPropertyValue(name)}`).join("; ")}`;
      }),
  );

test.describe("a condition beside the parts of a component", () => {
  test("changes no look while it is off, nor after it was on", async ({ page, visit }) => {
    await visit("conditions/Alone");
    const alone = await looks(page, "alone");
    await visit("conditions/Beside");
    expect(await looks(page, "beside")).toEqual(alone);
    await page.getByRole("button", { name: "More" }).click();
    await expect(page.getByText("After").first()).toBeVisible();
    await page.getByRole("button", { name: "More" }).click();
    await expect(page.getByText("After")).toHaveCount(0);
    await page.getByTestId("beside").evaluate((root) => Promise.all(root.getAnimations({ subtree: true }).map((move) => move.finished)));
    expect(await looks(page, "beside")).toEqual(alone);
  });

  test("gives its line to the row before it when it is on", async ({ page, visit }) => {
    await visit("conditions/Beside");
    const row = page.getByRole("row", { name: "Two" });
    await expect(row).toHaveCSS("border-bottom-width", "0px");
    await page.getByRole("button", { name: "More" }).click();
    await expect(row).toHaveCSS("border-bottom-width", "1px");
  });

  test("weighs what the pseudo-class of Tailwind weighs", async ({ page }) => {
    const rest = ":where(:not(template, script, [data-shield]))";
    const pairs = [
      [":first-child", `:nth-child(1 of ${rest})`],
      [":last-child", `:nth-last-child(1 of ${rest})`],
      [":only-child", `:nth-child(1 of ${rest}):where(:nth-last-child(1 of ${rest}))`],
      [":nth-child(odd)", `:nth-child(odd of ${rest})`],
    ] as const;
    for (const [plain, skipping] of pairs)
      for (const [first, second] of [[plain, skipping], [skipping, plain]] as const) {
        await page.setContent(`<style>p${first}{margin-top:1px}p${second}{margin-top:2px}</style><div><p>Text</p></div>`);
        await expect(page.getByText("Text"), `${second} after ${first}`).toHaveCSS("margin-top", "2px");
      }
  });
});
