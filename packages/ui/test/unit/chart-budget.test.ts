import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { after, describe, test } from "node:test";
import { promisify } from "node:util";
import { gzipSync } from "node:zlib";

const root = resolve(import.meta.dirname, "../../../..");
const place = join(root, ".tmp/chart-budget");
const run = promisify(execFile);
const size = (text: string): number => gzipSync(text).length;
const limits = { fixed: 5_000, changing: 10_000 };

const kinds: Record<string, { fixed: string; parts: string; chart: string }> = {
  bar: { fixed: "chart-bar-default", parts: "Bar, BarChart, CartesianGrid, XAxis", chart: '<BarChart data={rows}><CartesianGrid vertical={false} /><XAxis dataKey="name" />TIP<Bar dataKey="value" fill="var(--color-value)" radius={8} /></BarChart>' },
  area: { fixed: "chart-area-default", parts: "Area, AreaChart, CartesianGrid, XAxis", chart: '<AreaChart data={rows}><CartesianGrid vertical={false} /><XAxis dataKey="name" />TIP<Area dataKey="value" type="natural" fill="var(--color-value)" stroke="var(--color-value)" /></AreaChart>' },
  line: { fixed: "chart-line-default", parts: "CartesianGrid, Line, LineChart, XAxis", chart: '<LineChart data={rows}><CartesianGrid vertical={false} /><XAxis dataKey="name" />TIP<Line dataKey="value" type="natural" stroke="var(--color-value)" dot={false} /></LineChart>' },
  pie: { fixed: "chart-pie-simple", parts: "Pie, PieChart", chart: '<PieChart data={rows}>TIP<Pie dataKey="value" nameKey="name" /></PieChart>' },
  radar: { fixed: "chart-radar-default", parts: "PolarAngleAxis, PolarGrid, Radar, RadarChart", chart: '<RadarChart data={rows}>TIP<PolarAngleAxis dataKey="name" /><PolarGrid /><Radar dataKey="value" fill="var(--color-value)" /></RadarChart>' },
  radial: { fixed: "chart-radial-simple", parts: "RadialBar, RadialBarChart", chart: '<RadialBarChart data={rows} innerRadius={30} outerRadius={110}>TIP<RadialBar dataKey="value" background /></RadialBarChart>' },
};

const interactive = { "chart-bar-interactive": false, "chart-line-interactive": false, "chart-area-interactive": true, "chart-pie-interactive": true };
const select = `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
export default function Page() {
  let range = $state("90d");
  return <main><Select value={range} onValueChange={(value) => (range = value ?? "90d")}><SelectTrigger aria-label="Range"><SelectValue placeholder="Last 3 months" /></SelectTrigger><SelectContent><SelectItem value="90d">Last 3 months</SelectItem><SelectItem value="30d">Last 30 days</SelectItem></SelectContent></Select><p>{range}</p></main>;
}
`;

const layout = `import { Head, type LayoutProps } from "statosphere";
export default ({ children }: LayoutProps) => <html lang="en"><head><meta charset="utf-8" /><Head><title>Chart</title></Head></head><body>{children}</body></html>;
`;
const fixed = (name: string): string => `import Chart from "${join(root, "apps/www/src/charts", name).replaceAll("\\", "/")}";
export default () => <main><Chart /></main>;
`;
const changing = ({ parts, chart }: { parts: string; chart: string }): string => `import { Card, CardContent } from "@statosphere/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@statosphere/ui/chart";
import { ${parts} } from "@statosphere/ui/charts";
const early = [{ name: "January", value: 186 }, { name: "February", value: 305 }, { name: "March", value: 237 }, { name: "April", value: 73 }];
const late = [{ name: "May", value: 209 }, { name: "June", value: 214 }, { name: "July", value: 120 }, { name: "August", value: 290 }];
export default function Page() {
  let rows = $state(early);
  return <main><button type="button" onClick={() => (rows = rows === early ? late : early)}>Change</button><Card><CardContent><ChartContainer config={{ value: { label: "Visitors", color: "var(--chart-1)" } }}>${chart.replace("TIP", "<ChartTooltip content={<ChartTooltipContent />} />")}</ChartContainer></CardContent></Card></main>;
}
`;

interface Script {
  once: number;
  later: number;
}

const build = async (name: string, pages: Record<string, string>): Promise<Record<string, Script>> => {
  const site = join(place, name);
  mkdirSync(join(site, "src/pages"), { recursive: true });
  writeFileSync(join(site, "tsconfig.json"), '{ "extends": "../../../tsconfig.json", "include": ["src", "stato.config.ts"] }\n');
  writeFileSync(join(site, "stato.config.ts"), 'import { defineConfig } from "statosphere";\nexport default defineConfig({ site: "https://example.com" });\n');
  writeFileSync(join(site, "src/pages/_layout.tsx"), layout);
  for (const [path, page] of Object.entries(pages)) writeFileSync(join(site, `src/pages/${path}.tsx`), page);
  await run(process.execPath, [join(root, "node_modules/statosphere/dist/cli/main.js"), "build", "--config", join(site, "stato.config.ts")], { cwd: root });
  const folder = join(site, "dist/_stato");
  const text = (file: string): string => readFileSync(join(folder, file), "utf8");
  const reached = (from: Iterable<string>, named: RegExp): Set<string> => {
    const found = new Set(from);
    for (const file of found) for (const [, next] of text(file).matchAll(named)) if (existsSync(join(folder, next!))) found.add(next!);
    return found;
  };
  const measure = (path: string): Script => {
    const html = readFileSync(join(site, "dist", path === "index" ? "" : path, "index.html"), "utf8");
    const inline = [...html.matchAll(/<script(?![^>]*(?:\bsrc=|ld\+json))[^>]*>([\s\S]+?)<\/script>/g)].map(([, code]) => code!).join("");
    const linked = [...html.matchAll(/<(?:script|link)[^>]*(?:src|href)="?\/_stato\/([\w.-]+\.js)/g), ...inline.matchAll(/(?:from|import)\s*["']\/_stato\/([\w.-]+\.js)["']/g)];
    const once = reached(linked.map(([, file]) => file!), /(?:from|import)\s*["']\.\/([\w.-]+\.js)["']/g);
    const all = reached([...once, ...[...html.matchAll(/_stato\/([\w.-]+\.js)/g)].map(([, file]) => file!)], /([\w.-]+\.js)["'`]/g);
    const sum = (files: Iterable<string>): number => [...files].reduce((bytes, file) => bytes + size(text(file)), 0);
    return { once: sum(once) + (inline ? size(inline) : 0), later: sum([...all].filter((file) => !once.has(file))) };
  };
  return Object.fromEntries(Object.keys(pages).map((path) => [path, measure(path)]));
};

const ways = ["fixed", "changing"] as const;
const pageOf = (kind: string, way: (typeof ways)[number]): string => (way === "fixed" ? fixed(kinds[kind]!.fixed) : changing(kinds[kind]!));
const check = (t: { diagnostic: (text: string) => void }, name: string, { once, later }: Script, limit: number): void => {
  t.diagnostic(`${name}: ${once} at once, ${later} later, ${once + later} in all`);
  assert.ok(once + later > 0, "a chart with a tooltip has a script");
  assert.ok(once + later <= limit, `${once} bytes at once and ${later} later are ${once + later}, over ${limit}`);
};

describe("the script of a page that holds one chart and nothing else", { concurrency: 4 }, () => {
  after(() => rmSync(place, { recursive: true, force: true }));

  for (const kind of Object.keys(kinds))
    for (const way of ways)
      test(`${kind}, ${way}, alone in its site: at most ${limits[way]} bytes, at once and later together`, async (t) => {
        const { index } = await build(`${kind}-${way}`, { index: pageOf(kind, way) });
        check(t, `${kind} ${way} alone`, index!, limits[way]);
      });

  test("the same pages in one site keep the same limits, and so do the interactive charts of shadcn", async (t) => {
    const all = Object.keys(kinds).flatMap((kind) => ways.map((way) => ({ kind, way, path: `${kind}-${way}` })));
    const shown = Object.fromEntries(Object.keys(interactive).map((name) => [name, fixed(name)]));
    const sizes = await build("together", { ...Object.fromEntries(all.map(({ kind, way, path }) => [path, pageOf(kind, way)])), ...shown, select });
    for (const { kind, way, path } of all) await t.test(`${kind}, ${way}`, (t) => check(t, `${kind} ${way} together`, sizes[path]!, limits[way]));
    const { once, later } = sizes.select!;
    t.diagnostic(`a Select alone: ${once} at once, ${later} later, ${once + later} in all`);
    for (const [name, beside] of Object.entries(interactive))
      await t.test(`${name}${beside ? ", above a page with its Select alone" : ""}`, (t) => check(t, name, sizes[name]!, limits.changing + (beside ? once + later : 0)));
  });
});
