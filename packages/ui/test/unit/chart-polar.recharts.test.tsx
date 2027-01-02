import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render } from "statosphere/test";
import { ChartContainer, ChartLegend, ChartLegendContent } from "@statosphere/ui/chart";
import { Cell, Label, LabelList, Pie, PieChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, RadialBar, RadialBarChart, Sector } from "@statosphere/ui/charts";
import { along } from "../../src/lib/chart/polar";
import * as real from "./chart-polar.recharts";

const phones = [
  { name: "iPhone 3GS", value: 420, half: 210 },
  { name: "iPhone 4", value: 460, half: 230 },
  { name: "iPhone 4s", value: 999, half: 500 },
  { name: "iPhone 5", value: 500, half: 250 },
  { name: "iPhone 5s", value: 864, half: 432 },
  { name: "iPhone 6", value: 650, half: 325 },
  { name: "iPhone 6s", value: 765, half: 383 },
  { name: "iPhone 5se", value: 365, half: 183 },
];

const pages = [
  { name: "Page A", uv: 400, pv: 2400, amt: 2400 },
  { name: "Page B", uv: 300, pv: 4567, amt: 2400 },
  { name: "Page C", uv: 300, pv: 1398, amt: 2400 },
  { name: "Page D", uv: 200, pv: 9800, amt: 2400 },
  { name: "Page E", uv: 278, pv: 3908, amt: 2400 },
  { name: "Page F", uv: 189, pv: 4800, amt: 2400 },
];

const ages = [
  { name: "18-24", uv: 31.47, pv: 2400, fill: "#8884d8" },
  { name: "25-29", uv: 26.69, pv: 4567, fill: "#83a6ed" },
  { name: "30-34", uv: 15.69, pv: 1398, fill: "#8dd1e1" },
  { name: "35-39", uv: 8.22, pv: 9800, fill: "#82ca9d" },
  { name: "40-49", uv: 8.63, pv: 3908, fill: "#a4de6c" },
  { name: "50+", uv: 2.63, pv: 4800, fill: "#d0ed57" },
  { name: "unknown", uv: 6.67, pv: 4800, fill: "#ffc658" },
];

const elves = [
  { name: "Elves", rings: 3, fill: "green" },
  { name: "Dwarves", rings: 7, fill: "blue" },
  { name: "Humans", rings: 9, fill: "red" },
  { name: "Sauron", rings: 1, fill: "black" },
];

const groups = [
  { name: "Group A", value: 400 },
  { name: "Group B", value: 300 },
  { name: "Group C", value: 200 },
  { name: "Group D", value: 200 },
  { name: "Group E", value: 278 },
  { name: "Group F", value: 189 },
];

const letters = ["A", "B", "C", "D", "E"].map((name) => ({ name, cy: 250, value: 40 }));

type Spot = [number, number];
type Named = [string, number, number];

const near = (seen: readonly number[], wanted: readonly number[], what: string) => {
  assert.equal(seen.length, wanted.length, what);
  seen.forEach((one, i) => assert.ok(Math.abs(one - wanted[i]!) <= 0.03, `${what}: ${seen.join(",")} is not ${wanted.join(",")}`));
};

const at = (value: string | undefined, half: number): number => {
  const [, share = "0", px = "0"] = /^(?:calc\(var\(--r\)\*([-\d.e]+)(?: \+ ([-\d.]+)px)?\))$/.exec(value ?? "") ?? [undefined, "0", String(Number.parseFloat(value ?? "0"))];
  return Number(share) * half + Number(px);
};

const varsOf = (tag: string): Record<string, string> => Object.fromEntries([...tag.matchAll(/--([a-z]+):([^;"]+)/g)].map(([, name = "", value = ""]) => [name, value]));
const plainText = (html: string): string => html.replace(/<!--.*?-->|<[^>]*>/g, "");

const board = async (chart: JSX.Element, size = 500) => {
  const { html } = await render(chart);
  const half = size / 2 - 5;
  const middle = size / 2;
  const tags = (look: string): string[] => [...html.matchAll(/<(?:circle|line|path|text|g|svg)\b[^>]*>/g)].map(([tag]) => tag).filter((tag) => new RegExp(`class="(?:[^"]*\\s)?${look}(?:\\s[^"]*)?"`).test(tag));
  const labels = (look: string): Named[] =>
    [...html.matchAll(/<g class="polar-spot" style="([^"]*)">((?:(?!<\/g>).)*)<\/g>/gs)].flatMap(([, style = "", inside = ""]): Named[] => {
      if (!new RegExp(`[" ]${look}[" ]`).test(inside)) return [];
      const { d, dx, dy } = varsOf(style);
      return [[plainText(inside), middle + at(d, half) * Number(dx), middle + at(d, half) * Number(dy)]];
    });
  const spokes = (look: string): Spot[] =>
    [...html.matchAll(new RegExp(`<svg class="[^"]*${look}[^"]*"[^>]*>(?:<!--.*?-->)*<line class="polar-spoke"[^>]*style="([^"]*)"`, "g"))].map(([, style = ""]): Spot => {
      const { turn, o } = varsOf(style);
      const { x, y } = along(at(o, half), Number(turn));
      return [middle + x, middle + y];
    });
  const sectors = (look: string) =>
    tags(look).map((tag) => {
      const { a, b, i, o, paint } = varsOf(tag);
      return { start: Number(a), end: Number(b), inner: at(i, half), outer: at(o, half), paint };
    });
  const polygons = (look: string): number[][] =>
    tags(look).map((tag) => [...(/\sd="([^"]*)"/.exec(tag)?.[1] ?? "").matchAll(/-?[\d.]+/g)].map(([value]) => middle + (Number(value) * half) / 1000));
  return { html, tags, labels, spokes, sectors, polygons };
};

const sameLabels = (seen: readonly Named[], wanted: readonly Named[]) => {
  assert.deepEqual(seen.map(([text]) => text), wanted.map(([text]) => text));
  seen.forEach(([text, x, y], i) => near([x, y], wanted[i]!.slice(1) as Spot, text));
};

const sameSpots = (seen: readonly Spot[], wanted: readonly Spot[]) => {
  assert.equal(seen.length, wanted.length);
  seen.forEach((one, i) => near(one, wanted[i]!, `line ${i}`));
};

const numbersOf = (path: string): number[] => [...path.matchAll(/-?[\d.]+(?:e-\d+)?/g)].map(Number);

const samePolygon = (seen: readonly number[], path: string) => {
  const wanted = numbersOf(path);
  near(seen, seen.length === wanted.length - 2 ? wanted.slice(0, -2) : wanted, path);
};

const sameSectors = (seen: readonly { start: number; end: number; inner: number; outer: number }[], wanted: readonly string[], cx: number, cy: number) => {
  assert.equal(seen.length, wanted.length);
  seen.forEach(({ start, end, inner, outer }, i) => {
    const path = numbersOf(wanted[i]!);
    const [x0, y0, radius, , , , , x1, y1] = path as [number, number, number, number, number, number, number, number, number];
    const from = along(outer, start);
    const till = along(outer, end);
    near([cx + from.x, cy + from.y, outer, cx + till.x, cy + till.y, inner], [x0, y0, radius, x1, y1, path.length > 11 ? path[11]! : 0], wanted[i]!);
    const turn = (end - start + 360) % 360;
    assert.equal(turn === 0 || turn > 180, path[5] === 1, `the long way of ${wanted[i]}`);
  });
};

const ANGLE = "recharts-polar-angle-axis-tick-value";
const RADIUS = "recharts-polar-radius-axis-tick-value";
const BAR = "recharts-radial-bar-sector";
const BEHIND = "recharts-radial-bar-background-sector";
const POLYGON = "recharts-polygon";

describe("PolarAngleAxis", () => {
  test("in RadarChart, when axis has a dataKey, should render angle labels", async () => {
    const { labels } = await board(<RadarChart data={phones}><Radar dataKey="value" /><PolarAngleAxis dataKey="value" /></RadarChart>);
    sameLabels(labels(ANGLE), real.angleByValue);
  });

  test("in RadarChart, with default axis, should render labels", async () => {
    const { labels } = await board(<RadarChart data={phones}><Radar dataKey="value" /><PolarAngleAxis /></RadarChart>);
    sameLabels(labels(ANGLE), real.angleByIndex);
  });

  test("in RadarChart, with implicit axis, should not render ticks or labels", async () => {
    const { html } = await board(<RadarChart data={phones}><Radar dataKey="value" /></RadarChart>);
    assert.doesNotMatch(html, /polar-angle-axis/);
  });

  test("in RadarChart, passes custom data to the tick function", async () => {
    const calls: unknown[] = [];
    const { labels } = await board(
      <RadarChart data={phones}>
        <PolarAngleAxis
          tick={(props) => {
            calls.push(props);
            return <text class="customized-tick" x={props.x} y={props.y}>test</text>;
          }}
        />
      </RadarChart>,
    );
    assert.deepEqual(calls, ["middle", "start", "start", "start", "middle", "end", "end", "end"].map((textAnchor, index) => ({ x: 0, y: 0, index, value: String(index), textAnchor })));
    sameLabels(labels("customized-tick"), real.angleByIndex.map(([, x, y]) => ["test", x, y]));
  });

  test("in RadarChart, does not render any line when axisLine=false", async () => {
    const { html } = await board(<RadarChart data={phones}><Radar dataKey="value" /><PolarAngleAxis dataKey="value" axisLine={false} /></RadarChart>);
    assert.doesNotMatch(html, /polar-angle-axis-line|<line/);
  });

  test("in RadialBarChart, with default axis, should render labels", async () => {
    const { labels } = await board(<RadialBarChart data={pages}><RadialBar dataKey="uv" /><PolarAngleAxis /><PolarRadiusAxis /></RadialBarChart>);
    sameLabels(labels(ANGLE), real.angleRadial);
  });

  test("in RadialBarChart, with implicit axis, should not render ticks or labels", async () => {
    const { html } = await board(<RadialBarChart data={pages}><RadialBar dataKey="uv" /></RadialBarChart>);
    assert.doesNotMatch(html, /polar-angle-axis/);
  });

  test("in RadialBarChart, with custom angles, should render ticks in the angled part only", async () => {
    const { labels } = await board(<RadialBarChart data={elves} startAngle={20} endAngle={220}><RadialBar dataKey="rings" /><PolarAngleAxis type="number" /><PolarRadiusAxis /></RadialBarChart>);
    const seen = labels(ANGLE);
    assert.deepEqual(seen.map(([text]) => text), ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    sameSpots(seen.map(([, x, y]) => [x, y]), real.angleTurnedLines);
  });

  test("in RadialBarChart, RadialBarWithColors with default axis, should render labels", async () => {
    const { labels } = await board(<RadialBarChart data={ages}><RadialBar dataKey="uv" /><PolarAngleAxis /></RadialBarChart>);
    sameLabels(labels(ANGLE), real.angleLong);
  });

  test("the type of an axis that does not fit its chart is refused", async () => {
    await assert.rejects(async () => render(<RadarChart data={pages}><Radar dataKey="uv" /><PolarAngleAxis type="number" /></RadarChart>), /PolarAngleAxis: in a RadarChart/);
    await assert.rejects(async () => render(<RadialBarChart data={pages}><RadialBar dataKey="uv" /><PolarAngleAxis type="category" /></RadialBarChart>), /PolarAngleAxis: in a RadarChart/);
    await assert.rejects(async () => render(<RadialBarChart data={pages}><RadialBar dataKey="uv" /><PolarRadiusAxis type="number" /></RadialBarChart>), /PolarRadiusAxis: in a RadarChart/);
  });

  test("with custom tick formatter and numerical values", async () => {
    const calls: unknown[] = [];
    const { labels } = await board(
      <RadialBarChart data={pages}>
        <RadialBar dataKey="uv" />
        <PolarAngleAxis
          type="number"
          tickFormatter={(value, index) => {
            calls.push([value, index]);
            return `${value}°`;
          }}
        />
      </RadialBarChart>,
    );
    sameLabels(labels(ANGLE), real.angleDegrees);
    assert.deepEqual(calls, [0, 50, 100, 150, 200, 250, 300, 350].map((value, index) => [value, index]));
  });

  test("with custom tick formatter and category values", async () => {
    const calls: unknown[] = [];
    const { labels } = await board(
      <RadarChart data={phones}>
        <Radar dataKey="value" />
        <PolarAngleAxis
          dataKey="name"
          tickFormatter={(value, index) => {
            calls.push([value, index]);
            return `Formatted: ${value}`;
          }}
        />
      </RadarChart>,
    );
    sameLabels(labels(ANGLE), real.angleNames);
    assert.deepEqual(calls, phones.map(({ name }, index) => [name, index]));
  });
});

describe("PolarRadiusAxis", () => {
  test("in RadarChart, with default axis, should render ticks", async () => {
    const { labels, tags } = await board(<RadarChart data={phones}><PolarRadiusAxis /><Radar dataKey="value" /></RadarChart>);
    sameLabels(labels(RADIUS), real.radiusRadar);
    assert.ok(tags(RADIUS).every((tag) => tag.includes('transform="rotate(90)"')));
    assert.equal(tags("recharts-label").length, 0);
  });

  test("in RadarChart, with numerical dataKey, should render ticks", async () => {
    const { labels } = await board(<RadarChart data={phones}><PolarRadiusAxis orientation="middle" dataKey="value" /></RadarChart>);
    sameLabels(labels(RADIUS), real.radiusRadar);
  });

  test("in RadarChart, with implicit axis, should not render ticks or a label", async () => {
    const { html } = await board(<RadarChart data={phones}><Radar dataKey="value" /></RadarChart>);
    assert.doesNotMatch(html, /polar-radius-axis|recharts-label/);
  });

  test("in RadarChart, tickCount", async () => {
    const { labels } = await board(<RadarChart data={phones}><Radar dataKey="value" /><PolarRadiusAxis dataKey="value" tickCount={3} /></RadarChart>);
    sameLabels(labels(RADIUS), real.radiusThree);
  });

  test("in RadialBarChart, with implicit axis, should not render ticks or a label", async () => {
    const { html } = await board(<RadialBarChart data={pages}><RadialBar dataKey="ov" /></RadialBarChart>);
    assert.doesNotMatch(html, /polar-radius-axis|recharts-label/);
  });

  test("in RadialBarChart, with default axis, should render ticks", async () => {
    const { labels, tags } = await board(<RadialBarChart data={pages}><PolarRadiusAxis /><RadialBar dataKey="ov" /></RadialBarChart>);
    sameLabels(labels(RADIUS), real.radiusRows);
    assert.equal(tags("recharts-label").length, 0);
  });

  test("in RadialBarChart, axis alone without RadialBar sibling, should render ticks", async () => {
    const { labels, tags } = await board(<RadialBarChart data={pages}><PolarRadiusAxis dataKey="uv" /></RadialBarChart>);
    sameLabels(labels(RADIUS), real.radiusValues);
    assert.equal(tags("recharts-label").length, 0);
  });
});

describe("PolarGrid", () => {
  test("Don't render any lines or polygons without data", async () => {
    const { html } = await board(<RadarChart data={[]}><PolarGrid /></RadarChart>);
    assert.doesNotMatch(html, /<line|<circle|<path d="M/);
  });

  test("Renders polar radius axis with RadarChart", async () => {
    const { spokes, html, tags } = await board(<RadarChart data={phones}><Radar dataKey="value" /><PolarRadiusAxis dataKey="value" /><PolarGrid /></RadarChart>);
    sameSpots(spokes("recharts-polar-grid-angle"), real.gridLines);
    const paths = [...html.matchAll(/recharts-polar-grid-concentric-polygon[^>]*>(?:<!--.*?-->)*<path[^>]*d="([^"]*)"/g)].map(([, path = ""]) => numbersOf(path).map((value) => 250 + (value * 245) / 1000));
    assert.equal(paths.length, real.gridPolygons.length);
    paths.forEach((path, i) => samePolygon(path, real.gridPolygons[i]!));
    assert.equal(tags("polar-circle").length, 0);
  });

  test("as a child of RadialBarChart with implicit axes", async () => {
    const { spokes, tags } = await board(<RadialBarChart data={elves}><RadialBar dataKey="rings" /><PolarGrid gridType="circle" /></RadialBarChart>, 300);
    near(tags("polar-circle").map((tag) => at(varsOf(tag).o, 145)), [14.5, 43.5, 72.5, 101.5], "circles");
    sameSpots(spokes("recharts-polar-grid-angle"), real.gridRadialLines);
  });
});

describe("Radar", () => {
  test("in simple chart with implicit axes, should render a polygon", async () => {
    const { polygons, tags } = await board(<RadarChart data={phones}><Radar dataKey="value" /></RadarChart>);
    assert.equal(tags(POLYGON).length, 1);
    samePolygon(polygons(POLYGON)[0]!, real.polygon[0]!);
  });

  test("should render Radar in a custom component", async () => {
    const Own = () => <Radar dataKey="value" />;
    const { polygons } = await board(<RadarChart data={phones}><Own /></RadarChart>);
    samePolygon(polygons(POLYGON)[0]!, real.polygon[0]!);
  });

  test("Don't render polygon when data is empty", async () => {
    const { tags } = await board(<RadarChart data={[]}><Radar dataKey="value" /></RadarChart>);
    assert.ok(tags(POLYGON).every((tag) => tag.includes(' d=""')));
  });
});

describe("RadarChart", () => {
  test("innerRadius, outerRadius, startAngle and endAngle place the polygon", async () => {
    const { polygons } = await board(<RadarChart data={phones} innerRadius="20%" outerRadius="60%" startAngle={20} endAngle={380}><Radar dataKey="value" /></RadarChart>);
    const wanted = phones.flatMap(({ value }, i) => {
      const { x, y } = along(245 * (0.2 + 0.4 * (value / 1000)), 20 + 45 * i);
      return [250 + x, 250 + y];
    });
    near(polygons(POLYGON)[0]!, wanted, "polygon");
  });

  test("renders multiple polygons with different dataKeys", async () => {
    const { polygons, tags } = await board(<RadarChart data={phones}><Radar dataKey="value" fill="green" fillOpacity={0.3} /><Radar dataKey="half" fill="blue" fillOpacity={0.6} /></RadarChart>);
    const [first, second] = tags(POLYGON);
    assert.match(first!, /fill="green" fill-opacity="0.3"/);
    assert.match(second!, /fill="blue" fill-opacity="0.6"/);
    samePolygon(polygons(POLYGON)[0]!, real.polygon[0]!);
    near(polygons(POLYGON)[1]!, phones.flatMap(({ half }, i) => {
      const { x, y } = along(196 * (half / 1000), 90 - 45 * i);
      return [250 + x, 250 + y];
    }), "half");
  });

  test("Render 8 dots when dot=true", async () => {
    const { labels } = await board(<RadarChart data={phones}><Radar dot dataKey="value" /></RadarChart>);
    const corners = numbersOf(real.polygon[0]!);
    sameSpots(labels("recharts-radar-dot").map(([, x, y]) => [x, y]), phones.map((_, i) => [corners[i * 2]!, corners[i * 2 + 1]!]));
  });

  test("Render 1 PolarGrid 1 PolarAngleAxis and 1 PolarRadiusAxis in simple Radar", async () => {
    const { html, tags } = await board(
      <RadarChart data={phones} startAngle={45} endAngle={-315} innerRadius={20} outerRadius={150}>
        <Radar dataKey="value" fill="#9597E4" fillOpacity={0.6} stroke="#8889DD" strokeWidth={3} />
        <PolarGrid />
        <PolarAngleAxis />
        <PolarRadiusAxis angle={67.5} />
      </RadarChart>,
    );
    for (const layer of ["polar-grid", "polar-angle-axis", "polar-radius-axis"]) assert.equal([...html.matchAll(new RegExp(`class="polar-layer recharts-${layer}[ "]`, "g"))].length, 1, layer);
    assert.equal(tags("recharts-polar-grid-angle").length, 8);
    assert.equal(tags("recharts-polar-angle-axis-tick").length, 8);
    assert.equal(tags("recharts-polar-radius-axis-tick").length, 5);
  });
});

describe("RadialBar", () => {
  test("with implicit axes, should render sectors", async () => {
    const { sectors, labels } = await board(<RadialBarChart data={pages}><RadialBar dataKey="pv"><LabelList /></RadialBar></RadialBarChart>);
    const seen = sectors(BAR);
    assert.equal(seen.length, 6);
    seen.forEach(({ start, end, inner, outer }, i) => {
      const band = 196 / 6;
      near([start, end], [0, (pages[i]!.pv / 9800) * 360], `turn ${i}`);
      near([inner, outer], [band * (i + 0.1), band * (i + 0.9)], `ring ${i}`);
    });
    assert.deepEqual(labels("recharts-label").map(([text]) => text), pages.map(({ pv }) => String(pv)));
  });

  test("Don't render any sector when data is empty", async () => {
    const { tags } = await board(<RadialBarChart data={[]}><RadialBar dataKey="uv" /></RadialBarChart>);
    assert.equal(tags(BAR).length, 0);
  });

  test("Should render RadialBar in a custom component", async () => {
    const Own = () => <RadialBar dataKey="uv" />;
    const { tags } = await board(<RadialBarChart data={pages}><Own /></RadialBarChart>);
    assert.equal(tags(BAR).length, 6);
  });

  for (const [name, background, count] of [["true", true, 6], ["an object", { fill: "#eee" }, 6], ["undefined", undefined, 0], ["false", false, 0]] as const)
    test(`should handle background prop when it is ${name}`, async () => {
      const { html, tags } = await board(<RadialBarChart data={pages}><RadialBar background={background} dataKey="pv" /></RadialBarChart>);
      assert.equal(tags(BEHIND).length, count);
      assert.equal(tags(BAR).length, 6);
      if (count) assert.ok(html.lastIndexOf(BEHIND) < html.indexOf(BAR), "the backgrounds stand behind the bars");
    });
});

describe("RadialBarChart", () => {
  for (const [name, size, wanted] of [["Renders sectors in simple RadialBarChart", 10, real.bars10], ["Renders bigger sectors with larger barSize", 20, real.bars20]] as const)
    test(name, async () => {
      const { sectors, tags } = await board(<RadialBarChart innerRadius={20} outerRadius={140} barSize={size} data={ages}><RadialBar background dataKey="uv" /></RadialBarChart>);
      sameSectors(sectors(BAR), wanted, 150, 150);
      assert.deepEqual(sectors(BAR).map(({ paint }) => paint), ages.map(({ fill }) => fill));
      assert.equal(tags(BEHIND).length, 7);
    });

  test("Adds a class to the radial bar", async () => {
    const { html } = await board(<RadialBarChart innerRadius={20} outerRadius={140} barSize={10} data={ages}><RadialBar class="test-radial-bar" background dataKey="uv" /></RadialBarChart>);
    assert.equal([...html.matchAll(/test-radial-bar/g)].length, 1);
  });

  test("Don't renders any sectors when no RadialBar is added", async () => {
    const { html } = await board(<RadialBarChart innerRadius={20} outerRadius={140} barSize={10} data={ages} />);
    assert.doesNotMatch(html, /recharts-sector/);
  });

  test("Renders sectors when barSize is not specified", async () => {
    const { sectors } = await board(<RadialBarChart innerRadius={20} outerRadius={140} data={ages}><RadialBar background dataKey="uv" /></RadialBarChart>);
    assert.equal(sectors(BAR).length, 7);
    sectors(BAR).forEach(({ inner, outer }, i) => near([inner, outer], [20 + (120 / 7) * (i + 0.1), 20 + (120 / 7) * (i + 0.1) + 13], `ring ${i}`));
  });

  test("Renders Cell children", async () => {
    const { sectors } = await board(<RadialBarChart data={ages}><RadialBar dataKey="uv">{ages.map(({ name }, i) => <Cell key={name} fill={`rgb(${i}, 0, 0)`} />)}</RadialBar></RadialBarChart>);
    assert.deepEqual(sectors(BAR).map(({ paint }) => paint), ages.map((_, i) => `rgb(${i}, 0, 0)`));
  });

  test("renders background in the exact same position as foreground", async () => {
    const { sectors } = await board(<RadialBarChart data={[{ value: 42, fill: "#241084" }]} startAngle={180} endAngle={0}><RadialBar background={{ fill: "#D8BDF3" }} dataKey="value" /></RadialBarChart>);
    const [bar] = sectors(BAR);
    const [behind] = sectors(BEHIND);
    assert.deepEqual({ ...bar, paint: "" }, { ...behind, paint: "" });
    assert.deepEqual([bar!.start, bar!.end, bar!.paint, behind!.paint], [180, 0, "#241084", "#D8BDF3"]);
  });
});

describe("Pie", () => {
  test("Render sectors in a simple Pie", async () => {
    const { sectors } = await board(<PieChart><Pie innerRadius={0} outerRadius={200} data={pages} dataKey="uv" /></PieChart>);
    sameSectors(sectors("recharts-sector"), real.piePages, 255, 255);
  });

  test("Render Pie in a custom component", async () => {
    const Own = () => <Pie innerRadius={0} outerRadius={200} data={pages} dataKey="uv" />;
    const { sectors } = await board(<PieChart><Own /></PieChart>);
    sameSectors(sectors("recharts-sector"), real.piePages, 255, 255);
  });

  test("Render customized active sector when shape is set to be a function and isActive is used", async () => {
    const { html } = await board(
      <PieChart>
        <Pie data={pages} dataKey="uv" innerRadius={0} outerRadius={200} shape={({ index, isActive, outerRadius, startAngle, endAngle }) => <Sector class={index === 2 && !isActive ? "customized-active-shape" : ""} outerRadius={outerRadius + (index === 2 ? 10 : 0)} startAngle={startAngle} endAngle={endAngle} />} />
      </PieChart>,
    );
    assert.equal([...html.matchAll(/customized-active-shape/g)].length, 1);
    assert.equal([...html.matchAll(/--o:210px/g)].length, 1);
  });

  test("Don't render any sector when data is empty", async () => {
    const { html } = await board(<PieChart><Pie data={[]} dataKey="cy" /></PieChart>);
    assert.equal([...html.matchAll(/recharts-pie /g)].length, 1);
    assert.doesNotMatch(html, /recharts-pie-sector/);
  });

  test("should pass props to the label function", async () => {
    const calls: object[] = [];
    const { labels } = await board(
      <PieChart>
        <Pie
          data={[{ name: "A", value: 40, extra: "own" }, { name: "B" }, { name: "C" }]}
          dataKey="value"
          innerRadius={0}
          outerRadius={200}
          label={(props) => {
            calls.push(props);
            return <text class="customized-label" x={props.x} y={props.y} text-anchor={props.textAnchor}>{`${props.name}: ${props.value}`}</text>;
          }}
        />
      </PieChart>,
    );
    assert.equal(calls.length, 3);
    assert.deepEqual(calls[0], { x: 0, y: 0, cx: 0, cy: 0, index: 0, innerRadius: 0, outerRadius: 200, cornerRadius: undefined, startAngle: 0, endAngle: 360, midAngle: 180, percent: 1, name: "A", value: 40, fill: "#808080", stroke: undefined, strokeWidth: undefined, payload: { name: "A", value: 40, extra: "own" }, textAnchor: "end" });
    const [first] = labels("customized-label");
    assert.equal(first![0], "A: 40");
    near([first![1], first![2]], [30, 250], "label");
  });

  test("Render customized label when label is a function", async () => {
    const { tags } = await board(<PieChart><Pie data={letters} dataKey="cy" outerRadius={200} label={({ x, y }) => <text class="customized-label" x={x} y={y}>test</text>} /></PieChart>);
    assert.equal(tags("customized-label").length, 5);
    assert.equal(tags("recharts-pie-label-line").length, 5);
  });

  test("should render label with position=center", async () => {
    const { html } = await board(<PieChart><Pie innerRadius={100} outerRadius={200} data={letters} dataKey="cy"><Label content={({ viewBox }) => <text class="middle" x={viewBox.cx} y={viewBox.cy}>My test label</text>} /></Pie></PieChart>);
    assert.match(html, /<svg class="recharts-surface polar-room polar-origin"><text class="middle" x="0" y="0">My test label<\/text><\/svg>/);
  });
});

describe("PieChart", () => {
  const slices = "recharts-sector";

  test("Renders 1 sector in simple PieChart", async () => {
    const { sectors } = await board(<PieChart><Pie dataKey="value" data={[groups[0]!]} outerRadius={80} fill="#ff7300" label /></PieChart>);
    sameSectors(sectors(slices), real.pieOne, 205, 205);
  });

  test("render 4 equal sectors in PieChart with 4 data points", async () => {
    const { sectors } = await board(<PieChart><Pie dataKey="value" data={["A", "B", "C", "D"].map((name) => ({ name, value: 100 }))} outerRadius={80} label /></PieChart>);
    assert.deepEqual(sectors(slices).map(({ start, end }) => [start, end]), [[0, 90], [90, 180], [180, 270], [270, 360]]);
  });

  test("Renders 6 sectors circles in simple PieChart", async () => {
    const { sectors } = await board(<PieChart><Pie dataKey="value" data={groups} outerRadius={80} fill="#ff7300" label /></PieChart>);
    sameSectors(sectors(slices), real.pieSix, 205, 205);
    assert.ok(sectors(slices).every(({ paint }) => paint === "#ff7300"));
  });

  test("Renders 6 sectors circles when add Cell to specified props of each slice", async () => {
    const { sectors, tags } = await board(<PieChart><Pie dataKey="value" data={groups} outerRadius={80}>{groups.map(({ name }, i) => <Cell key={name} fill={`rgb(${i}, 0, 0)`} stroke="black" strokeWidth={i + 1} />)}</Pie></PieChart>);
    sameSectors(sectors(slices), real.pieSix, 205, 205);
    assert.deepEqual(sectors(slices).map(({ paint }) => paint), groups.map((_, i) => `rgb(${i}, 0, 0)`));
    assert.deepEqual(tags("polar-edge").filter((_, i) => i % 2 === 0).map((tag) => /stroke-width="(\d)"/.exec(tag)?.[1]), ["1", "2", "3", "4", "5", "6"]);
  });

  test("when all values are zero, renders the legend and no slice", async () => {
    const { html, sectors } = await board(
      <ChartContainer config={{ value: { label: "Value" } }}>
        <PieChart>
          <Pie dataKey="value" data={groups.map(({ name }) => ({ name, value: 0 }))} outerRadius={80} stroke="black" />
          <ChartLegend content={<ChartLegendContent nameKey="name" />} />
        </PieChart>
      </ChartContainer>,
    );
    assert.ok(sectors(slices).every(({ start, end }) => start === end));
    assert.doesNotMatch(html, /<line class="polar-spoke" x2="1" stroke="black"/);
    const legend = html.slice(html.indexOf("recharts-legend-wrapper"));
    assert.equal([...legend.matchAll(/#808080/g)].length, 6);
  });

  test("Renders 6 legend items", async () => {
    const config = Object.fromEntries(groups.map(({ name }) => [name, { label: name }]));
    const { html } = await board(<ChartContainer config={config}><PieChart><Pie dataKey="value" data={groups} fill="#ff7300" /><ChartLegend content={<ChartLegendContent nameKey="name" />} /></PieChart></ChartContainer>);
    const legend = html.slice(html.indexOf("recharts-legend-wrapper"));
    assert.deepEqual([...plainText(legend).matchAll(/Group [A-F]/g)].map(([name]) => name), groups.map(({ name }) => name));
    assert.equal([...legend.matchAll(/#ff7300/g)].length, 6);
  });

  test("renders sectors with a constant radius", async () => {
    const { sectors } = await board(<PieChart><Pie dataKey="value" data={groups.slice(0, 2)} outerRadius={80} /></PieChart>);
    assert.deepEqual(sectors(slices).map(({ outer }) => outer), [80, 80]);
  });

  test("without dataKey, should default to dataKey = value", async () => {
    const { sectors } = await board(<PieChart><Pie data={[{ name: "A", value: 100 }, { name: "B", value: 200 }]} outerRadius={40} /></PieChart>, 100);
    near(sectors(slices).flatMap(({ start, end }) => [start, end]), [0, 120, 120, 360], "turns");
  });
});

describe("the examples of Recharts' website", () => {
  test("a pie of half a turn goes from its start to its end", async () => {
    const { sectors } = await board(<PieChart><Pie startAngle={180} endAngle={0} data={groups} outerRadius="50%" /></PieChart>);
    const sum = groups.reduce((total, { value }) => total + value, 0);
    let angle = 180;
    sectors("recharts-sector").forEach(({ start, end, inner, outer }, i) => {
      near([start, end, inner, outer], [angle, angle - (groups[i]!.value / sum) * 180, 0, 122.5], `slice ${i}`);
      angle -= (groups[i]!.value / sum) * 180;
    });
    near([angle], [0], "the end");
  });

  test("a pie of two levels keeps both in their rings", async () => {
    const { sectors, tags } = await board(<PieChart><Pie data={groups} outerRadius="50%" fill="blue" /><Pie data={groups} innerRadius="60%" outerRadius="80%" fill="green" label /></PieChart>);
    const seen = sectors("recharts-sector");
    assert.deepEqual(seen.map(({ paint }) => paint), [...groups.map(() => "blue"), ...groups.map(() => "green")]);
    seen.forEach(({ inner, outer }, i) => near([inner, outer], i < 6 ? [0, 122.5] : [147, 196], `slice ${i}`));
    assert.equal(tags("recharts-pie-label-text").length, 6);
  });

  test("a label of one's own can stand in the middle of its slice", async () => {
    const { html } = await board(
      <PieChart>
        <Pie
          data={groups}
          outerRadius={80}
          labelLine={false}
          label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
            const { x, y } = along(innerRadius + (outerRadius - innerRadius) / 2, midAngle);
            return <text class="inside" x={cx + x} y={cy + y}>{`${(percent * 100).toFixed(0)}%`}</text>;
          }}
        />
      </PieChart>,
    );
    assert.deepEqual([...html.matchAll(/<text class="inside"[^>]*>([^<]*)</g)].map(([, text]) => text), ["26%", "19%", "13%", "13%", "18%", "12%"]);
    assert.match(html, /<line class="recharts-curve recharts-pie-label-line"[^>]*stroke="none"/);
  });

  test("a radius axis with a dataKey names the rings", async () => {
    const { labels } = await board(<RadialBarChart data={elves}><RadialBar dataKey="rings" /><PolarAngleAxis dataKey="rings" /><PolarRadiusAxis dataKey="name" stroke="black" /></RadialBarChart>);
    assert.deepEqual(labels(RADIUS).map(([text]) => text), ["Elves", "Dwarves", "Humans", "Sauron"]);
    assert.deepEqual(labels(ANGLE).map(([text]) => text), ["0", "1", "2", "3", "4", "5", "6", "7", "8"]);
  });
});

describe("polarToCartesian", () => {
  const same = (cases: readonly (readonly [number, number, number, number])[]) => {
    for (const [radius, angle, x, y] of cases) {
      const spot = along(radius, angle);
      assert.ok(Math.abs(spot.x - x) < 0.0005 && Math.abs(spot.y - y) < 0.0005, `${radius} at ${angle} is ${spot.x},${spot.y}`);
    }
  };

  test("the points of Recharts", () => same([[0, 0, 0, 0], [1, Math.PI / 360, 1, 0], [1, Math.PI / 180, 1, 0], [15, 0, 15, 0]]));

  test("a quarter, a half and a whole turn", () => same([[1, 90, 0, -1], [1, 180, -1, 0], [1, 360, 1, 0]]));
});

describe("Sector", () => {
  test("Render 1 sector in simple Sector", async () => {
    const { sectors } = await board(<svg><Sector fill="#ff7902" innerRadius={150} outerRadius={200} endAngle={90} /></svg>);
    assert.deepEqual(sectors("recharts-sector"), [{ start: 0, end: 90, inner: 150, outer: 200, paint: "#ff7902" }]);
  });

  test("Render 1 sector when cornerRadius > 0", async () => {
    const { html } = await board(<svg><Sector fill="#ff7902" innerRadius={150} outerRadius={200} cornerRadius={10} endAngle={90} /></svg>);
    const [, path = ""] = /class="recharts-sector[^"]*" d="([^"]*)"/.exec(html) ?? [];
    assert.equal(path.split("A").length - 1, 6);
  });

  test("Don't render any sector when props is invalid", async () => {
    const { sectors } = await board(
      <svg>
        <Sector innerRadius={200} outerRadius={150} endAngle={90} />
        <Sector innerRadius={150} outerRadius={200} startAngle={90} endAngle={90} />
      </svg>,
    );
    assert.ok(sectors("recharts-sector").every(({ start, end, inner, outer }) => start === end || outer <= inner));
  });
});

const legendOf = async (chart: Parameters<typeof board>[0]): Promise<[string, string][]> => {
  const { html } = await board(chart);
  const legend = html.slice(html.indexOf("recharts-legend-wrapper"));
  return [...legend.matchAll(/background-color:\s*([^;"]+)[^>]*><\/div>([^<]*)/g)].map(([, color = "", text = ""]) => [plainText(text).trim(), color.trim()]);
};

describe("Legend", () => {
  const parts = [
    { value: "Luck", percent: 10 },
    { value: "Skill", percent: 20 },
    { value: "Concentrated power of will", percent: 15 },
    { value: "Pleasure", percent: 50 },
    { value: "Pain", percent: 50 },
    { value: "Reason to remember the name", percent: 100 },
  ];
  const labels = Object.fromEntries([...parts.map(({ value }) => value), "name1", "name2", "name3", "name4", "percent", "%", "unknown", "value"].map((name) => [name, { label: name }]));
  const special = [
    { name: "name4", fill: "fill4", value: 14 },
    { name: "name2", fill: "fill2", value: 24 },
    { name: "name1", fill: "fill1", value: 34 },
    { name: "name3", fill: "fill3", value: 56 },
  ];

  test("as a child of PieChart, one item for each segment under its nameKey, sorted by name", async () => {
    const seen = await legendOf(<ChartContainer config={labels}><PieChart><Pie data={parts} dataKey="percent" nameKey="value" /><ChartLegend content={<ChartLegendContent nameKey="value" />} /></PieChart></ChartContainer>);
    assert.deepEqual(seen, ["Concentrated power of will", "Luck", "Pain", "Pleasure", "Reason to remember the name", "Skill"].map((name) => [name, "#808080"]));
  });

  test("as a child of PieChart, an item for each row even if the dataKey is in none", async () => {
    const seen = await legendOf(<ChartContainer config={labels}><PieChart><Pie data={parts} dataKey="unknown" nameKey="value" /><ChartLegend content={<ChartLegendContent nameKey="value" />} /></PieChart></ChartContainer>);
    assert.equal(seen.length, 6);
  });

  test("as a child of PieChart, name and fill of the rows are its labels and colours", async () => {
    const seen = await legendOf(<ChartContainer config={labels}><PieChart><Pie data={special} dataKey="value" /><ChartLegend content={<ChartLegendContent nameKey="name" />} /></PieChart></ChartContainer>);
    assert.deepEqual(seen, [["name1", "fill1"], ["name2", "fill2"], ["name3", "fill3"], ["name4", "fill4"]]);
  });

  test("as a child of RadarChart, one item for each Radar and none for a row", async () => {
    const seen = await legendOf(<ChartContainer config={labels}><RadarChart data={special}><Radar dataKey="value" fill="red" /><Radar dataKey="percent" name="%" stroke="gold" fill="green" /><Radar dataKey="unknown" stroke="none" fill="blue" /><ChartLegend content={<ChartLegendContent />} /></RadarChart></ChartContainer>);
    assert.deepEqual(new Map(seen), new Map([["value", "red"], ["percent", "gold"], ["unknown", "blue"]]));
  });
});
