import { type Page, test as base } from "@playwright/test";
import { nameOf, reportOf } from "../waiting.ts";

export { expect } from "@playwright/test";

interface Fixtures {
  waiting: void;
  visit: (path: string) => Promise<void>;
  calls: (name: string) => Promise<unknown[][]>;
}

export const test = base.extend<Fixtures>({
  waiting: [
    async ({}, use, info) => {
      const report = reportOf(nameOf(info.titlePath), info.project.name);
      if (report) info.fail(true, `docs/upstream/${report}`);
      await use();
    },
    { auto: true },
  ],
  visit: async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    if (process.env.LATE) await late(page);
    await use(async (path) => {
      await page.goto(`/${path}/`);
      await page.waitForFunction(() =>
        [...document.querySelectorAll("[data-c]:not([data-enhanced])")].every((element) => {
          const { top, bottom, left, right } = element.getBoundingClientRect();
          return element.hasAttribute("data-l") && !(top < innerHeight && bottom > 0 && left < innerWidth && right > 0 && element.checkVisibility());
        }),
      );
      if (process.env.LATE) await arrive(page);
    });
    if (problems.length > 0) throw new Error(problems.join("\n"));
  },
  calls: async ({ page }, use) => {
    await use((name) => page.evaluate((key) => (globalThis as { calls?: Record<string, unknown[][]> }).calls?.[key] ?? [], name));
  },
});

export const holdIdle = async (page: Page): Promise<() => Promise<void>> => {
  await page.addInitScript(() => {
    const held: (() => void)[] = [];
    Object.assign(window, { requestIdleCallback: (run: () => void) => held.push(run), idle: () => held.splice(0).forEach((run) => run()) });
  });
  return () => page.evaluate(() => (window as unknown as { idle(): void }).idle());
};

export const settled = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    await Promise.allSettled(document.getAnimations().filter(({ timeline }) => timeline === document.timeline).map((animation) => animation.finished));
  });

export const restyle = (page: Page, css: string): Promise<void> =>
  page.evaluate((text) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    document.adoptedStyleSheets.push(sheet);
  }, css);

export const finish = (page: Page): Promise<void> =>
  page.evaluate(() => {
    for (const animation of document.getAnimations()) if (animation.timeline === document.timeline) animation.finish();
  });

export const late = async (page: Page): Promise<void> => {
  await page.route(
    (url) => url.pathname.endsWith("/"),
    async (route) => {
      if (route.request().resourceType() !== "document") return route.continue();
      const response = await route.fetch();
      const body = (await response.text()).replace(/<link rel="stylesheet" href="([^"]+)">/g, '<meta name="late" content="$1">');
      await route.fulfill({ response, body });
    },
  );
};

export const arrive = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    await frame();
    await frame();
    await Promise.all(
      [...document.querySelectorAll<HTMLMetaElement>("meta[name=late]")].map((meta) => {
        const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: meta.content });
        const loaded = new Promise((done) => (link.onload = link.onerror = done));
        meta.replaceWith(link);
        return loaded;
      }),
    );
    await frame();
    await frame();
  });
