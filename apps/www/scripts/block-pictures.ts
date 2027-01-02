import { mkdirSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const [base = "http://localhost:4321", ...given] = process.argv.slice(2);
const from = fileURLToPath(new URL("../src/blocks/", import.meta.url));
const to = fileURLToPath(new URL("../public/blocks/", import.meta.url));
const names = given.length > 0 ? given : readdirSync(from).filter((name) => /-\d\d$/.test(name) && !name.startsWith("preview") && statSync(from + name).isDirectory());
mkdirSync(to, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
for (const colorScheme of ["light", "dark"] as const) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme, reducedMotion: "reduce" });
  for (const name of names) {
    await page.goto(`${base}/view/vega/${name}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${to}${name}-${colorScheme}.png` });
  }
}
await browser.close();
