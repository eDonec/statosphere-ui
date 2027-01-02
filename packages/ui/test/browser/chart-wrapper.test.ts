import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const size = (page: Page, id: string) => page.locator(`[data-chart=chart-${id}]`).evaluate((box: HTMLElement) => [box.offsetWidth, box.offsetHeight]);
const filled = (page: Page, id: string) => page.locator(`[data-chart=chart-${id}] .recharts-wrapper`).evaluate((plot) => [plot.getBoundingClientRect().width, plot.getBoundingClientRect().height]);
const legend = (page: Page, id: string) => page.locator(`[data-chart=chart-${id}] .recharts-legend-wrapper`);

test.describe("ChartContainer", () => {
  for (const [name, id, wide, high] of [
    ["is 16 to 9 and as wide as its parent without a class", "usual", 640, 360],
    ["takes a fixed width and height", "fixed", 410, 200],
    ["takes a share of a parent with a size", "half", 200, 150],
    ["stays square under the greatest height", "square", 250, 250],
    ["is never less than the least width and height", "least", 200, 120],
    ["fills what a flex row leaves", "flex", 500, 180],
    ["fills its place in a grid", "grid", 320, 180],
  ] as const) {
    test(name, async ({ page, visit }) => {
      await visit("chart-wrapper/Sizes");
      expect(await size(page, id)).toEqual([wide, high]);
      expect(await filled(page, id)).toEqual([wide, high]);
    });
  }

  test("follows its parent without a script of its own", async ({ page, visit }) => {
    await visit("chart-wrapper/Resizing");
    expect(await filled(page, "resizing")).toEqual([600, 337.5]);
    await page.getByRole("button", { name: "Narrow" }).click();
    await expect.poll(() => filled(page, "resizing")).toEqual([300, 168.75]);
  });

  test("names its colours after the id, or a name of its own, and passes class, style and other attributes on", async ({ page, visit }) => {
    await visit("chart-wrapper/Attributes");
    const given = page.getByTestId("given");
    await expect(given).toHaveAttribute("data-chart", "chart-given");
    await expect(given).toHaveClass(/h-\[200px\]/);
    await expect(given).toHaveCSS("opacity", "0.5");
    await expect(page.getByTestId("bare")).toHaveAttribute("data-chart", /^chart-.+/);
    await expect(page.getByTestId("bare")).not.toHaveAttribute("data-chart", "chart-given");
  });
});

test.describe("ChartLegend", () => {
  test("names each series by its label, sorted, in its colour or with its icon", async ({ page, visit }) => {
    await visit("chart-wrapper/Legends");
    await expect(legend(page, "below")).toHaveText(/^\s*Desktop\s*Mobile\s*$/);
    await expect(legend(page, "below").locator("[style*=background]")).toHaveCSS("background-color", "rgb(255, 0, 0)");
    await expect(legend(page, "below").getByTestId("star")).toHaveCount(1);
  });

  test("stands below the plot and takes its room from it", async ({ page, visit }) => {
    await visit("chart-wrapper/Legends");
    const bars = (id: string) => page.locator(`[data-chart=chart-${id}] .recharts-rectangle`).evaluateAll((all) => Math.max(...all.map((one) => one.getBoundingClientRect().height)));
    const lowest = await page.locator("[data-chart=chart-below] .recharts-rectangle").evaluateAll((all) => Math.max(...all.map((one) => one.getBoundingClientRect().bottom)));
    expect((await legend(page, "below").boundingBox())!.y).toBeGreaterThanOrEqual(lowest - 0.5);
    expect(await bars("below")).toBeLessThan(await bars("none"));
  });

  test("stands above with verticalAlign, takes the classes of both parts, and leaves icons out with hideIcon", async ({ page, visit }) => {
    await visit("chart-wrapper/Legends");
    const above = legend(page, "above");
    const line = (await page.locator("[data-chart=chart-above] .recharts-line").first().boundingBox())!;
    const place = (await above.boundingBox())!;
    expect(place.y + place.height).toBeLessThanOrEqual(line.y + 0.5);
    await expect(above.locator(":scope > div")).toHaveClass(/pb-3.*-translate-y-px.*flex-wrap/);
    await expect(above.getByTestId("star")).toHaveCount(0);
    await expect(above.locator("[style*=background]")).toHaveCount(2);
  });

  test("shows content of any kind, and a series whose data are not there", async ({ page, visit }) => {
    await visit("chart-wrapper/Legends");
    await expect(legend(page, "custom")).toHaveText("Our own legend");
    await expect(legend(page, "absent")).toHaveText("Absent");
    await expect(legend(page, "none")).toHaveCount(0);
  });

  test("does not read name and fill from the rows of a bar chart", async ({ page, visit }) => {
    await visit("chart-wrapper/Legends");
    await expect(page.getByText("Not a label")).toHaveCount(0);
  });
});
