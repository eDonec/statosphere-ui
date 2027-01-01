import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const [base = "http://localhost:4321"] = process.argv.slice(2);
const to = fileURLToPath(new URL("../public/images/", import.meta.url));
const boards = { "sera-01": 0, "sera-02": 1, "sera-03": 2, "sera-06": 5 };
const width = 1352;
const browser = await chromium.launch({ channel: "chrome" });
for (const colorScheme of ["light", "dark"] as const) {
  const page = await browser.newPage({ viewport: { width: 1480, height: 1000 }, deviceScaleFactor: 2, bypassCSP: true, colorScheme, reducedMotion: "reduce" });
  await page.goto(`${base}/sera/`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: `.sera-board{content-visibility:visible!important;flex:none!important;width:${width}px!important}header.sticky{position:static!important}` });
  await page.evaluate(() => document.fonts.ready);
  for (const [name, index] of Object.entries(boards)) {
    const path = `${to}${name}-${colorScheme}.png`;
    await page.locator(".sera-board").nth(index).screenshot({ path });
    execFileSync("magick", [path, "+dither", "-colors", "64", `PNG8:${path}`]);
  }
}
await browser.close();
