import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, type Page, test } from "@playwright/test";
import type { Measured, Report, Result } from "../../../bench/src/speed/shape";

const bench = (name: string) => resolve(import.meta.dirname, "../../../bench", name);
const sizes = JSON.parse(readFileSync(bench("results.json"), "utf8"));
const speed: Report | undefined = existsSync(bench("speed.json")) ? JSON.parse(readFileSync(bench("speed.json"), "utf8")) : undefined;

const round = (value: number) => value.toFixed(Math.abs(value) < 10 ? 2 : 1);
const weight = (bytes: number) => {
  if (bytes === 0) return "none";
  return Math.abs(bytes) < 10 ? `${bytes} B` : `${round(bytes / 1000)} kB`;
};
const share = (part: number) => (part === sizes.rows.length ? `all ${part}` : `${part} of ${sizes.rows.length}`);
const median = (values: number[]) => {
  const sorted = values.toSorted((a, b) => a - b);
  return (sorted[Math.floor((sorted.length - 1) / 2)]! + sorted[Math.ceil((sorted.length - 1) / 2)]!) / 2;
};
const time = (ms: number) => `${ms.toFixed(1)} ms`;
const both = (ours: string, theirs: string) => `StatoSphere UI: ${ours}shadcn/ui: ${theirs}`;
const main = (name: string) => {
  const found = speed?.components[name];
  return found && "interactions" in found ? found.interactions[0] : undefined;
};

const timings = (found: Measured) => found.interactions.flatMap(({ results }) => [results.slowed.first, results.slowed.later, results.full.first, results.full.later]);
const slower = (name: string) => {
  const found = speed?.components[name];
  return found && "interactions" in found ? timings(found).filter(({ verdict }) => verdict === "slower").length : 0;
};

const section = (page: Page) => page.locator("#benchmark");
const rows = (page: Page) => section(page).locator("tbody tr:not([hidden])");
const names = (page: Page) => rows(page).evaluateAll((all) => all.map((row) => (row as HTMLElement).dataset.name));

test.describe("without script", () => {
  test.use({ javaScriptEnabled: false });

  test("the table of the home page has the numbers of the files", async ({ page }) => {
    await page.goto("/");
    const cells = await rows(page).evaluateAll((all) => all.map((row) => [...(row as HTMLTableRowElement).cells].slice(1).map((cell) => cell.textContent)));
    expect(await names(page)).toEqual(sizes.rows.map(({ name }: { name: string }) => name));
    sizes.rows.forEach(({ name, ours, theirs }: any, index: number) => {
      const [script, style, first] = cells[index]!;
      expect(script, name).toBe(both(weight(ours.script.gzip), weight(theirs.script.gzip)));
      expect(style, name).toBe(both(weight(ours.style.gzip), weight(theirs.style.gzip)));
      if (!speed) return expect(first, name).toBeUndefined();
      const measured = main(name);
      const result = measured?.results.slowed.first;
      if (!measured || !result) return expect(first, name).toBe("Not timed");
      expect(first, name).toContain(both(time(result.ours.median), time(result.theirs.median)));
      expect(first, name).toContain(`${measured.action}: ${result.verdict}`);
      if (slower(name)) expect(first, name).toContain(`Slower in ${slower(name)} of ${timings(speed.components[name] as Measured).length} timings`);
      else expect(first, name).not.toContain("Slower in");
    });
    await expect(section(page).getByRole("searchbox")).toBeHidden();
    await expect(section(page).getByRole("button")).toHaveCount(0);
  });

  test("the totals and the conditions of the home page are those of the files", async ({ page }) => {
    await page.goto("/");
    const total = (name: string | RegExp) => section(page).locator("dl").first().locator("> div").filter({ hasText: name });
    const { ours, theirs } = sizes.all;
    const count = (fits: (row: any) => boolean) => sizes.rows.filter(fits).length;
    await expect(total("Script of all")).toContainText(`${weight(ours.script.gzip)}shadcn/ui: ${weight(theirs.script.gzip)}`);
    await expect(total("Script of all")).toContainText(`${weight(sizes.react.gzip)} more. ${count((row) => row.ours.script.gzip === 0)} of ours have no script at all, ${count((row) => row.theirs.script.gzip === 0)} of theirs`);
    const largerStyles = ours.style.gzip > theirs.style.gzip;
    await expect(total("Styles of all")).toContainText(`${weight(ours.style.gzip)}shadcn/ui: ${weight(theirs.style.gzip)}`);
    await expect(total("Styles of all")).toContainText(`Ours are ${largerStyles ? "" : "not "}larger, and so are those of ${count((row) => row.ours.style.gzip > row.theirs.style.gzip === largerStyles)} single`);
    await expect(total("Styles of all")).toContainText(`With the script: ${weight(ours.script.gzip + ours.style.gzip)}, shadcn/ui ${weight(theirs.script.gzip + theirs.style.gzip)}.`);
    await expect(total("Whole page")).toContainText(`${weight(median(sizes.rows.map((row: any) => row.ours.page.gzip)))}shadcn/ui: ${weight(median(sizes.rows.map((row: any) => row.theirs.page.gzip)))}`);
    await expect(total("Whole page")).toContainText(`Ours is smaller in ${share(count((row) => row.ours.page.gzip < row.theirs.page.gzip))}.`);
    const { base, react, versions, shadcn, date } = sizes;
    for (const said of [
      `React stands apart: ${weight(react.gzip)} on each page`,
      `the base styles, which every page has: ${weight(base.ours.gzip)}, shadcn/ui ${weight(base.theirs.gzip)}.`,
      `The HTML of all examples: ${weight(ours.html.gzip)}, shadcn/ui ${weight(theirs.html.gzip)}. Ours is larger in ${share(count((row) => row.ours.html.gzip > row.theirs.html.gzip))}.`,
      `base included, is ${weight(sizes.package.dialog.gzip)} with the dialog alone and ${weight(sizes.package.all.gzip)} with all examples.`,
      `the styles of the whole package: ${weight(sizes.package.full.gzip)}.`,
      Object.entries(versions).map((pair) => pair.join(" ")).join(", "),
      `CLI ${shadcn.cli}, registry of ${shadcn.registry}`,
      date,
    ])
      await expect(section(page)).toContainText(said);
    await expect(total("First use")).toHaveCount(speed ? 1 : 0);
    if (!speed) return;
    const verdicts = sizes.rows.map(({ name }: { name: string }) => main(name)?.results.slowed.first.verdict);
    const of = (wanted: string) => verdicts.filter((verdict: string) => verdict === wanted).length;
    await expect(total("First use")).toContainText(`${of("faster")} fastershadcn/ui: ${of("slower")} faster${of("tie")} tie`);
    const every = Object.values(speed.components).flatMap((found) => ("interactions" in found ? timings(found) : []));
    const all = (wanted: string) => every.filter(({ verdict }) => verdict === wanted).length;
    await expect(total("First use")).toContainText(`All ${every.length} timings, of first and later uses, slowed and at full speed: ${all("faster")} faster, ${all("tie")} tie, ${all("slower")} slower.`);
    const chance = every.length * (1 - speed.conditions.confidence);
    await expect(section(page)).toContainText(`With ${every.length} comparisons at ${speed.conditions.confidence * 100}%, ${Math.floor(chance)} or ${Math.ceil(chance)} of them can be wrong by chance.`);
    const { machine, browser, samples, load } = speed.conditions;
    for (const said of [machine.processor, machine.memory, machine.system, `${browser.name} ${browser.version}`, `${samples} on each side`, `Used at most ${load.highest} processor cores`, `${load.repeated} parts measured again`, browser.graphics, speed.date.slice(0, 10)]) await expect(section(page)).toContainText(said);
  });

  test("the page of each component has its own numbers", async ({ page }) => {
    test.slow();
    for (const { name, ours, theirs } of sizes.rows) {
      await page.goto(`/docs/components/${name}/`);
      const strip = page.locator("[data-slot=compared]");
      await expect(strip, name).toContainText(`Script${weight(ours.script.gzip)}, shadcn/ui ${weight(theirs.script.gzip)}`);
      await expect(strip, name).toContainText(`Styles${weight(ours.style.gzip)}, shadcn/ui ${weight(theirs.style.gzip)}`);
      const parts = await strip.locator("table").first().locator("tbody tr").evaluateAll((all) => all.map((row) => [...row.querySelectorAll("td")].map((cell) => cell.textContent)));
      const sides = (one: any, other: any) => [weight(one.gzip), weight(other.gzip)];
      expect(parts, name).toEqual([sides(ours.script, theirs.script), sides(ours.style, theirs.style), sides(ours.html, theirs.html), ["none", weight(sizes.react.gzip)], sides(sizes.base.ours, sizes.base.theirs), sides(ours.page, theirs.page)]);
      const found = speed?.components[name];
      if (!found) continue;
      if ("none" in found) {
        await expect(strip, name).toContainText(found.none);
        continue;
      }
      if (slower(name)) await expect(strip.locator("summary"), name).toHaveText(`All numbers, slower in ${slower(name)} of ${timings(found).length} timings`);
      else await expect(strip.locator("summary"), name).toHaveText("All numbers");
      const headline = found.interactions[0]!.results.slowed.first;
      await expect(strip, name).toContainText(`${time(headline.ours.median)}, shadcn/ui ${time(headline.theirs.median)} (${headline.verdict})`);
      const written = await strip.locator("tbody tr").evaluateAll((all) => all.slice(6).map((row) => [...row.querySelectorAll("td")].map((cell) => cell.textContent)));
      const line = ({ ours: own, theirs: other, difference, verdict }: Result) => [time(own.median), time(other.median), verdict === "tie" ? "a tie" : verdict, `${time(difference.low)} to ${time(difference.high)}`];
      expect(written, name).toEqual(timings(found).map(line));
    }
  });

  test("a page without a counterpart has no comparison", async ({ page }) => {
    for (const path of ["components/data-table", "components/date-picker", "components/typography", "installation"]) {
      await page.goto(`/docs/${path}/`);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.locator("[data-slot=compared]")).toHaveCount(0);
    }
  });
});

test("the table is filtered by name and by kind", async ({ page }) => {
  await page.goto("/");
  const status = section(page).getByRole("status");
  await expect(status).toHaveText(`${sizes.rows.length} components`);
  await section(page).getByRole("searchbox").scrollIntoViewIfNeeded();
  await section(page).getByRole("searchbox").fill("accord");
  await expect(status).toHaveText("1 component");
  expect(await names(page)).toEqual(["accordion"]);
  await section(page).getByRole("searchbox").fill("");
  await section(page).getByRole("combobox").selectOption("still");
  const still = sizes.rows.filter((row: any) => row.ours.script.gzip === 0).map((row: any) => row.name);
  expect(await names(page)).toEqual(still);
  await expect(status).toHaveText(`${still.length} components`);
  if (!speed) return;
  const all: string[] = sizes.rows.map((row: any) => row.name);
  await section(page).getByRole("combobox").selectOption("slower");
  expect(await names(page)).toEqual(all.filter((name) => slower(name)));
  await section(page).getByRole("combobox").selectOption("faster");
  expect(await names(page)).toEqual(all.filter((name) => main(name)?.results.slowed.first.verdict === "faster"));
});

test("the table is sorted with the keyboard", async ({ page }) => {
  await page.goto("/");
  const head = section(page).getByRole("columnheader", { name: "Script" });
  const weights = () => rows(page).evaluateAll((all) => all.map((row) => Number((row as HTMLElement).dataset.script)));
  const rising = sizes.rows.map((row: any) => row.ours.script.gzip).sort((a: number, b: number) => a - b);
  await section(page).getByRole("searchbox").scrollIntoViewIfNeeded();
  await expect(section(page).locator("[data-enhanced]").first()).toBeAttached();
  await head.getByRole("button").focus();
  await page.keyboard.press("Enter");
  await expect(head).toHaveAttribute("aria-sort", "ascending");
  expect(await weights()).toEqual(rising);
  await page.keyboard.press("Enter");
  await expect(head).toHaveAttribute("aria-sort", "descending");
  expect(await weights()).toEqual(rising.toReversed());
  await expect(section(page).locator("[aria-sort]")).toHaveCount(1);
});

test("the comparison does not widen the page on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/", "/docs/components/accordion/"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});
