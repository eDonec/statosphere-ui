import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const pages = [[400, 2400], [300, 4567], [300, 1398], [200, 9800], [278, 3908], [189, 4800]] as const;
const named = (at: number) => `Page ${"ABCDEF"[at]}`;
const kinds = [
  { at: 0, name: "PieChart", label: "uv", text: (row: number) => ["uv", named(row), `${pages[row]![0]}`], near: [80, 50], far: [80, -10] },
  { at: 1, name: "RadarChart", label: "uv, My custom name, amt", text: (row: number) => [named(row), "uv", `${pages[row]![0]}`, "My custom name", pages[row]![1].toLocaleString("en"), "amt", "2,400"], near: [60, 90], far: [60, 30] },
  { at: 2, name: "RadialBarChart", label: "uv, My custom name, amt", text: (row: number) => ["uv", "uv", `${pages[row]![0]}`, "My custom name", pages[row]![1].toLocaleString("en"), "amt", "2,400"], near: [10, 45], far: [108, 45] },
] as const;
const rows = [[0, 5], [0, 1], [0, 5]] as const;

const to = async (page: Page, chart: Locator, [radius, angle]: readonly [number, number]) => {
  const box = (await chart.boundingBox())!;
  const turn = (angle * Math.PI) / 180;
  await page.mouse.move(box.x + 150 + radius * Math.cos(turn), box.y + 150 - radius * Math.sin(turn));
};
const words = async (pane: Locator) => (await pane.innerText()).split(/\n+/).map((word) => word.trim()).filter(Boolean);

for (const { at, name, label, text, near, far } of kinds)
  test.describe(`Tooltip visibility as a child of ${name}`, () => {
    test("nothing shows before the pointer comes, the content follows it, and leaving hides it", async ({ page, visit }) => {
      await visit("chart-polar-shared/Plain");
      const chart = page.locator("[data-slot=chart]").nth(at);
      const pane = chart.locator(".recharts-tooltip-wrapper");
      await expect(pane).toBeHidden();
      await expect(chart.locator(".recharts-active-dot").filter({ visible: true })).toHaveCount(0);
      const seen = [];
      for (const place of [near, far]) {
        await to(page, chart, place);
        await expect(pane).toBeVisible();
        const box = (await pane.boundingBox())!;
        seen.push({ box, words: await words(pane) });
      }
      expect(seen.map((one) => one.words)).toEqual(rows[at]!.map((row) => text(row)));
      expect(seen[0]!.box).not.toEqual(seen[1]!.box);
      await expect(chart.locator(".recharts-active-dot").filter({ visible: true })).toHaveCount(name === "RadarChart" ? 3 : 0);
      await expect(chart.locator(".recharts-tooltip-cursor").filter({ visible: true })).toHaveCount(name === "PieChart" ? 0 : 1);
      await page.mouse.move(900, 700);
      await expect(pane).toBeHidden();
    });

    test("does not react to clicks", async ({ page, visit }) => {
      await visit("chart-polar-shared/Plain");
      const chart = page.locator("[data-slot=chart]").nth(at);
      const pane = chart.locator(".recharts-tooltip-wrapper");
      const plot = chart.getByRole("application");
      await plot.dispatchEvent("click");
      await expect(pane).toBeHidden();
      await to(page, chart, near);
      const before = await words(pane);
      await page.mouse.click(...(await chart.boundingBox().then((box) => [box!.x + 150 + near[0] * Math.cos((near[1] * Math.PI) / 180), box!.y + 150 - near[0] * Math.sin((near[1] * Math.PI) / 180)] as const)));
      await expect(pane).toBeVisible();
      expect(await words(pane)).toEqual(before);
    });

    test("a defaultIndex shows its row, the last one when it is too large, and nothing when it is below zero", async ({ page, visit }) => {
      for (const [path, row] of [["Third", 3], ["Beyond", 5], ["Below", undefined]] as const) {
        await visit(`chart-polar-shared/${path}`);
        const pane = page.locator("[data-slot=chart]").nth(at).locator(".recharts-tooltip-wrapper");
        if (row === undefined) await expect(pane).toBeHidden();
        else {
          await expect(pane).toBeVisible();
          expect(await words(pane)).toEqual(text(row));
        }
      }
    });

    test("own content, and no cursor", async ({ page, visit }) => {
      await visit("chart-polar-shared/OwnContent");
      const chart = page.locator("[data-slot=chart]").nth(at);
      const box = (await chart.boundingBox())!;
      await page.mouse.move(box.x + 200, box.y + 120);
      await expect(chart.locator(".recharts-tooltip-wrapper")).toBeVisible();
      await expect(chart.locator(".recharts-tooltip-wrapper")).toHaveText("Own");
      await expect(chart.locator(".recharts-tooltip-cursor").filter({ visible: true })).toHaveCount(0);
      await expect(chart.locator(".recharts-active-dot").filter({ visible: true })).toHaveCount(0);
    });

    test("Static scanning for accessibility markup issues", async ({ page, visit }) => {
      await visit("chart-polar-shared/Plain");
      const chart = page.locator("[data-slot=chart]").nth(at);
      await expect(chart.getByRole("application", { name: label, exact: true })).toHaveAttribute("tabindex", "0");
      await expect(chart.locator("[tabindex]")).toHaveCount(1);
      const problems = await chart.evaluate((one) => {
        const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id);
        return {
          twice: ids.filter((id, i) => ids.indexOf(id) !== i),
          readOut: [...one.querySelectorAll("svg, canvas, img")].filter((picture) => !picture.closest("[aria-hidden=true]") && !picture.getAttribute("aria-label")).length,
          unknown: [...one.querySelectorAll("[aria-labelledby], [aria-describedby]")].filter((part) => !document.getElementById(part.getAttribute("aria-labelledby") ?? part.getAttribute("aria-describedby")!)).length,
        };
      });
      expect(problems).toEqual({ twice: [], readOut: 0, unknown: 0 });
    });
  });
