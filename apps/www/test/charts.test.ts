import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { choose } from "./choose";

const order: Record<string, string> = {
  area: "interactive default linear step legend stacked stacked-expand icons gradient axes",
  bar: "interactive default horizontal multiple stacked label label-custom mixed active negative",
  line: "interactive default linear step multiple dots dots-custom dots-colors label label-custom",
  pie: "simple separator-none label label-custom label-list legend donut donut-active donut-text stacked interactive",
  radar: "default dots lines-only label-custom grid-custom grid-none grid-circle grid-circle-no-lines grid-circle-fill grid-fill multiple legend icons radius",
  radial: "simple label grid text shape stacked",
  tooltip: "default indicator-line indicator-none label-custom label-formatter label-none formatter icons advanced",
};
const folder = resolve(import.meta.dirname, "../src/charts");
const names = (type: string) => order[type]!.split(" ").map((name) => `chart-${type}-${name}`);
const ready = readdirSync(folder).map((file) => file.replace(".tsx", ""));
const tooltip = (page: Page, name: string) => page.locator(`#${name} .recharts-tooltip-wrapper`);

test("the gallery has the 70 charts of shadcn/ui, and none beside them", () => {
  expect(Object.keys(order).flatMap(names).sort()).toEqual(ready.sort());
});

for (const type of Object.keys(order)) {
  test(`/charts/${type}/ has its charts in the order of shadcn/ui, each with its name and its code`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/charts/${type}/`);
    await expect(page.getByRole("navigation", { name: "Charts" }).locator("[aria-current=page]")).toHaveAttribute("href", `/charts/${type}/#charts`);
    const shown = page.locator("figure[id^=chart-]");
    expect(await shown.evaluateAll((figures) => figures.map(({ id }) => id))).toEqual(names(type));
    await expect(shown.locator("[data-slot=chart]")).toHaveCount(names(type).length);
    const ids = await page.locator("[id]").evaluateAll((all) => all.map(({ id }) => id));
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
    const lost = await page.evaluate(() => [...document.querySelectorAll("figure [fill^='url(#'], figure [stroke^='url(#']")].map((shape) => (shape.getAttribute("fill")?.match(/#([^)]+)/) ?? shape.getAttribute("stroke")!.match(/#([^)]+)/))![1]!).filter((id) => !document.getElementById(id)));
    expect(lost).toEqual([]);
    const width = (name: string) => page.locator(`#${name}`).evaluate((figure) => figure.getBoundingClientRect().width);
    const places = await page.locator("figure[id^=chart-]").first().evaluate((figure) => getComputedStyle(figure.parentElement!).gridTemplateColumns.split(" ").length);
    expect(places).toBe(3);
    if (["area", "bar", "line"].includes(type)) expect(await width(names(type)[0]!)).toBeGreaterThan(3 * (await width(names(type)[1]!)));
  });

  for (const width of [360, 768, 1440]) {
    test(`/charts/${type}/ at ${width} has no error and fits the window`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", ({ message }) => errors.push(message));
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/charts/${type}/`);
      expect(errors).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
}

test("a chart of the gallery is copied as a site needs it, from its bar and from the view of its code", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/charts/bar/");
  const figure = page.locator("#chart-bar-default");
  const copied = () => page.evaluate(() => navigator.clipboard.readText());
  await figure.getByRole("button", { name: "Copy the code" }).first().click();
  await expect.poll(copied).toContain('from "@/components/ui/charts"');
  const code = (await copied()).replaceAll("\r\n", "\n");
  const source = readFileSync(`${folder}/chart-bar-default.tsx`, "utf8");
  expect(code.trim().split("\n").length).toBe(source.trim().split("\n").length);
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await figure.getByRole("button", { name: "View Code" }).click();
  const sheet = page.getByRole("dialog", { name: "Code" });
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText("chart-bar-default");
  await sheet.getByRole("button", { name: "Copy the code" }).click();
  await expect.poll(async () => (await copied()).replaceAll("\r\n", "\n")).toBe(code);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});

test("the theme of the gallery colours the charts", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/charts/bar/");
  const colour = () => page.locator("#chart-bar-default rect.recharts-rectangle").first().evaluate((bar) => getComputedStyle(bar).fill);
  const before = await colour();
  await page.getByRole("combobox", { name: "Theme" }).click();
  await choose(page.getByRole("option", { name: "Rose" }));
  await expect.poll(colour).not.toBe(before);
});

test("a chart of the gallery tells its values to the pointer and to the arrow keys", async ({ page }) => {
  await page.goto("/charts/bar/");
  const chart = page.locator("#chart-bar-multiple [data-slot=chart]");
  await chart.scrollIntoViewIfNeeded();
  const told = tooltip(page, "chart-bar-multiple");
  await expect(told).toBeHidden();
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.1, box.y + box.height / 2);
  await expect(told).toBeVisible();
  await expect(told).toContainText("186");
  await page.mouse.move(2, 2);
  await expect(told).toBeHidden();
  await chart.locator("[tabindex='0']").focus();
  await page.keyboard.press("ArrowRight");
  await expect(told).toContainText("305");
  await page.keyboard.press("Escape");
  await expect(told).toBeHidden();
});

test("the menu, the menu of a phone and the search lead to the charts", async ({ page }) => {
  await page.goto("/");
  await page.locator("header").getByRole("link", { name: "Charts", exact: true }).click();
  await expect(page).toHaveURL(/\/charts\/area\/$/);
  await page.waitForLoadState("load");
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("dialog").getByRole("combobox").fill("charts");
  await expect(page.getByRole("option", { name: "Charts", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByRole("link", { name: "Charts", exact: true }).locator("visible=true").first()).toBeVisible();
});

for (const path of ["/examples/dashboard/", "/view/vega/dashboard-01/"]) {
  test(`${path}: a range changes the chart, and the panel of a row has one`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(path);
    const card = page.locator("[data-slot=card]", { hasText: "Total Visitors" });
    const ticks = card.locator(".recharts-cartesian-axis-tick");
    await card.getByRole("button", { name: "Last 30 days" }).click();
    await expect(ticks).toHaveCount(31);
    await card.getByRole("button", { name: "Last 7 days" }).click();
    await expect(ticks).toHaveCount(8);
    await expect(ticks.first()).toHaveText("Jun 23");
    await page.getByRole("button", { name: "Cover page" }).first().click();
    const panel = page.getByRole("dialog", { name: "Cover page" });
    await expect(panel.locator("[data-slot=chart]")).toBeVisible();
    await expect(panel.locator(".recharts-area")).not.toHaveCount(0);
  });
}

test("the bars of the preview are round, and square in a style that has no round corners", async ({ page }) => {
  await page.goto("/preview/preview-02/");
  const bar = page.locator("[data-slot=card]", { hasText: "Contribution History" }).locator("rect.recharts-rectangle").first();
  const clip = () => bar.evaluate((rect) => getComputedStyle(rect).clipPath);
  expect(await clip()).toContain("round");
  await page.evaluate(() => (document.documentElement.className = document.documentElement.className.replace(/style-\w+/, "style-lyra")));
  expect(await clip()).toBe("none");
});

test("the ticker of the preview changes its chart", async ({ page }) => {
  await page.goto("/preview/preview-02/");
  const card = page.locator("[data-slot=card]", { hasText: "Stock Performance" });
  const line = () => card.locator(".recharts-area-curve").getAttribute("d");
  const before = await line();
  await card.getByRole("combobox").click();
  await choose(page.getByRole("option", { name: "AAPL" }));
  await expect.poll(line).not.toBe(before);
});

test("the example of the docs chooses a series, and in Arabic the chart starts at the right", async ({ page }) => {
  await page.goto("/docs/components/chart/");
  const demo = page.locator("[data-preview=chart-demo]");
  const bar = demo.locator("rect.recharts-rectangle").first();
  const look = () => bar.evaluate((rect) => `${getComputedStyle(rect).fill} ${rect.getAttribute("height")}`);
  const before = await look();
  await demo.getByRole("button", { name: "Mobile" }).click();
  await expect(demo.getByRole("button", { name: "Mobile" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(look).not.toBe(before);
  const place = (language: string, text: string) => page.locator(`[data-lang=${language}] [data-preview=chart-rtl] .recharts-cartesian-axis-tick`, { hasText: text }).boundingBox();
  expect((await place("ar", "ينا"))!.x).toBeGreaterThan((await place("ar", "يون"))!.x);
  await page.getByRole("combobox", { name: "Language" }).selectOption("en");
  expect((await place("en", "Jan"))!.x).toBeLessThan((await place("en", "Jun"))!.x);
});
