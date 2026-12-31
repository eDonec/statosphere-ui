import type { Children } from "statosphere";
import { type Row, amount } from "../lib/chart/layout";
import { MARK, type Reach, type Slice, type Wedge, along, beyond, direction, lengthOf, pack, reach, sideOf, slices } from "../lib/chart/polar";
import { type CellLook, ChartData, ChartParts, ChartPass, ChartSeries } from "./parts";
import { LabelBox, Layer } from "./polar";
import { PolarChart } from "./polar-parts";
import { Slab, lined } from "./sector";

export interface PieSectorShapeProps {
  cx: number;
  cy: number;
  index: number;
  isActive: boolean;
  innerRadius: number;
  outerRadius: number;
  cornerRadius?: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  percent: number;
  name: string | number;
  value: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  payload: Row;
}

export interface PieLabelProps extends Omit<PieSectorShapeProps, "isActive"> {
  x: number;
  y: number;
  textAnchor: "start" | "middle" | "end";
  dominantBaseline?: "middle";
}

export interface PieProps {
  data?: readonly Row[];
  dataKey: string;
  nameKey?: string;
  name?: string;
  innerRadius?: number | string;
  outerRadius?: number | string;
  startAngle?: number;
  endAngle?: number;
  paddingAngle?: number;
  minAngle?: number;
  cornerRadius?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  activeIndex?: number;
  shape?: (props: PieSectorShapeProps) => JSX.Element;
  label?: boolean | ((props: PieLabelProps) => JSX.Element);
  labelLine?: boolean;
  class?: string;
  children?: Children;
}

interface Look {
  dataKey: string;
  nameKey: string;
  inner: Reach;
  outer: Reach;
  wedge: Wedge;
  padding: number;
  least: number;
  corner?: number;
  fill: string;
  stroke?: string;
  width?: number;
  cells: CellLook[];
}

const colorOf = (row: Row | undefined, cell: CellLook | undefined, fill: string): string => cell?.fill ?? (typeof row?.fill === "string" ? row.fill : fill);

export function Pie({ data, dataKey, nameKey = "name", name = dataKey, innerRadius, outerRadius, startAngle = 0, endAngle = 360, paddingAngle = 0, minAngle = 0, cornerRadius, fill = "#808080", stroke, strokeWidth, activeIndex, shape, label = false, labelLine = true, class: look, children }: PieProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const polar = $use(PolarChart);
  const chart = $use(ChartData);
  const inner = reach(innerRadius, 0);
  const outer = reach(outerRadius, "80%");
  const wedge = { start: startAngle, end: endAngle };
  const at = draws ? parts.drawn++ : parts.series.push({ shape: "pie", dataKey, name, color: fill, dot: false, cells: [] }) - 1;
  if (!draws) {
    polar.pies.push({ at, data, dataKey, nameKey, inner, outer, wedge, padding: paddingAngle, least: minAngle });
    (parts.entries ??= []).push(
      ...(data ?? []).map((row, i) => ({
        shape: "pie" as const,
        dataKey,
        name: String(row[nameKey] ?? `${i}`.padStart(4, "0")),
        get color() {
          return colorOf(row, parts.series[at]!.cells[i], fill);
        },
        dot: false as const,
        cells: [],
        row,
      })),
    );
  }
  const own: Look = { dataKey, nameKey, inner, outer, wedge, padding: paddingAngle, least: minAngle, corner: cornerRadius, fill, stroke, width: strokeWidth, cells: parts.series[at]!.cells };
  return (
    <ChartData.Provider value={{ data: data ?? chart.data }}>
      <ChartSeries.Provider value={{ at }}>
        <LabelBox.Provider value={{ inner, outer, wedge }}>
          {draws && <Slices own={own} active={activeIndex} shape={shape} look={look} />}
          {draws && label !== false && <Names own={own} line={labelLine} draw={typeof label === "function" ? label : undefined} />}
          {children}
        </LabelBox.Provider>
      </ChartSeries.Provider>
    </ChartData.Provider>
  );
}

const itemsOf = (data: readonly Row[], { dataKey, nameKey, wedge, padding, least, fill, stroke, width, cells }: Look) =>
  slices(data.map((row) => amount(row, dataKey) ?? 0), wedge, data.length > 1 ? padding : 0, least).map((slice, i) => ({
    ...slice,
    name: String(data[i]![nameKey] ?? i),
    value: amount(data[i], dataKey) ?? 0,
    fill: colorOf(data[i], cells[i], fill),
    stroke: cells[i]?.stroke ?? stroke,
    width: cells[i]?.strokeWidth ?? width,
  }));

type Item = Slice & { name: string; value: number; fill: string; stroke?: string; width?: number };

const given = (item: Item, own: Look, index: number, payload: Row) => ({
  cx: 0,
  cy: 0,
  index,
  innerRadius: pack(own.inner),
  outerRadius: pack(own.outer),
  cornerRadius: own.corner,
  startAngle: item.start,
  endAngle: item.end,
  midAngle: item.middle,
  percent: item.percent,
  name: item.name,
  value: item.value,
  fill: item.fill,
  stroke: item.stroke,
  strokeWidth: item.width,
  payload,
});

interface SliceProps {
  key?: number;
  item: Item;
  own: Look;
  index: number;
  row: Row;
  shape?: PieProps["shape"];
}

const edged = ({ stroke, cells }: Look): boolean => lined(stroke) || cells.some((cell) => lined(cell.stroke));

const Plain = ({ item, own }: Pick<SliceProps, "item" | "own">) => <Slab innerRadius={pack(own.inner)} outerRadius={pack(own.outer)} cornerRadius={own.corner} startAngle={item.start} endAngle={item.end} fill={item.fill} stroke={item.stroke} strokeWidth={item.width} edged={edged(own)} />;

const Still = ({ item, own, index, row, shape }: SliceProps) => <svg class={`${MARK} recharts-layer recharts-pie-sector`}>{shape ? shape({ ...given(item, own, index, row), isActive: false }) : <Plain item={item} own={own} />}</svg>;

const Picked = ({ active, item, own, index, row, shape }: SliceProps & { active: number }) => (
  <svg class={`${MARK} recharts-layer recharts-pie-sector`}>
    <g visibility={active === index ? "hidden" : undefined}>{shape ? shape({ ...given(item, own, index, row), isActive: false }) : <Plain item={item} own={own} />}</g>
    <g visibility={active === index ? undefined : "hidden"}>{shape ? shape({ ...given(item, own, index, row), isActive: true }) : <Plain item={item} own={own} />}</g>
  </svg>
);

function Slices({ own, active, shape, look }: { own: Look; active?: number; shape?: PieProps["shape"]; look?: string }) {
  const { data } = $use(ChartData);
  const items = $derived(itemsOf(data, own));
  const place = `--from:${own.wedge.start};--delay:400ms`;
  const kind = `recharts-pie polar-cut z-10 polar-opens ${look ?? ""}`;
  return (
    <div class="contents">
      {active === undefined ? (
        <Layer class={kind} style={place}>
          {items.map((item, i) => (
            <Still key={i} item={item} own={own} index={i} row={data[i]!} shape={shape} />
          ))}
        </Layer>
      ) : (
        <Layer class={kind} style={place}>
          {items.map((item, i) => (
            <Picked key={i} active={active} item={item} own={own} index={i} row={data[i]!} shape={shape} />
          ))}
        </Layer>
      )}
    </div>
  );
}

function Names({ own, line, draw }: { own: Look; line: boolean; draw?: (props: PieLabelProps) => JSX.Element }) {
  const { data } = $use(ChartData);
  const items = $derived(itemsOf(data, own));
  return (
    <Layer class="recharts-pie-labels polar-waits z-20" style="--delay:400ms">
      {items.map((item, i) => (
        <Name key={i} item={item} own={own} index={i} row={data[i]!} line={line} draw={draw} />
      ))}
    </Layer>
  );
}

const Name = ({ item, own, index, row, line, draw }: Omit<SliceProps, "shape"> & { line: boolean; draw?: (props: PieLabelProps) => JSX.Element }) => (
  <svg class={`${MARK} recharts-layer`} visibility={item.start === item.end ? "hidden" : undefined}>
    <g class="polar-spot" style={`--d:${lengthOf(own.outer)};${direction(item.middle)}`}>
      <line class="recharts-curve recharts-pie-label-line" x2={along(20, item.middle).x} y2={along(20, item.middle).y} stroke={line ? item.fill : "none"} />
    </g>
    <g class="polar-spot" style={`--d:${lengthOf(beyond(own.outer, 20))};${direction(item.middle)}`}>
      {draw ? (
        draw({ ...given(item, own, index, row), x: 0, y: 0, textAnchor: sideOf(item.middle) })
      ) : (
        <text class="recharts-text recharts-pie-label-text" text-anchor={sideOf(item.middle)} fill={item.fill}>{`${item.value}`}</text>
      )}
    </g>
  </svg>
);
