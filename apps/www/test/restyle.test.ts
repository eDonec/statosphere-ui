import { expect, type Page, test } from "@playwright/test";

interface Recalculation {
  name: string;
  ph: string;
  args: { elementCount?: number };
}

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
