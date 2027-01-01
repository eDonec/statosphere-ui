import { expect, type Page, test } from "@playwright/test";
import { choose } from "./choose";
import { clipboard } from "./clipboard";

const HEARD = "only Chromium's protocol tells what a screen reader hears of the whole page";

const classes = (page: Page) => page.locator("html").getAttribute("class");

test("the mode is switched by the button and by the key, and is kept", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  expect(await classes(page)).toMatch(/dark/);
  await page.keyboard.press("d");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("the key does nothing while the visitor types", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const field = page.getByPlaceholder("e.g. New Car, Home Downpayment");
  await field.press("d");
  await expect(field).toHaveValue("d");
  expect(await classes(page)).not.toMatch(/dark/);
});

test("the mode follows the system and another tab", async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: "dark" });
  await other.goto("/colors/");
  await other.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("the layout switches its width on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 2000, height: 1000 });
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle layout" }).click();
  await expect(page.locator("html")).toHaveClass(/layout-fixed/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/layout-fixed/);
});

test("the mobile menu opens and closes without script", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#menu")).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#menu")).toBeHidden();
  await page.close();
});

test("a swatch copies its colour in the chosen format, and both are kept", async ({ page }) => {
  test.slow();
  const copied = await clipboard(page);
  await page.goto("/colors/");
  const values = { class: "red-500", hex: "#ef4444", rgb: "239 68 68", hsl: "0 84.2% 60.2%", oklch: "oklch(0.64 0.21 25)", var: "--color-red-500" };
  for (const [format, value] of Object.entries(values)) {
    await page.locator("#red").getByRole("combobox", { name: "Format" }).click();
    await choose(page.getByRole("option", { name: new RegExp(`^${format} `) }));
    await page.getByRole("button", { name: "Copy red-500" }).click();
    await expect(page.locator("[data-sonner-toast]").filter({ hasText: `Copied ${value} to clipboard.` })).toBeVisible();
    expect(await copied()).toBe(value);
  }
  await page.reload();
  await expect(page.locator("#neutral").getByRole("combobox", { name: "Format" })).toHaveText(/var/);
  await page.locator("#neutral").getByRole("combobox", { name: "Format" }).click();
  await expect(page.getByRole("option", { name: /^var / })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("[data-color=red-500]")).toHaveAttribute("data-last-copied", "true");
});

test("the palette of the examples follows the visitor to the next example", async ({ page }) => {
  await page.goto("/examples/authentication/");
  await page.getByRole("combobox", { name: "Theme" }).click();
  await choose(page.getByRole("option", { name: "Blue" }));
  await expect(page.locator("html")).toHaveClass(/theme-blue/);
  await page.goto("/examples/rtl/");
  await expect(page.locator("html")).toHaveClass(/theme-blue/);
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText("Blue");
  await page.getByRole("combobox", { name: "Theme" }).click();
  await expect(page.getByRole("option", { name: "Blue" })).toHaveAttribute("aria-selected", "true");
});

test("the authentication form waits and comes back", async ({ page }) => {
  await page.goto("/examples/authentication/");
  await page.getByLabel("Email").fill("a@b.co");
  await page.getByRole("button", { name: "Sign In with Email" }).click();
  await expect(page.getByLabel("Email")).toBeDisabled();
  await expect(page.getByLabel("Email")).toBeEnabled({ timeout: 5_000 });
});

test("the RTL example shows its texts in Arabic", async ({ page }) => {
  await page.goto("/examples/rtl/");
  const board = page.locator("[data-lang=ar][dir=rtl]").first();
  await expect(board.getByRole("button", { name: "أضف سياق" })).toBeVisible();
  await expect(board).toHaveCSS("font-family", /Noto Sans Arabic/);
  await expect(page.getByRole("combobox", { name: "Language" })).toHaveCount(0);
});

for (const path of ["/docs/rtl/", "/view/vega/sidebar-rtl/"]) {
  test(`${path} shows one language at a time`, async ({ page }) => {
    await page.goto(path);
    const language = page.getByRole("combobox", { name: "Language" });
    const arabic = page.locator("div[lang=ar][dir=rtl]").first();
    const english = page.locator("div[lang=en][dir=ltr]").first();
    await expect(language.getByRole("option")).toHaveText(["English", "Arabic (العربية)"]);
    await expect(arabic).toBeVisible();
    await expect(english).toBeHidden();
    await language.selectOption({ label: "English" });
    await expect(english).toBeVisible();
    await expect(arabic).toBeHidden();
    await language.selectOption("ar");
    await expect(arabic).toBeVisible();
    await expect(english).toBeHidden();
  });
}

test("the code of the chosen theme opens and is copied", async ({ page }) => {
  const copied = await clipboard(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/examples/dashboard/");
  await page.getByRole("combobox", { name: "Theme" }).click();
  await choose(page.getByRole("option", { name: "Rose" }));
  await page.getByRole("button", { name: "Copy Code" }).click();
  const dialog = page.getByRole("dialog", { name: "rose" });
  await expect(dialog).toContainText("--primary: oklch(");
  await dialog.getByRole("tab", { name: "Tailwind v3" }).click();
  await expect(dialog).toContainText("@layer base {");
  await dialog.getByRole("tab", { name: "HSL" }).click();
  await dialog.getByRole("button", { name: "Copy" }).filter({ visible: true }).click();
  const css = await copied();
  expect(css).toMatch(/^:root \{\n {2}--radius: 0\.65rem;\n {2}--background: hsl\(0 0% 100%\);/);
  expect(css).toContain("\n.dark {\n");
});

test("a star variant on a component wins over the one that the component writes", async ({ page }) => {
  await page.goto("/examples/dashboard/");
  const value = page.locator("[data-slot=select-trigger][aria-label=Reviewer] > [data-slot=select-value]").first();
  await expect(value).toHaveCSS("display", "block");
});

test("the dashboard hides a column, turns a tab and opens a section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/examples/dashboard/");
  await page.getByRole("button", { name: "Customize Columns" }).click();
  await choose(page.getByRole("menuitemcheckbox", { name: "limit" }));
  await expect(page.getByRole("columnheader", { name: "Limit" })).toBeHidden();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Cover page" }).click();
  const section = page.getByRole("dialog", { name: "Cover page" });
  await expect(section.getByLabel("Target")).toHaveValue("18");
  await section.getByRole("button", { name: "Done" }).click();
  await expect(section).toBeHidden();
  await page.getByRole("tab", { name: "Key Personnel" }).click();
  await expect(page.getByRole("table")).toBeHidden();
});

test("the command menu opens with the keyboard, finds a page and goes to it", async ({ page }) => {
  const copied = await clipboard(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const menu = page.getByRole("dialog", { name: "Search documentation..." });
  await expect(menu.getByRole("option", { name: "Home", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(menu).toContainText("Go to Page");
  await menu.getByRole("combobox").fill("red-500");
  await expect(menu).toContainText("Copy OKLCH");
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  expect(await copied()).toMatch(/^oklch\(/);
  await page.keyboard.press("/");
  await menu.getByRole("combobox").fill("accordion");
  await expect(menu).toContainText("@statosphere/ui-cli@latest add accordion");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/docs\/components\/accordion\/$/);
});

test("the command menu finds a word in the text of the docs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/colors/");
  await page.getByRole("button", { name: "Search documentation..." }).click();
  const menu = page.getByRole("dialog", { name: "Search documentation..." });
  await menu.getByRole("combobox").fill("installation");
  await expect(menu.getByRole("group", { name: "Search Results" }).getByRole("option").first()).toBeVisible();
});

test("the playground picks a model and a preset, and opens its dialogs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/examples/playground/");
  await page.getByRole("combobox", { name: "Model" }).click();
  await page.getByPlaceholder("Search Models...").fill("cushman");
  await expect(page.getByRole("heading", { name: "code-cushman-001" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("combobox", { name: "Model" })).toHaveText("code-cushman-001");
  await page.getByRole("combobox").filter({ hasText: "Load a preset..." }).click();
  await choose(page.getByRole("option", { name: "Explain code" }));
  await expect(page.getByRole("combobox").filter({ hasText: "Explain code" })).toBeVisible();
  await page.getByRole("button", { name: "Actions" }).click();
  await choose(page.getByRole("menuitem", { name: "Delete preset" }));
  await page.getByRole("alertdialog", { name: "Are you absolutely sure?" }).getByRole("button", { name: "Delete" }).click();
  await expect(page.locator("[data-sonner-toast][data-type=success]")).toHaveText("This preset has been deleted.");
  await expect(page.getByRole("alertdialog")).toBeHidden();
  await page.getByRole("tab", { name: "Edit" }).click();
  await expect(page.getByLabel("Instructions")).toBeVisible();
});

test("the prompt takes a mention once and gives it back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/examples/rtl/");
  const board = page.locator("[data-lang=ar]").first();
  await board.getByRole("button", { name: "أضف سياق" }).click();
  await choose(board.getByRole("option", { name: "maxleiter" }));
  const chip = board.getByRole("button", { name: "maxleiter" });
  await expect(chip).toBeVisible();
  await expect(board.getByRole("option", { name: "maxleiter", includeHidden: true }).first()).toHaveAttribute("aria-disabled", "true");
  await chip.click();
  await expect(chip).toBeHidden();
});

test("the tasks sort, filter, hide a column, select and turn the page", async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/examples/tasks/");
  const rows = page.locator("tbody tr:not([hidden])");
  await expect(rows).toHaveCount(25);
  await page.getByRole("button", { name: "Title" }).click();
  await choose(page.getByRole("menuitem", { name: "Desc" }));
  await expect(rows.first()).toContainText("You can't");
  await page.getByRole("button", { name: "Go to next page" }).click();
  await expect(page.getByText("Page 2 of 4")).toBeVisible();
  await page.getByRole("checkbox", { name: "Select all" }).check();
  await expect(page.getByText("25 of 100 row(s) selected.")).toBeVisible();
  await rows.first().getByRole("checkbox").uncheck();
  await expect(page.getByText("24 of 100 row(s) selected.")).toBeVisible();
  await page.getByRole("button", { name: "Status" }).first().click();
  await choose(page.getByRole("option", { name: "Done" }));
  await expect(page.getByText("Page 1 of")).toBeVisible();
  for (const text of await rows.allInnerTexts()) expect(text).toContain("Done");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Reset" }).click();
  await page.getByPlaceholder("Filter tasks...").fill("nothing like this");
  await expect(page.getByText("No results.")).toBeVisible();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(rows).toHaveCount(25);
  await page.getByRole("button", { name: "View" }).click();
  await choose(page.getByRole("menuitemcheckbox", { name: "priority" }));
  await expect(page.getByRole("columnheader", { name: "Priority" })).toBeHidden();
  await page.keyboard.press("Escape");
  await page.getByRole("combobox", { name: "Rows per page" }).click();
  await choose(page.getByRole("option", { name: "50" }));
  await expect(rows).toHaveCount(50);
});

test("each task has a menu of its own, and its label is the one that is checked", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/examples/tasks/");
  const rows = page.locator("tbody tr:not([hidden])");
  for (const [at, label] of [[0, "Documentation"], [2, "Bug"]] as const) {
    await rows.nth(at).getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("menuitem", { name: "Make a copy" })).toBeVisible();
    await choose(page.getByRole("menuitem", { name: "Labels" }));
    await expect(page.getByRole("menuitemradio", { checked: true })).toHaveText(label);
    await choose(page.getByRole("menuitemradio", { name: "Feature" }));
    await expect(page.getByRole("menuitemradio", { checked: true })).toHaveText(label);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
});

test("the header of a column sorts both ways and hides it, and the menu of the view brings it back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/examples/tasks/");
  const rows = page.locator("tbody tr:not([hidden])");
  const head = page.getByRole("columnheader", { name: "Priority" });
  await head.getByRole("button").click();
  await choose(page.getByRole("menuitem", { name: "Asc" }));
  await expect(rows.first()).toContainText("High");
  await head.getByRole("button").click();
  await choose(page.getByRole("menuitem", { name: "Desc" }));
  await expect(rows.first()).toContainText("Medium");
  await head.getByRole("button").click();
  await choose(page.getByRole("menuitem", { name: "Hide" }));
  await expect(head).toBeHidden();
  await expect(rows.first().getByText("Medium")).toBeHidden();
  await page.getByRole("button", { name: "View" }).click();
  await choose(page.getByRole("menuitemcheckbox", { name: "priority" }));
  await expect(head).toBeVisible();
});

test("two filters of the tasks count together, and one is cleared alone", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/examples/tasks/");
  const rows = page.locator("tbody tr:not([hidden])");
  const status = page.getByRole("button", { name: /^Status/ }).first();
  const priority = page.getByRole("button", { name: /^Priority/ }).first();
  await status.click();
  await choose(page.getByRole("option", { name: "Todo" }));
  await page.keyboard.press("Escape");
  await priority.click();
  await choose(page.getByRole("option", { name: "High" }));
  for (const text of await rows.allInnerTexts()) expect(text).toMatch(/Todo[\s\S]*High/);
  await choose(page.getByRole("option", { name: "Clear filters" }));
  await page.keyboard.press("Escape");
  await expect(status).toHaveText(/Todo/, { useInnerText: true });
  await expect(priority).toHaveText("Priority", { useInnerText: true });
});

test("an amount of the dashboard says that it is saved", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/examples/dashboard/");
  await page.locator("[id='1-target']").press("Enter");
  const said = page.locator("[data-sonner-toast]");
  await expect(said).toHaveText("Saving Cover page");
  await expect(said).toHaveText("Done");
  await expect(page).toHaveURL(/\/examples\/dashboard\/$/);
});

for (const path of ["/", "/docs/", "/colors/", "/examples/tasks/"]) {
  test(`${path} preloads its font once, and no line moves up or down when it arrives late`, async ({ page }) => {
    const asked: string[] = [];
    await page.route("**/*.woff2", async (route) => {
      asked.push(new URL(route.request().url()).pathname);
      await new Promise((done) => setTimeout(done, 600));
      await route.continue();
    });
    await page.addInitScript(() => {
      const seen: number[][] = [];
      Object.assign(window, { seen });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { sources: { previousRect: DOMRect; currentRect: DOMRect }[] }[])
          for (const { previousRect: before, currentRect: after } of entry.sources) seen.push([after.y - before.y, after.height - before.height, after.x - before.x]);
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(path);
    const preloaded = await page.locator("link[rel=preload][as=font]").evaluateAll((links) => links.map((link) => new URL((link as HTMLLinkElement).href).pathname));
    expect(preloaded[0]).toContain("geist-latin-wght-normal");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => [...document.fonts].some(({ family, status }) => family.includes("Geist Variable") && status === "loaded"))).toBe(true);
    for (const font of preloaded) expect(asked.filter((each) => each === font)).toHaveLength(1);
    for (const [down, taller, across] of await page.evaluate(() => (window as unknown as { seen: number[][] }).seen)) {
      expect([down, taller]).toEqual([0, 0]);
      expect(Math.abs(across!)).toBeLessThan(8);
    }
  });
}

for (const path of ["/", "/colors/", "/examples/authentication/", "/examples/dashboard/", "/examples/tasks/", "/examples/playground/", "/examples/rtl/", "/404.html"]) {
  for (const width of [360, 768, 1440]) {
    test(`${path} at ${width} has no error and fits the window`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", ({ message }) => errors.push(message));
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      await page.route(/github/, (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }));
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      expect(errors).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
}

test("the code of an example comes whole when it is opened, and is copied whole", async ({ page }) => {
  const copied = await clipboard(page);
  await page.goto("/docs/components/badge/");
  const code = page.locator("[data-slot=code]").first();
  const lines = code.locator("[data-line]");
  await expect(lines).toHaveCount(5);
  await code.getByRole("button", { name: "View Code" }).click();
  await expect(lines.last()).toHaveText("}");
  await code.getByRole("button", { name: "Copy" }).click();
  await expect.poll(copied).toMatch(/^import [\s\S]*export default function BadgeDemo[\s\S]*\n}\s*$/);
});

test("the sidebar of the documentation keeps its place from page to page", async ({ page }) => {
  await page.goto("/docs/components/button/");
  const place = () => page.locator("nav[aria-label=Documentation]").evaluate((nav) => nav.scrollTop);
  const link = page.locator("nav[aria-label=Documentation]").getByRole("link", { name: "Popover", exact: true });
  await link.scrollIntoViewIfNeeded();
  const before = await place();
  expect(before).toBeGreaterThan(0);
  await link.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Popover");
  expect(Math.abs((await place()) - before)).toBeLessThan(2);
});

test("the search is gone in the frame after Escape, and opens again whole and at its top", async ({ page }) => {
  await page.goto("/docs/");
  const panel = page.locator("header [data-slot=dialog-content]");
  const rows = panel.locator("[data-slot=command-item]");
  await page.keyboard.press("Control+k");
  await expect.poll(() => rows.count()).toBeGreaterThan(300);
  const all = await rows.count();
  await page.keyboard.type("button");
  await expect.poll(() => rows.count()).toBeLessThan(100);
  await page.evaluate(() => {
    addEventListener("keydown", () => requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(window, { gone: !document.querySelector("header [data-slot=dialog-content]")!.checkVisibility({ visibilityProperty: true }) }))), { once: true });
  });
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => (window as unknown as { gone?: boolean }).gone)).toBe(true);
  await page.keyboard.press("Control+k");
  await expect(rows).toHaveCount(all);
  await expect(rows.first()).toHaveAttribute("aria-selected", "true");
  const list = panel.locator("[data-slot=command-list]");
  expect(await list.evaluate((element) => element.scrollTop)).toBe(0);
  const height = await list.evaluate((element) => element.scrollHeight);
  await panel.evaluate((element) => element.toggleAttribute("data-opening", true));
  expect(await list.evaluate((element) => element.scrollHeight)).toBe(height);
});

test("a change of theme leaves no colour on its way", async ({ page }) => {
  await page.goto("/docs/components/button/");
  const moving = await page.evaluate(() => {
    document.querySelector<HTMLElement>("[data-switch=mode]")!.click();
    return document.getAnimations().filter((change) => change instanceof CSSTransition && change.playState === "running").length;
  });
  expect(moving).toBe(0);
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the groups of the search that are out of view are counted", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", HEARD);
  await page.goto("/docs/");
  const panel = page.locator("header [data-slot=dialog-content]");
  const rows = panel.locator("[data-slot=command-item]");
  await page.keyboard.press("Control+k");
  await expect.poll(() => rows.count()).toBeGreaterThan(300);
  await expect(panel).not.toHaveAttribute("data-opening");
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send("Accessibility.getFullAXTree");
  const heard = nodes.filter(({ ignored, role }) => !ignored && role?.value === "option");
  expect(heard).toHaveLength(await rows.count());
  expect(heard.every(({ name }) => name?.value)).toBe(true);
  const groups = nodes.filter(({ ignored, role, name }) => !ignored && role?.value === "group" && name?.value);
  expect(groups.length).toBeGreaterThanOrEqual(await panel.locator("[data-slot=command-group]").count());
});

test("the groups of the search that are out of view are reached by keyboard", async ({ page }) => {
  await page.goto("/docs/");
  const panel = page.locator("header [data-slot=dialog-content]");
  const rows = panel.locator("[data-slot=command-item]");
  await page.keyboard.press("Control+k");
  await expect.poll(() => rows.count()).toBeGreaterThan(300);
  await expect(panel).not.toHaveAttribute("data-opening");
  const chosen = panel.locator("[aria-selected=true]");
  for (const [key, row] of [["End", rows.last()], ["ArrowUp", rows.nth(-2)], ["Home", rows.first()]] as const) {
    await page.keyboard.press(key);
    await expect(row).toHaveAttribute("aria-selected", "true");
    await expect(chosen).toBeInViewport({ ratio: 1 });
    await expect(panel.getByRole("combobox")).toHaveAttribute("aria-activedescendant", (await row.getAttribute("id"))!);
  }
  await page.keyboard.press("Home");
  for (let at = 0; at < 90; at += 1) await page.keyboard.press("ArrowDown");
  await expect(rows.nth(90)).toHaveAttribute("aria-selected", "true");
  await expect(chosen).toBeInViewport({ ratio: 1 });
});

for (const [what, key] of [["typed into", "b"], ["closed", "Escape"]] as const)
  test(`every option of the search is heard when it is ${what} while its list comes`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", HEARD);
    let answer = (): void => {};
    const asked = new Promise<void>((done) => (answer = done));
    await page.route("**/command.json", async (route) => {
      await asked;
      await route.continue();
    });
    await page.goto("/docs/");
    const panel = page.locator("header [data-slot=dialog-content]");
    const rows = panel.locator("[data-slot=command-item]");
    await page.keyboard.press("Control+k");
    await expect(panel).toBeVisible();
    await page.keyboard.press(key);
    answer();
    if (key === "Escape") {
      await expect(panel).toBeHidden();
      await expect(rows.first()).toBeAttached();
      await page.keyboard.press("Control+k");
    }
    await expect.poll(() => rows.count()).toBeGreaterThan(key === "Escape" ? 300 : 30);
    await expect(panel).not.toHaveAttribute("aria-busy");
    await expect(panel).not.toHaveAttribute("data-opening");
    const session = await page.context().newCDPSession(page);
    await expect
      .poll(async () => (await session.send("Accessibility.getFullAXTree")).nodes.filter(({ ignored, role }) => !ignored && role?.value === "option").length - (await rows.count()))
      .toBe(0);
  });

test("the boards of Sera have its look and answer", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 1000 });
  await page.goto("/sera/");
  await expect(page.getByRole("heading", { level: 1, name: "Introducing Sera" })).toBeVisible();
  const more = page.getByRole("button", { name: "Load more content" });
  expect(await more.evaluate((element) => getComputedStyle(element).textTransform)).toBe("uppercase");
  const title = page.getByRole("heading", { name: "Audience Analytics" });
  expect(await title.evaluate((element) => getComputedStyle(element).fontFamily)).toContain("Playfair Display");
  expect(await page.getByPlaceholder("Search articles...").evaluate((element) => getComputedStyle(element.closest("[data-slot=input-group]")!).borderLeftColor)).toBe("rgba(0, 0, 0, 0)");
  const rows = page.locator("[data-slot=card]", { hasText: "Top Editorials" }).locator("tbody tr");
  await expect(rows.locator("visible=true").first()).toBeVisible();
  const before = await rows.evaluateAll((all) => all.filter((row) => row.checkVisibility()).length);
  expect(before).toBe(5);
  await more.click();
  await expect(more).toBeHidden({ timeout: 5000 });
  await expect.poll(() => rows.evaluateAll((all) => all.every((row) => row.checkVisibility()))).toBe(true);

  await page.getByRole("button", { name: "Last 30 days" }).click();
  await page.getByRole("menuitemradio", { name: "This month" }).click();
  await expect(page.getByRole("button", { name: "This month" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitemradio", { name: "This month" })).toBeHidden();

  const asset = page.locator("button[aria-pressed]", { has: page.locator("p") }).nth(2);
  const name = (await asset.locator("p").first().textContent())!;
  await asset.click();
  await expect(asset).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();

  const row = page.locator("tr[data-slot=table-row]", { has: page.getByRole("checkbox", { name: /^Select / }) }).nth(2);
  await row.locator("td").nth(2).click();
  await expect(row.getByRole("checkbox")).toBeChecked();
  await row.getByRole("button", { name: /^Open actions/ }).click();
  await page.getByRole("menu").evaluate((menu) => Promise.all(menu.getAnimations().map(({ finished }) => finished)));
  await page.getByRole("menuitem", { name: "Download" }).click();
  await expect(row.getByRole("checkbox")).toBeChecked();
});
