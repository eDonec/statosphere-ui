import { expect, test } from "./support.ts";

test.describe("Separator", () => {
  test("is a visible separator", async ({ page, visit }) => {
    await visit("static/Separators");
    await expect(page.getByRole("separator").first()).toBeVisible();
  });

  test("says and shows its orientation", async ({ page, visit }) => {
    await visit("static/Separators");
    for (const [index, orientation, size] of [
      [0, "horizontal", "height"],
      [1, "vertical", "width"],
    ] as const) {
      await expect(page.getByRole("separator").nth(index)).toHaveAttribute("aria-orientation", orientation);
      await expect(page.getByRole("separator").nth(index)).toHaveCSS(size, "1px");
    }
  });
});

test.describe("ProgressIndicator", () => {
  test("takes its share of the track", async ({ page, visit }) => {
    await visit("static/Bars");
    const indicator = page.getByRole("progressbar", { name: "Third" }).locator("[data-slot=progress-indicator]");
    await expect(indicator).toHaveCSS("inset-inline-start", "0px");
    expect(await indicator.evaluate((element) => (element as HTMLElement).style.width)).toBe("33%");
    expect(await indicator.evaluate((element) => element.getBoundingClientRect().width / element.parentElement!.getBoundingClientRect().width)).toBeCloseTo(
      0.33,
      2,
    );
  });

  test("has no width at 0", async ({ page, visit }) => {
    await visit("static/Bars");
    const indicator = page.getByRole("progressbar", { name: "None" }).locator("[data-slot=progress-indicator]");
    await expect(indicator).toHaveCSS("inset-inline-start", "0px");
    await expect(indicator).toHaveCSS("width", "0px");
  });

  test("has no style of its own while the end is not known", async ({ page, visit }) => {
    await visit("static/Bars");
    const indicator = page.getByRole("progressbar", { name: "Unknown" }).locator("[data-slot=progress-indicator]");
    expect(await indicator.evaluate((element) => (element as HTMLElement).style.length)).toBe(0);
  });
});

test.describe("InputGroupAddon", () => {
  test("a press on it focuses the control of the group", async ({ page, visit }) => {
    await visit("static/Groups");
    await page.getByText("https://").click();
    await expect(page.getByLabel("Address")).toBeFocused();
    await page.getByText("120 characters").click();
    await expect(page.getByLabel("Message")).toBeFocused();
  });

  test("a press on its button does not", async ({ page, visit }) => {
    await visit("static/Groups");
    await page.getByRole("button", { name: "Copy" }).click();
    await expect(page.getByLabel("Address")).not.toBeFocused();
  });
});

test.describe("FieldError", () => {
  test("follows the errors it is given", async ({ page, visit }) => {
    await visit("static/Errors");
    const alert = page.getByRole("alert");
    await expect(alert).toHaveCount(0);
    await page.getByRole("button", { name: "One", exact: true }).click();
    await expect(alert).toHaveText("Too short");
    await expect(alert.getByRole("listitem")).toHaveCount(0);
    await page.getByRole("button", { name: "Two" }).click();
    await expect(alert.getByRole("listitem")).toHaveText(["Too short", "No digits"]);
    await page.getByRole("button", { name: "None" }).click();
    await expect(alert).toHaveCount(0);
  });
});

test.describe("Progress", () => {
  test("says the new value when it changes", async ({ page, visit }) => {
    await visit("static/ChangingBar");
    const bar = page.getByRole("progressbar", { name: "Download" });
    await expect(bar).toHaveAttribute("aria-valuenow", "50");
    await page.getByRole("button", { name: "Go on" }).click();
    await expect(bar).toHaveAttribute("aria-valuenow", "77");
    await expect(bar).toHaveAttribute("aria-valuetext", "77%");
  });
});

test.describe("text controls", () => {
  test("keep what is typed when the page gives no value", async ({ page, visit, calls }) => {
    await visit("static/Uncontrolled");
    await expect(page.getByLabel("Select")).toHaveValue("b");
    await page.getByLabel("Input").fill("one");
    await page.getByLabel("Textarea").fill("two");
    await page.getByLabel("Select").selectOption("a");
    await page.getByRole("button", { name: "Busy" }).click();
    await expect(page.getByLabel("Input")).toBeDisabled();
    await expect(page.getByLabel("Input")).toHaveValue("one");
    await expect(page.getByLabel("Textarea")).toHaveValue("two");
    await expect(page.getByLabel("Select")).toHaveValue("a");
    expect(await calls("input")).toEqual([["one"], ["two"], ["a"]]);
  });

  test("keep what was typed before the script started", async ({ page }) => {
    let start = () => {};
    const held = new Promise<void>((done) => (start = done));
    await page.route("**/_stato/*.js", async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/static/Uncontrolled/", { waitUntil: "commit" });
    await page.getByLabel("Input").fill("early");
    await page.getByLabel("Textarea").fill("early");
    await expect(page.locator("form")).not.toHaveAttribute("data-enhanced");
    start();
    await expect(page.locator("form")).toHaveAttribute("data-enhanced");
    await expect(page.getByLabel("Input")).toHaveValue("early");
    await expect(page.getByLabel("Textarea")).toHaveValue("early");
    await expect(page.getByLabel("Select")).toHaveValue("b");
  });
});

test.describe("InputGroup", () => {
  test("follows state, runs a handler and still focuses its control", async ({ page, visit }) => {
    await visit("static/LiveGroup");
    const group = page.locator("[data-slot=input-group]");
    await expect(group).toHaveAttribute("data-presses", "0");
    await page.getByText("https://").click();
    await expect(group).toHaveAttribute("data-presses", "1");
    await expect(page.getByLabel("Address")).toBeFocused();
  });
});
