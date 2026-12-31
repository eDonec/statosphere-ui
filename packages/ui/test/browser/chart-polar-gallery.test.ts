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

for (const [name, spots] of [
  ["ChartRadialStacked", [[-80, -30], [85, -30]]],
  ["ChartPieLabelList", [[60, -20], [-60, 20], [-30, 60]]],
] as const)
  test(`the open tooltip lies above the text of ${name}`, async ({ page, visit }) => {
    await visit(`chart-polar-gallery/${name}`);
    await settled(page);
    const frame = (await page.locator("[data-slot=chart]").boundingBox())!;
    const pane = page.locator(".recharts-tooltip-wrapper").first();
    const met: string[] = [];
    for (const [x, y] of spots) {
      await page.mouse.move(frame.x + frame.width / 2 + x, frame.y + frame.height / 2 + y);
      await expect(pane).toBeVisible();
      met.push(
        ...(await pane.evaluate((tip) => {
          const frame = tip.closest<HTMLElement>("[data-slot=chart]")!;
          const all = [...frame.querySelectorAll<HTMLElement>("*")];
          for (const one of all) one.style.setProperty("pointer-events", "all", "important");
          const box = tip.getBoundingClientRect();
          const found = [...frame.querySelectorAll("text")].flatMap((text) => {
            const own = text.getBoundingClientRect();
            const [left, right] = [Math.max(box.left, own.left), Math.min(box.right, own.right)];
            const [top, bottom] = [Math.max(box.top, own.top), Math.min(box.bottom, own.bottom)];
            if (right - left < 4 || bottom - top < 4) return [];
            const seen = [0.2, 0.35, 0.5, 0.65, 0.8].flatMap((x) => [0.25, 0.5, 0.75].map((y) => document.elementFromPoint(left + (right - left) * x, top + (bottom - top) * y)));
            return seen.every((element) => tip.contains(element)) ? ["tooltip"] : [`${text.textContent} above the tooltip`];
          });
          for (const one of all) one.style.removeProperty("pointer-events");
          return found;
        })),
      );
    }
    expect(met.length).toBeGreaterThan(0);
    expect(met.filter((one) => one !== "tooltip")).toEqual([]);
  });

test("the closed select of ChartPieInteractive shows the label of the month", async ({ page, visit }) => {
  await visit("chart-polar-gallery/ChartPieInteractive");
  const select = page.getByRole("combobox", { name: "Select a value" });
  await expect(select).toHaveText("January");
  await select.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "February" })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(select).toHaveText("February");
  await expect(page.locator(".recharts-label-layer")).toContainText("305");
});
