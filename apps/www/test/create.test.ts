import { readdirSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const open = async (page: Page, address: string) => {
  await page.addInitScript(() => localStorage.setItem("create-welcome", "seen"));
  await page.goto(address);
  const frame = page.frameLocator('iframe[title="Preview"]').locator("html");
  await expect(frame).toHaveAttribute("data-style", /./);
  return frame;
};

const pick = (page: Page, name: string) => page.getByRole("menuitemradio", { name, exact: true });

test.describe("create", () => {
  test("a first visit is welcomed, once", async ({ page }) => {
    await page.goto("/create/");
    const welcome = page.getByRole("dialog", { name: "Build your own StatoSphere UI" });
    await expect(welcome).toBeVisible();
    await welcome.getByRole("button", { name: "Get Started" }).click();
    await expect(welcome).toBeHidden();
    await page.reload();
    await expect(page.getByRole("button", { name: /^Style/ })).toContainText("Rhea");
    await expect(welcome).toBeHidden();
  });

  test("on a phone the design is chosen by keyboard alone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/create/");
    const welcome = page.getByRole("dialog", { name: "Build your own StatoSphere UI" });
    await expect(welcome.getByRole("button", { name: "Get Started" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(welcome).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(page.locator("header button").first()).toBeFocused();
    const style = page.getByRole("button", { name: /^Style/ });
    await style.focus();
    await page.keyboard.press("Enter");
    await expect(pick(page, "Vega")).toBeFocused();
    const [menu, card] = [(await page.getByRole("menu").boundingBox())!, (await page.locator("[data-slot=card]").last().boundingBox())!];
    expect([menu.x, menu.width].map(Math.round)).toEqual([card.x + 1, card.width - 2].map(Math.round));
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    await expect(style).toContainText("Nova");
    await expect(style).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Lock Style" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: /^Base Color/ })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test("without script the preview shows, and the page says what needs it", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, baseURL: baseURL! });
    const page = await context.newPage();
    await page.goto("/create/");
    const note = page.locator("[data-slot=card] noscript");
    expect(await note.textContent()).toBe("Changing the design needs JavaScript.");
    await expect(note).toBeInViewport({ ratio: 1 });
    await expect(page.frameLocator("noscript iframe").getByText("Contribution History").first()).toBeVisible();
    await page.goto("/themes/");
    await page.waitForURL("**/create/");
    await context.close();
  });

  test("a style shows under the pointer, and stays once chosen", async ({ page }) => {
    const frame = await open(page, "/create/");
    await expect(frame).toHaveAttribute("data-style", "rhea");
    await page.getByRole("button", { name: /^Style/ }).click();
    await pick(page, "Lyra").hover();
    await expect(frame).toHaveAttribute("data-style", "lyra");
    expect(new URL(page.url()).search).toBe("");
    await page.mouse.move(1200, 600);
    await expect(frame).toHaveAttribute("data-style", "rhea");
    await pick(page, "Sera").click();
    await expect(frame).toHaveAttribute("data-style", "sera");
    expect(new URL(page.url()).searchParams.get("preset")).toMatch(/^b/);
  });

  test("the preview changes in the document it has", async ({ page }) => {
    const frame = await open(page, "/create/");
    await frame.evaluate((root) => root.setAttribute("data-kept", ""));
    await page.getByRole("button", { name: /^Theme/ }).click();
    await pick(page, "Blue").click();
    await expect(frame).toHaveAttribute("data-theme", "blue");
    await expect(frame).toHaveAttribute("data-kept", "");
  });

  for (const menu of ["dropdown-menu", "context-menu", "menubar", "select", "combobox"])
    test(`the colour of the menus reaches ${menu}`, async ({ page }) => {
      for (const color of ["default", "inverted", "default-translucent", "inverted-translucent"]) {
        await page.goto(`/preview/${menu}-example/?menuColor=${color}`);
        const popups = page.locator(`[data-slot^=${menu}][data-slot$=content]`);
        expect(await popups.count()).toBeGreaterThan(0);
        const seen = await popups.evaluateAll((all) =>
          all.map((popup) => ({ dark: popup.classList.contains("dark"), blurred: getComputedStyle(popup, "::before").backdropFilter.includes("blur(") })),
        );
        expect(new Set(seen.map((one) => JSON.stringify(one)))).toEqual(new Set([JSON.stringify({ dark: color.startsWith("inverted"), blurred: color.endsWith("translucent") })]));
      }
    });

  test("keys undo, redo, shuffle and reset", async ({ page }) => {
    const frame = await open(page, "/create/");
    await page.getByRole("button", { name: /^Theme/ }).click();
    await pick(page, "Blue").click();
    await page.keyboard.press("Escape");
    await expect(frame).toHaveAttribute("data-theme", "blue");
    await page.keyboard.press("Control+z");
    await expect(frame).not.toHaveAttribute("data-theme", "blue");
    await page.keyboard.press("Control+Shift+z");
    await expect(frame).toHaveAttribute("data-theme", "blue");
    const before = page.url();
    await page.keyboard.press("r");
    await expect.poll(() => page.url()).not.toBe(before);
    await page.keyboard.press("Shift+R");
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(page.getByRole("button", { name: "Reset", exact: true })).toBeHidden();
  });

  test("a reset keeps the style, and gives back the rest of its preset", async ({ page }) => {
    const frame = await open(page, "/create/?style=lyra&theme=blue");
    await expect(frame).toHaveAttribute("data-theme", "blue");
    await page.keyboard.press("Shift+R");
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(frame).toHaveAttribute("data-theme", "neutral");
    await expect(frame).toHaveAttribute("data-style", "lyra");
    await expect(frame).toHaveAttribute("data-font", "jetbrains-mono");
  });

  test("an address opens its design, and a pasted code replaces it", async ({ page }) => {
    const frame = await open(page, "/create/?style=lyra&item=preview");
    await expect(frame).toHaveAttribute("data-style", "lyra");
    await expect(page.locator('iframe[title="Preview"]')).toHaveAttribute("src", /\/preview\/preview\/$/);
    await page.keyboard.press("o");
    await page.getByRole("textbox", { name: "Preset code" }).fill("--preset b2D0wqNxT");
    await page.keyboard.press("Enter");
    await expect.poll(() => new URL(page.url()).searchParams.get("preset")).toBe("b2D0wqNxT");
  });

  test("the toasts of an example take the chosen style, where shadcn has them", async ({ page }) => {
    await open(page, "/create/?style=lyra&item=sonner-example");
    const frame = page.frameLocator('iframe[title="Preview"]');
    const middle = await frame.locator("html").evaluate(() => innerWidth / 2);
    await frame.getByRole("button", { name: "Show Toast" }).first().click();
    const sonner = frame.locator("[data-sonner-toast]");
    await expect(sonner).toContainText("Event has been created");
    await expect(sonner).toHaveCSS("border-radius", "0px");
    await expect.poll(() => sonner.evaluate((toast) => toast.getBoundingClientRect().top)).toBe(24);
    expect(Math.abs((await sonner.evaluate((toast) => toast.getBoundingClientRect().left + toast.getBoundingClientRect().width / 2)) - middle)).toBeLessThan(1);

    await open(page, "/create/?style=lyra&item=toast-example");
    await frame.getByRole("button", { name: "Show Toast" }).first().click();
    const toast = frame.locator("[data-slot=toast]");
    await expect(toast).toContainText("Sunday, December 3 at 9:00 AM");
    await expect(toast).toHaveCSS("border-radius", "0px");
  });

  test("the preview goes to an example that is searched for", async ({ page }) => {
    await open(page, "/create/");
    await page.keyboard.press("Control+p");
    const dialog = page.getByRole("dialog", { name: "Command Palette" });
    await dialog.getByRole("combobox").fill("accor");
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect.poll(() => new URL(page.url()).searchParams.get("item")).toBe("accordion-example");
    await expect(page.frameLocator('iframe[title="Preview"]').getByText("Basic", { exact: true }).first()).toBeVisible();
  });

  test("the command carries the preset of the address", async ({ page }) => {
    await open(page, "/create/?preset=b2D0wqNxT");
    await page.getByRole("button", { name: "Get Code" }).first().click();
    await expect(page.getByRole("dialog").getByText(/init .*--preset b2D0wqNxT/).first()).toBeVisible();
  });
});

test.describe("previews", () => {
  for (const name of readdirSync(new URL("../dist/preview/", import.meta.url), { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== "typeset").map((entry) => entry.name))
    test(`${name} runs without an error, and no link of it is empty`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", ({ message }) => errors.push(message));
      await page.goto(`/preview/${name}/`);
      expect(await page.locator("a:not([aria-label], [data-slot=dialog-overlay]):empty").count()).toBe(0);
      expect(errors).toEqual([]);
    });
});

test.describe("typeset", () => {
  test("a font shows under the pointer, and stays once chosen", async ({ page }) => {
    await page.goto("/typeset/");
    const frame = page.frameLocator('iframe[title="Typeset preview"]').locator("html");
    await page.getByRole("button", { name: /^Body/ }).click();
    await pick(page, "Lora").hover();
    await expect(frame).toHaveAttribute("data-font", "lora");
    expect(new URL(page.url()).search).toBe("");
    await pick(page, "Lora").click();
    await expect.poll(() => page.url()).toContain("lora");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Control+z");
    await expect(frame).not.toHaveAttribute("data-font", "lora");
  });

  test("the prompt names the font of the address", async ({ page }) => {
    await page.goto("/typeset/?body=lora");
    await page.getByRole("tab", { name: "Prompt" }).first().click();
    await expect(page.getByRole("tabpanel", { name: "Prompt" }).first()).toContainText("Lora");
  });

  test("the style sheet is a file", async ({ request }) => {
    const answer = await request.get("/typeset.css");
    expect(answer.headers()["content-type"]).toContain("text/css");
    expect(await answer.text()).toContain(".typeset");
  });
});
