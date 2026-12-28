import { type Page, test as base } from "@playwright/test";

export { expect } from "@playwright/test";

interface Fixtures {
  visit: (path: string) => Promise<void>;
  calls: (name: string) => Promise<unknown[][]>;
}

export const test = base.extend<Fixtures>({
  visit: async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    await use(async (path) => {
      await page.goto(`/${path}/`);
      await page.waitForFunction(() => [...document.querySelectorAll("[data-c]:not([data-load])")].every((element) => element.hasAttribute("data-enhanced")));
    });
    if (problems.length > 0) throw new Error(problems.join("\n"));
  },
  calls: async ({ page }, use) => {
    await use((name) => page.evaluate((key) => (globalThis as { calls?: Record<string, unknown[][]> }).calls?.[key] ?? [], name));
  },
});

export const settled = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    await Promise.allSettled(document.getAnimations().filter((animation) => animation.timeline === document.timeline).map((animation) => animation.finished));
  });
