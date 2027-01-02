import assert from "node:assert/strict";
import { test } from "node:test";
import { render } from "statosphere/test";
import { Bar, BarChart, Line, LineChart, XAxis, YAxis } from "@statosphere/ui/charts";

const rows = [
  { name: "a", value: 1 },
  { name: "b", value: 2 },
];

test("an axis that does not fit the layout is refused", async () => {
  const message = /In a chart with layout="vertical" the XAxis has type="number"/;
  await assert.rejects(async () => render(<BarChart data={rows}><XAxis type="number" /><Bar dataKey="value" /></BarChart>), message);
  await assert.rejects(async () => render(<LineChart data={rows}><YAxis type="category" /><Line dataKey="value" /></LineChart>), message);
  await assert.rejects(async () => render(<BarChart data={rows} layout="vertical"><XAxis /><Bar dataKey="value" /></BarChart>), message);
  await assert.rejects(async () => render(<BarChart data={rows} layout="vertical"><XAxis type="number" /><YAxis /><Bar dataKey="value" /></BarChart>), message);
});

test("an axis stands on the other side", async () => {
  const frame = async (chart: JSX.Element) => (await render(chart)).html;
  const above = await frame(<BarChart data={rows} margin={{}}><XAxis dataKey="name" orientation="top" /><Bar dataKey="value" /></BarChart>);
  assert.match(above, /grid-template:auto 30px minmax\(0,1fr\) 0px auto/);
  const right = await frame(<BarChart data={rows} margin={{}}><YAxis orientation="right" /><Bar dataKey="value" /></BarChart>);
  assert.match(right, /\/0px minmax\(0,1fr\) 60px/);
});
