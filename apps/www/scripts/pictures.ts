import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const [base = "http://localhost:4321", ...names] = process.argv.slice(2);
const to = fileURLToPath(new URL("../public/examples/", import.meta.url));
mkdirSync(to, { recursive: true });
const heights: Record<string, number> = { playground: 975, tasks: 1062 };
const browser = await chromium.launch({ channel: "chrome" });
for (const colorScheme of ["light", "dark"] as const) {
  const page = await browser.newPage({ viewport: { width: 1362, height: 1000 }, colorScheme, reducedMotion: "reduce" });
  for (const name of names) {
    await page.goto(`${base}/examples/${name}/`);
    await page.evaluate(() => document.fonts.ready);
    const box = page.locator(".theme-container > div");
    await box.scrollIntoViewIfNeeded();
    const at = await box.boundingBox();
    if (!at) throw new Error(`${name} shows nothing`);
    await page.screenshot({
      path: `${to}${name}-${colorScheme}.png`,
      fullPage: true,
      clip: { x: at.x + 1, y: at.y + (await page.evaluate(() => scrollY)) + 1, width: Math.round(at.width - 2), height: Math.min(heights[name] ?? 843, Math.round(at.height - 2)) },
    });
  }
}
await browser.close();
