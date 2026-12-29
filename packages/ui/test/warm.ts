import { type FullConfig, webkit } from "@playwright/test";

const pages = [
  ["alert-dialog/Basic", 1],
  ["combobox/Basic", 1],
  ["combobox/InDialog", 2],
  ["context-menu/Basic", 0],
  ["dialog/Contained", 1],
  ["drawer/Nested", 3],
  ["dropdown-menu/Basic", 1],
  ["hover-card/Opened", 0],
  ["menubar/Basic", 1],
  ["navigation-menu/Basic", 1],
  ["popover/Nested", 2],
  ["select/Basic", 1],
  ["sheet/Sides", 1],
  ["sidebar/Floating", 0],
  ["tooltip/Opened", 0],
] as const;

export default async ({ projects }: FullConfig): Promise<void> => {
  const { baseURL, viewport, deviceScaleFactor } = projects.find(({ name }) => name === "webkit")!.use;
  const start = performance.now();
  const browser = await webkit.launch();
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    const page = await browser.newPage({ baseURL: baseURL!, reducedMotion, viewport: viewport!, deviceScaleFactor: deviceScaleFactor! });
    const drawn = () =>
      page.evaluate(async () => {
        for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
        await Promise.allSettled(document.getAnimations().filter(({ timeline }) => timeline === document.timeline).map(({ finished }) => finished));
        for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
      });
    for (const [path, openers] of pages) {
      await page.goto(`/${path}/`);
      await page.waitForFunction(() => [...document.querySelectorAll("[data-c]:not([data-load])")].every((element) => element.hasAttribute("data-enhanced")));
      await drawn();
      for (let at = 0; at < openers; at++) {
        await page.evaluate((index) => document.querySelectorAll<HTMLElement>("[popovertarget], [commandfor][command=show-modal]")[index]?.click(), at);
        await drawn();
      }
      for (let at = 0; at < openers; at++) {
        await page.keyboard.press("Escape");
        await drawn();
      }
    }
    await page.close();
  }
  await browser.close();
  console.log(`WebKit drew every popup once in ${((performance.now() - start) / 1000).toFixed(1)} s`);
};
