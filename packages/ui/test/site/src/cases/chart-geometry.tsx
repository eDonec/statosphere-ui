import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceDot, XAxis, YAxis } from "@statosphere/ui/charts";
import type { Children } from "statosphere";

const Box = ({ id, w = 300, h = 300, tiny = false, children }: { id: string; w?: number; h?: number; tiny?: boolean; children: Children }) => (
  <div data-testid={id} class={`mb-4 ${tiny ? "text-[1px]" : "text-xs"}`} style={{ width: `${w}px`, height: `${h}px` }}>
    {children}
  </div>
);

const points = [
  { x: 90, y: 90, z: 90 },
  { x: 100, y: 200, z: 200 },
  { x: 120, y: 100, z: 260 },
  { x: 170, y: 300, z: 400 },
  { x: 140, y: 250, z: 280 },
  { x: 150, y: 400, z: 500 },
  { x: 110, y: 280, z: 200 },
];
const small = [{ x: 0.1 }, { x: 0.3 }, { x: 0.5 }, { x: 0.7 }, { x: 0.9 }];
const decimals = [{ x: 4.1 }, { x: 6.3 }, { x: 12.5 }, { x: 3.7 }, { x: 7.9 }];
const pages = [
  { name: "Page A", uv: 400, pv: 2400, amt: 2400 },
  { name: "Page B", uv: 300, pv: 4567, amt: 2400 },
  { name: "Page C", uv: 300, pv: 1398, amt: 2400 },
  { name: "Page D", uv: 200, pv: 9800, amt: 2400 },
  { name: "Page E", uv: 278, pv: 3908, amt: 2400 },
  { name: "Page F", uv: 189, pv: 4800, amt: 2400 },
];
const visits = [
  { name: "Page A", uv: 590, pv: 800, amt: 1400 },
  { name: "Page B", uv: 590, pv: 800, amt: 1400 },
  { name: "Page C", uv: 868, pv: 967, amt: 1506 },
  { name: "Page D", uv: 1397, pv: 1098, amt: 989 },
  { name: "Page E", uv: 1480, pv: 1200, amt: 1228 },
  { name: "Page F", uv: 1520, pv: 1108, amt: 1100 },
  { name: "Page G", uv: 1400, pv: 680, amt: 1700 },
];
const goods = [
  { name: "food", uv: 400, pv: 2400 },
  { name: "cosmetic", uv: 300, pv: 4567 },
  { name: "storage", uv: 300, pv: 1398 },
  { name: "digital", uv: 200, pv: 9800 },
];
const tests = [100, 200, 300, 400, 500].map((value, at) => ({ value, label: `test${at + 1}` }));
const around = { top: 20, right: 20, bottom: 20, left: 20 };

export const Categories = () => (
  <main>
    <Box id="literals">
      <BarChart data={points}>
        <XAxis dataKey="x" type="category" />
      </BarChart>
    </Box>
    <Box id="reversed">
      <BarChart data={points}>
        <XAxis dataKey="x" type="category" reversed />
      </BarChart>
    </Box>
    <Box id="duplicates">
      <BarChart data={points}>
        <XAxis dataKey="z" type="category" />
      </BarChart>
    </Box>
    {[0, -1, 3, 7, 100, Infinity, NaN].map((count) => (
      <Box id={`count ${count}`}>
        <BarChart data={points}>
          <XAxis dataKey="z" type="category" tickCount={count} />
        </BarChart>
      </Box>
    ))}
    <Box id="domain">
      <BarChart data={points}>
        <XAxis dataKey="z" type="category" domain={[0, 100]} />
      </BarChart>
    </Box>
    <Box id="small">
      <BarChart data={small}>
        <XAxis dataKey="x" type="category" />
      </BarChart>
    </Box>
    <Box id="decimals">
      <BarChart data={decimals}>
        <XAxis dataKey="x" type="category" />
      </BarChart>
    </Box>
    <Box id="indexes" w={400} h={400}>
      <LineChart data={pages}>
        <XAxis />
      </LineChart>
    </Box>
    <Box id="missing key" w={400} h={400}>
      <LineChart data={pages}>
        <XAxis dataKey="foo" />
      </LineChart>
    </Box>
    <Box id="names" w={600} h={300}>
      <LineChart data={pages} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <XAxis dataKey="name" />
        <YAxis />
        <Line type="monotone" dataKey="balance" stroke="#8884d8" activeDot={{ r: 8 }} />
      </LineChart>
    </Box>
    <Box id="no data">
      <BarChart data={[]}>
        <Bar dataKey="y" />
        <XAxis dataKey="x" />
        <YAxis dataKey="y" />
      </BarChart>
    </Box>
    <Box id="words" w={600} h={50} tiny>
      <LineChart data={visits}>
        <XAxis dataKey="name" />
      </LineChart>
    </Box>
    <Box id="formatted" w={400} h={400} tiny>
      <LineChart data={pages} margin={around}>
        <XAxis dataKey="name" tickFormatter={(value, index) => `formatted: ${value}: ${index}`} />
        <Line type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
    <Box id="hidden" w={400} h={400}>
      <LineChart data={visits} margin={around}>
        <XAxis hide />
        <Line type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
  </main>
);

const Amounts = ({ id, rows = points, ...axis }: { id: string; rows?: typeof points | typeof small; reversed?: boolean; domain?: readonly [number | "auto" | "dataMin" | "dataMax", number | "auto" | "dataMin" | "dataMax"]; tickCount?: number }) => (
  <Box id={id} tiny>
    <BarChart data={rows} layout="vertical">
      <XAxis type="number" {...axis} />
      <Bar dataKey="x" />
    </BarChart>
  </Box>
);

export const Numbers = () => (
  <main>
    <Amounts id="plain" />
    <Amounts id="reversed" reversed />
    <Amounts id="auto auto" domain={["auto", "auto"]} />
    <Amounts id="number auto" domain={[-55, "auto"]} />
    <Amounts id="wide" domain={[-500, 500]} />
    <Amounts id="narrow 1" domain={[-100, 100]} />
    <Amounts id="narrow 2" domain={[130, 175]} />
    <Amounts id="narrow 3" domain={[130, 150]} />
    <Amounts id="seven" tickCount={7} />
    <Amounts id="three" tickCount={3} />
    <Amounts id="small" rows={small} />
    <Amounts id="decimals" rows={decimals} />
    <Box id="one value">
      <BarChart data={[{ x: 150 }]} layout="vertical">
        <XAxis type="number" domain={["dataMin", "dataMax"]} />
        <Bar dataKey="x" />
      </BarChart>
    </Box>
    <Box id="switched">
      <BarChart data={points} layout="vertical">
        <XAxis type="number" />
        <Bar dataKey="z" />
      </BarChart>
    </Box>
  </main>
);

export const Levels = () => (
  <main>
    <Box id="area" w={600} h={400}>
      <AreaChart data={pages}>
        <YAxis type="number" />
        <Area dataKey="uv" />
      </AreaChart>
    </Box>
    <Box id="domain" w={600} h={400}>
      <AreaChart data={pages}>
        <YAxis type="number" domain={[0, 10000]} />
        <Area dataKey="uv" />
        <Area dataKey="pv" />
      </AreaChart>
    </Box>
    <Box id="missing key" w={600} h={400}>
      <AreaChart data={pages}>
        <YAxis />
        <Area dataKey="noExist" />
      </AreaChart>
    </Box>
    <Box id="missing key auto" w={600} h={400}>
      <AreaChart data={pages}>
        <YAxis domain={["auto", "auto"]} />
        <Area dataKey="noExist" />
      </AreaChart>
    </Box>
    <Box id="ticks" w={600} h={400}>
      <AreaChart data={pages}>
        <YAxis type="number" ticks={[0, 400, 800, 1200]} />
        <Area dataKey="uv" />
      </AreaChart>
    </Box>
    <Box id="close ticks" w={400} h={400}>
      <LineChart data={pages} margin={around}>
        <YAxis ticks={[0, 4]} />
        <Line type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
    <Box id="reversed" w={600} h={400}>
      <AreaChart data={pages}>
        <YAxis reversed type="number" />
        <Area dataKey="uv" />
      </AreaChart>
    </Box>
    <Box id="empty text" w={400} h={400}>
      <BarChart layout="vertical" data={[{ weather: "sunny" }, { weather: null }, { weather: "cloudy" }, { weather: "rain" }]}>
        <YAxis type="category" dataKey="weather" />
      </BarChart>
    </Box>
    <Box id="no ticks" w={400} h={400}>
      <AreaChart data={[{ day: "05-01" }, { day: "05-02" }]}>
        <YAxis dataKey="y" type="number" />
        <Area dataKey="y" />
      </AreaChart>
    </Box>
    <Box id="example 1" w={500} h={400}>
      <AreaChart data={pages} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <YAxis />
        <Area type="monotone" dataKey="uv" stroke="#000" />
      </AreaChart>
    </Box>
    <Box id="example 2" w={500} h={300}>
      <LineChart data={visits} accessibilityLayer margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
        <YAxis />
        <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
        <Line type="monotone" dataKey="uv" stroke="#8884d8" />
        <Line type="monotone" dataKey="pv" stroke="#82ca9d" />
      </LineChart>
    </Box>
    <Box id="stack of one" w={100} h={190}>
      <BarChart data={[{ x: 100, y: 200 }]}>
        <YAxis />
        <Bar dataKey="x" stackId="a" />
      </BarChart>
    </Box>
    <Box id="stack of two" w={100} h={190}>
      <BarChart data={[{ x: 100, y: 200 }]} stackOffset="none">
        <YAxis />
        <Bar dataKey="x" stackId="a" />
        <Bar dataKey="y" stackId="a" />
      </BarChart>
    </Box>
    <Box id="expanded" w={100} h={190}>
      <BarChart data={[{ x: 100, y: 200 }]} stackOffset="expand">
        <YAxis />
        <Bar dataKey="x" stackId="a" />
        <Bar dataKey="y" stackId="a" />
      </BarChart>
    </Box>
    <Box id="without a reference" w={100} h={190}>
      <LineChart data={visits}>
        <YAxis />
        <Line dataKey="pv" />
      </LineChart>
    </Box>
    <Box id="with a reference" w={100} h={190}>
      <LineChart data={visits}>
        <YAxis />
        <Line dataKey="pv" />
        <ReferenceDot x={9999} y={2000} r={500} />
      </LineChart>
    </Box>
    <Box id="width" w={100} h={100}>
      <BarChart data={pages}>
        <YAxis width={40} />
        <Bar dataKey="amt" />
      </BarChart>
    </Box>
    <Box id="names" w={600} h={340}>
      <BarChart data={pages} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <XAxis type="number" />
        <YAxis type="category" dataKey="name" />
        <Bar dataKey="uv" />
      </BarChart>
    </Box>
    <Box id="no names">
      <BarChart data={[]} layout="vertical">
        <YAxis type="category" dataKey="name" />
        <Bar dataKey="uv" />
      </BarChart>
    </Box>
    <Box id="formatted" w={400} h={400}>
      <BarChart data={pages} layout="vertical" margin={around}>
        <YAxis type="category" dataKey="name" width={150} tickFormatter={(value, index) => `formatted: ${value}: ${index}`} />
        <Bar dataKey="uv" />
      </BarChart>
    </Box>
    <Box id="fractions" w={500} h={300}>
      <LineChart data={[40, 30, 20, 27.8, 18.9, 23.9, 34.9, 98, 13.98].map((pv, at) => ({ name: `${at}`, pv }))}>
        <XAxis dataKey="name" />
        <YAxis />
        <Line dataKey="pv" />
      </LineChart>
    </Box>
  </main>
);

const Sized = ({ id, upright = false, ...bar }: { id: string; upright?: boolean; barSize?: number; maxBarSize?: number }) => (
  <Box id={id} w={500} h={500}>
    <BarChart layout={upright ? "vertical" : "horizontal"} data={tests}>
      <YAxis type={upright ? "category" : "number"} hide={!upright} />
      <XAxis type={upright ? "number" : "category"} hide={!upright} />
      <Bar dataKey="value" {...bar} />
    </BarChart>
  </Box>
);

const Wrapped = (props: { dataKey: string }) => <Bar {...props} />;

export const Sizes = () => (
  <main>
    <Sized id="plain" />
    <Sized id="upright" upright />
    <Sized id="wider" barSize={79} />
    <Sized id="narrower" barSize={77} />
    <Sized id="taller" upright barSize={74} />
    <Sized id="shorter" upright barSize={72} />
    <Sized id="under the most" maxBarSize={79} />
    <Sized id="over the most" maxBarSize={77} />
    <Sized id="size over most" maxBarSize={77} barSize={82} />
    <Sized id="upright under the most" upright maxBarSize={74} />
    <Sized id="upright over the most" upright maxBarSize={72} />
    <Sized id="upright size over most" upright maxBarSize={72} barSize={79} />
    <Box id="wrapped" w={500} h={500}>
      <BarChart data={tests}>
        <Wrapped dataKey="value" />
      </BarChart>
    </Box>
    <Box id="no data" w={500} h={500}>
      <BarChart data={[]}>
        <Bar dataKey="value" />
      </BarChart>
    </Box>
  </main>
);

const One = ({ id, root, ...bar }: { id: string; root?: number; barSize?: number; maxBarSize?: number }) => (
  <Box id={id} w={100} h={50}>
    <BarChart data={[{ number: 1, name: "food", uv: 400, pv: 2400 }]} barSize={root}>
      <XAxis dataKey="number" />
      <Bar dataKey="uv" name="uv" {...bar} />
    </BarChart>
  </Box>
);

export const Bars = () => (
  <main>
    <Box id="simple" w={100} h={50}>
      <BarChart data={goods}>
        <Bar dataKey="uv" />
      </BarChart>
    </Box>
    <Box id="two" w={100} h={50}>
      <BarChart data={goods}>
        <Bar dataKey="uv" />
        <Bar dataKey="pv" />
      </BarChart>
    </Box>
    <Box id="none" w={100} h={50}>
      <BarChart data={goods} />
    </Box>
    <Box id="upright" w={100} h={50}>
      <BarChart data={goods} layout="vertical">
        <XAxis type="number" />
        <YAxis type="category" dataKey="name" />
        <Bar dataKey="uv" fill="#ff7300" />
        <Bar dataKey="pv" fill="#387908" />
      </BarChart>
    </Box>
    <Box id="stacked" w={100} h={50}>
      <BarChart data={goods}>
        <YAxis />
        <Bar dataKey="uv" stackId="test" fill="#ff7300" />
        <Bar dataKey="pv" stackId="test" fill="#387908" />
      </BarChart>
    </Box>
    <Box id="stacked by number" w={100} h={50}>
      <BarChart data={goods}>
        <YAxis />
        <Bar dataKey="uv" stackId={8} fill="#ff7300" />
        <Bar dataKey="pv" stackId={8} fill="#387908" />
      </BarChart>
    </Box>
    <Box id="stack of one" w={100} h={50}>
      <BarChart data={goods}>
        <YAxis />
        <Bar dataKey="uv" stackId="test" fill="#ff7300" />
      </BarChart>
    </Box>
    <One id="usual size" />
    <One id="root size" root={20} />
    <One id="size over root size" root={20} barSize={40} />
    <One id="most" maxBarSize={40} />
    <One id="size over most" barSize={60} maxBarSize={40} />
    <One id="root size over most" root={60} maxBarSize={40} />
    <Box id="grouped" w={500} h={300}>
      <BarChart data={goods}>
        <XAxis dataKey="name" />
        <Bar dataKey="uv" />
        <Bar dataKey="pv" />
      </BarChart>
    </Box>
    <Box id="levels" w={500} h={300}>
      <BarChart data={goods}>
        <XAxis dataKey="name" />
        <YAxis />
        <Bar dataKey="uv" fill="#8884d8" />
      </BarChart>
    </Box>
    <Box id="own width" w={100} h={50}>
      <BarChart data={[{ x: 10, y: 10 }, { x: 20, y: 20 }]}>
        <Bar dataKey="y" fill="#ff7300" />
        <XAxis dataKey="x" />
      </BarChart>
    </Box>
    <Box id="own width twice" w={100} h={50}>
      <BarChart data={[{ x: 10, y: 10 }, { x: 10, y: 20 }]}>
        <Bar dataKey="y" fill="#ff7300" />
        <XAxis dataKey="x" />
      </BarChart>
    </Box>
    <Box id="no room" w={100} h={50}>
      <BarChart data={goods} layout="vertical" margin={{ top: 50, right: 100, left: 100, bottom: 50 }}>
        <XAxis type="number" />
        <YAxis dataKey="name" type="category" />
        <Bar dataKey="uv" />
      </BarChart>
    </Box>
    <Box id="zeros" w={300} h={200}>
      <BarChart data={[{ name: "a", one: 0, two: 0 }, { name: "b", one: 12, two: 0 }, { name: "c", one: null, two: 4 }]}>
        <XAxis dataKey="name" />
        <Bar dataKey="one" stackId="a" />
        <Bar dataKey="two" stackId="a">
          <LabelList />
        </Bar>
      </BarChart>
    </Box>
    <Box id="zeros with a shape" w={400} h={400}>
      <BarChart data={[{ min: 100, marker: 0, box: 50 }, { min: 200, marker: 0, box: 200 }]}>
        <Bar dataKey="min" stackId="a" fill="none" />
        <Bar dataKey="marker" stackId="a" shape={({ x, y, width }) => <rect class="marker" x={x} y={y} width={width} height="3" />} />
        <Bar dataKey="box" stackId="a" />
      </BarChart>
    </Box>
    <Box id="negative" w={300} h={200}>
      <BarChart data={[{ a: 40 }, { a: -20 }, { a: 30 }]}>
        <YAxis hide />
        <Bar dataKey="a" radius={[8, 6, 4, 2]}>
          <Cell fill="rgb(1, 2, 3)" />
          <Cell fill="rgb(4, 5, 6)" />
          <Cell />
        </Bar>
      </BarChart>
    </Box>
  </main>
);

export const Grids = () => (
  <main>
    <Box id="empty" w={500} h={500}>
      <AreaChart>
        <CartesianGrid />
      </AreaChart>
    </Box>
    <Box id="only zeros" w={500} h={500}>
      <BarChart data={[{ v: 0 }, { v: 0 }]}>
        <Bar dataKey="v" />
        <CartesianGrid vertical={false} />
      </BarChart>
    </Box>
    <Box id="no values" w={500} h={500}>
      <BarChart data={[{ v: null }, { v: null }]}>
        <Bar dataKey="v" />
        <CartesianGrid vertical={false} />
      </BarChart>
    </Box>
    <Box id="lines" w={500} h={500}>
      <AreaChart data={visits}>
        <Area dataKey="pv" />
        <CartesianGrid />
      </AreaChart>
    </Box>
    <Box id="as many as ticks" w={500} h={500}>
      <AreaChart data={visits}>
        <Area dataKey="pv" />
        <YAxis tickCount={6} />
        <XAxis dataKey="uv" />
        <CartesianGrid />
      </AreaChart>
    </Box>
    <Box id="no rows" w={500} h={500}>
      <AreaChart data={visits}>
        <Area dataKey="pv" />
        <CartesianGrid horizontal={false} />
      </AreaChart>
    </Box>
    <Box id="no columns" w={500} h={500}>
      <AreaChart data={visits}>
        <Area dataKey="pv" />
        <CartesianGrid vertical={false} />
      </AreaChart>
    </Box>
    <Box id="upright" w={500} h={500}>
      <BarChart data={visits} layout="vertical">
        <Bar dataKey="pv" />
        <XAxis type="number" hide />
        <CartesianGrid />
      </BarChart>
    </Box>
    <Box id="no room" w={0} h={0}>
      <AreaChart data={visits}>
        <Area dataKey="pv" />
        <CartesianGrid />
      </AreaChart>
    </Box>
  </main>
);

const steps = [0, 1, 1, 2, 3, 4].map((uv) => ({ uv }));
const kinds = ["linear", "natural", "monotone", "step"] as const;

export const Curves = () => (
  <main>
    <Box id="area" w={100} h={50}>
      <AreaChart data={pages}>
        <Area type="monotone" dataKey="uv" stroke="#ff7300" fill="#ff7300" />
      </AreaChart>
    </Box>
    <Box id="one point" w={100} h={50}>
      <AreaChart data={pages.slice(0, 1)}>
        <Area type="monotone" dataKey="pv" stroke="#ff7300" fill="#ff7300" />
      </AreaChart>
    </Box>
    <Box id="missing key" w={100} h={50}>
      <AreaChart data={pages}>
        <Area type="monotone" dataKey="any" stroke="#ff7300" fill="#ff7300" />
      </AreaChart>
    </Box>
    <Box id="stacked" w={100} h={50}>
      <AreaChart data={pages}>
        <Area type="monotone" dataKey="uv" stackId="test" stroke="#ff7300" fill="#ff7300" />
        <Area type="monotone" dataKey="pv" stackId="test" stroke="#ff7300" fill="#ff7300" />
      </AreaChart>
    </Box>
    <Box id="stacked by number" w={500} h={400}>
      <AreaChart data={visits}>
        <Area dataKey="uv" stackId={1} />
        <Area dataKey="pv" stackId={1} />
      </AreaChart>
    </Box>
    <Box id="percentage" w={500} h={400}>
      <AreaChart data={visits} stackOffset="expand" margin={{ top: 10, right: 30, left: 20, bottom: 20 }}>
        <XAxis dataKey="name" />
        <YAxis tickFormatter={(value) => `${(value * 100).toFixed(0)}%`} />
        <Area dataKey="uv" stackId="1" />
        <Area dataKey="pv" stackId="1" />
        <Area dataKey="amt" stackId="1" />
      </AreaChart>
    </Box>
    <Box id="line" w={400} h={400}>
      <LineChart data={pages} margin={around}>
        <Line type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
    {kinds.map((kind) => (
      <Box id={kind} w={400} h={400}>
        <LineChart data={steps} margin={around}>
          <XAxis />
          <YAxis />
          <Line type={kind} dataKey="uv" stroke="#ff7300" />
        </LineChart>
      </Box>
    ))}
    <Box id="broken" w={400} h={400}>
      <LineChart data={pages.map((row, at) => (at === 3 ? { ...row, uv: null } : row))} margin={around}>
        <Line type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
    <Box id="one point of a line" w={400} h={400}>
      <LineChart data={pages.slice(0, 1)} margin={around}>
        <Line type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
    <Box id="labels" w={400} h={400}>
      <LineChart data={pages} margin={around}>
        <Line type="monotone" dataKey="uv" stroke="#ff7300">
          <LabelList />
        </Line>
      </LineChart>
    </Box>
    <Box id="own dots" w={400} h={400}>
      <LineChart data={pages} margin={around}>
        <Line dot={({ cx, cy, index }) => <circle class="own-dot" cx={cx} cy={cy} r={index + 4} />} type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
    <Box id="no dots" w={400} h={400}>
      <LineChart data={pages} margin={around}>
        <Line dot={false} type="monotone" dataKey="uv" stroke="#ff7300" />
      </LineChart>
    </Box>
    <Box id="reference" w={400} h={400}>
      <LineChart data={pages} margin={around}>
        <XAxis dataKey="name" hide />
        <Line dataKey="uv" />
        <ReferenceDot x="Page D" y={100} r={8} fill="rgb(9, 9, 9)" />
      </LineChart>
    </Box>
  </main>
);
