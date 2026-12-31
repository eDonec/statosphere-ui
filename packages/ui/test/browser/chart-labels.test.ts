import { readFileSync, readdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { FONT_DEFINITIONS } from "../../src/themes/font-definitions.ts";
import { expect, test } from "./support.ts";

const WIDTHS = [320, 768, 1280];

const folderOf = (dependency: string): URL => new URL(`../../../../node_modules/${dependency}/files/`, import.meta.url);

const fileOf = (dependency: string): URL => {
  const folder = folderOf(dependency);
  const name = readdirSync(folder).find((file) => /-latin-(wght|400)-normal\.woff2$/.test(file));
  if (!name) throw new Error(`${dependency} has no upright latin file`);
  return new URL(name, folder);
};

const write = async (page: Page, dependency: string): Promise<void> => {
  const bytes = readFileSync(fileOf(dependency)).toString("base64");
  await page.evaluate(async (written) => {
    const font = new FontFace("Offered", Uint8Array.from(atob(written), (letter) => letter.charCodeAt(0)), { weight: "100 900" });
    document.fonts.add(await font.load());
    document.documentElement.style.setProperty("--font-sans", "Offered, sans-serif");
    document.body.style.fontFamily = "Offered, sans-serif";
  }, bytes);
};

interface Shown {
  id: string;
  count: number;
  over: string[];
}

const shown = (page: Page): Promise<Shown[]> =>
  page.locator("main > [data-testid]").evaluateAll((charts) =>
    charts.map((chart) => {
      const labels = [...chart.querySelectorAll(".recharts-xAxis .recharts-cartesian-axis-tick")]
        .filter((tick) => tick.checkVisibility() && +getComputedStyle(tick).opacity > 0.5)
        .map((tick) => tick.querySelector(".recharts-cartesian-axis-tick-value")!)
        .map((label) => ({ text: label.textContent!, ...label.getBoundingClientRect().toJSON() }))
        .sort((a, b) => a.left - b.left);
      const over = labels.slice(1).flatMap((label, at) => (label.left < labels[at]!.right ? [`${labels[at]!.text} | ${label.text}: ${(labels[at]!.right - label.left).toFixed(1)} px`] : []));
      return { id: (chart as HTMLElement).dataset.testid!, count: labels.length, over };
    }),
  );

test.describe("Labels of an axis in the fonts of /create", () => {
  test.beforeEach(({ page }) => page.goto("/chart-labels/Labels/"));

  for (const { name, dependency } of FONT_DEFINITIONS)
    test(`no two labels overlap in ${name}`, async ({ page }) => {
      await write(page, dependency);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        const charts = await shown(page);
        expect(charts).toHaveLength(13);
        expect(charts.filter(({ over }) => over.length), `${width} px`).toEqual([]);
        for (const { id, count } of charts) expect(count, `${id} at ${width} px`).toBeGreaterThan(0);
      }
    });
});
