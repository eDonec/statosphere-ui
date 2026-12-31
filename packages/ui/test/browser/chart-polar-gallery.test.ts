import { readFileSync } from "node:fs";
import { expect, settled, test } from "./support.ts";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const namesIn = (file: string): string[] => [...readFileSync(new URL(`../site/src/cases/${file}.tsx`, import.meta.url), "utf8").matchAll(/^export (?:\{ default as|const|function) (\w+)/gm)].map(([, name]) => name!);

for (const file of ["chart-polar-gallery", "chart-polar", "chart-polar-shared"])
  test.describe(`every page of ${file} starts without an error beside fixed and changing charts`, () => {
    for (const name of namesIn(file))
      test(name, async ({ page, visit }) => {
        await visit(`${file}/${name}`);
        const drawn = await page.locator(".recharts-sector, .recharts-polygon").count();
        expect(drawn).toBeGreaterThan(0);
        await settled(page);
        const tip = page.locator(".recharts-tooltip-layer").first();
        if ((await tip.count()) > 0) {
          const pane = page.locator(".recharts-tooltip-wrapper").first();
          await tip.focus();
          await page.keyboard.press("Escape");
          await expect(pane).toBeHidden();
          await page.keyboard.press("Enter");
          await expect(pane).toBeVisible();
        }
        expect(await page.locator(".recharts-sector, .recharts-polygon").count()).toBe(drawn);
      });
  });
