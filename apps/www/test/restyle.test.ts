import { expect, type Page, test } from "@playwright/test";

interface Recalculation {
  name: string;
  ph: string;
  args: { elementCount?: number };
}

test.skip(({ browserName }) => browserName !== "chromium", "only Chromium's protocol tells how many elements a change restyles");

async function recalculations(page: Page, act: () => Promise<void>): Promise<number[]> {
  const session = await page.context().newCDPSession(page);
  const events: Recalculation[] = [];
  session.on("Tracing.dataCollected", ({ value }) => events.push(...(value as unknown as Recalculation[])));
  await session.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline"] } });
  await act();
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const complete = new Promise((done) => session.once("Tracing.tracingComplete", done));
  await session.send("Tracing.end");
  await complete;
  await session.detach();
  return events.filter(({ name, ph }) => name === "UpdateLayoutTree" && ph === "X").map(({ args }) => args.elementCount ?? 0);
}

async function restyled(page: Page, act: () => Promise<void>): Promise<number> {
  const counts = await recalculations(page, act);
  expect(counts.length).toBeGreaterThan(0);
  return Math.max(...counts);
}

const still = (page: Page): Promise<void> => expect.poll(async () => Math.max(0, ...(await recalculations(page, () => page.waitForTimeout(300))))).toBeLessThan(10);

test("a key in a form restyles the field, not the page", async ({ page }) => {
  await page.goto("/docs/forms/state/");
  expect(await page.locator("*").count()).toBeGreaterThan(2500);
  const field = page.locator("#form-state-username");
  await field.click();
  await page.keyboard.press("a");
  await still(page);
  for (const key of "bcd") expect(await restyled(page, () => page.keyboard.press(key))).toBeLessThan(50);
});

test("a field that turns invalid restyles itself, not the page", async ({ page }) => {
  await page.goto("/docs/forms/state/");
  const field = page.locator("#form-state-username");
  await field.click();
  await still(page);
  for (const state of ["true", "false"]) expect(await restyled(page, () => field.evaluate((input, value) => input.setAttribute("aria-invalid", value), state))).toBeLessThan(50);
});

const popups = [
  ["popover", '[data-slot="popover-trigger"]', "click"],
  ["select", '[data-slot="select-trigger"]', "click"],
  ["dropdown-menu", '[data-slot="dropdown-menu-trigger"]', "click"],
  ["combobox", "input[role=combobox]", "click"],
  ["menubar", '[data-slot="menubar-trigger"]', "click"],
  ["navigation-menu", '[data-slot="navigation-menu-trigger"]', "click"],
  ["context-menu", '[data-slot="context-menu-trigger"]', "right"],
  ["tooltip", '[data-slot="tooltip-trigger"]', "hover"],
  ["hover-card", '[data-slot="hover-card-trigger"]', "hover"],
] as const;

const wide = 500;
const visit = async (page: Page, name: string): Promise<void> => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`/docs/components/${name}/`);
  expect(await page.locator("*").count()).toBeGreaterThan(2 * wide);
};

for (const [name, trigger, how] of popups)
  test(`a ${name} opens and closes without a restyle of the page`, async ({ page }) => {
    await visit(page, name);
    const at = page.locator(`main ${trigger}`).first();
    const open = page.locator(`[data-slot="${name === "navigation-menu" ? "navigation-menu-positioner" : `${name}-content`}"]:popover-open`);
    await at.scrollIntoViewIfNeeded();
    for (let round = 0; round < 2; round += 1) {
      await still(page);
      const opening = await restyled(page, async () => {
        await (how === "hover" ? at.hover() : at.click({ button: how === "right" ? "right" : "left" }));
        await expect(open).toHaveCount(1);
      });
      await still(page);
      const closing = await restyled(page, async () => {
        await (how === "hover" ? page.mouse.move(0, 0) : page.keyboard.press("Escape"));
        await expect(open).toHaveCount(0);
      });
      expect(Math.max(opening, closing)).toBeLessThan(200);
    }
  });

for (const name of ["dialog", "alert-dialog", "sheet", "drawer"])
  test(`a ${name} restyles the page once when it opens and once when it closes`, async ({ page }) => {
    await visit(page, name);
    const at = page.locator(`main [data-slot="${name}-trigger"]`).locator("visible=true").first();
    const open = page.locator("dialog[open]");
    await at.scrollIntoViewIfNeeded();
    for (let round = 0; round < 2; round += 1) {
      await still(page);
      const opening = await recalculations(page, async () => {
        await at.click();
        await expect(open).toHaveCount(1);
      });
      await still(page);
      const closing = await recalculations(page, async () => {
        await page.keyboard.press("Escape");
        await expect(open).toHaveCount(0);
      });
      for (const counts of [opening, closing]) expect(counts.filter((count) => count > wide).length).toBeLessThanOrEqual(1);
    }
  });

test("the search styles its rows once when it opens for the first time", async ({ page }) => {
  await visit(page, "dialog");
  const rows = page.locator("header [data-slot=command-item]");
  await still(page);
  const counts = await recalculations(page, async () => {
    await page.keyboard.press("Control+k");
    await expect.poll(() => rows.count()).toBeGreaterThan(300);
    await expect(page.locator("header [data-slot=dialog-content]")).not.toHaveAttribute("data-opening");
    await page.waitForTimeout(500);
  });
  expect(Math.max(...counts)).toBeGreaterThan(wide);
  expect(counts.filter((count) => count > 2000).length).toBeLessThanOrEqual(1);
});
