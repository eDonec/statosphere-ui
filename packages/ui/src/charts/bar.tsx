import type { Children } from "statosphere";
import { type Key, type Row, layout } from "../lib/chart/layout";
import { percent } from "../lib/chart/place";
import { cornersOf } from "./corners";
import { type CellLook, ChartData, ChartParts, ChartPass, ChartSeries, type Radius, type Series, keysOf } from "./parts";

export interface BarShapeProps {
  index: number;
  value: number | null;
  payload: Row;
  x: string;
  y: string;
  width: string;
  height: string;
  radius: Radius;
  fill: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  class: string;
}

export interface BarProps {
  dataKey: string;
  name?: string;
  stackId?: string | number;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  radius?: Radius;
  barSize?: number;
  maxBarSize?: number;
  shape?: (props: BarShapeProps) => JSX.Element;
  children?: Children;
}

function columnsOf(series: readonly Series[]): string[] {
  const names = series.map(({ shape, stackId }, at) => (shape === "bar" ? (stackId === undefined ? `#${at}` : `=${stackId}`) : ""));
  return [...new Set([...names.filter((name) => name.startsWith("=")), ...names.filter(Boolean)])];
}

export const bandOf = (series: readonly Series[], at: number): { column: number; columns: number } => {
  const columns = columnsOf(series);
  const id = series[at]?.stackId;
  return { column: columns.indexOf(id === undefined ? `#${at}` : `=${id}`), columns: columns.length };
};

export function Bar({ dataKey, name = dataKey, stackId, fill = "#000", fillOpacity, stroke, strokeWidth, radius = 0, barSize, maxBarSize, shape, children }: BarProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const at = draws ? parts.drawn++ : parts.series.push({ shape: "bar", dataKey, name, stackId, color: fill, dot: false, cells: [], size: barSize ?? parts.barSize, most: maxBarSize }) - 1;
  return (
    <ChartSeries.Provider value={{ at }}>
      {draws && <Bars at={at} keys={keysOf(parts.series)} {...bandOf(parts.series, at)} cells={parts.series[at]!.cells} radius={radius} fill={fill} opacity={fillOpacity} stroke={stroke} width={strokeWidth} shape={shape} shaped={shape !== undefined} />}
      {children}
    </ChartSeries.Provider>
  );
}

export const barStyle = ({ size, most }: { size?: number; most?: number }): string => `${size === undefined ? "" : `--bar:${size}px;`}${most === undefined ? "" : `--most:${most}px;`}`;

const turn = (radius: Radius, less: boolean, upright: boolean): Radius => {
  if (typeof radius === "number" || !less) return radius;
  const [a, b, c, d] = radius;
  return upright ? [b, a, d, c] : [d, c, b, a];
};

function Bars({ at, keys, column, columns, cells, radius, fill, opacity, stroke, width, shape, shaped }: { at: number; keys: Key[]; column: number; columns: number; cells: CellLook[]; radius: Radius; fill: string; opacity?: number; stroke?: string; width?: number; shape?: BarProps["shape"]; shaped: boolean }) {
  const { data } = $use(ChartData);
  const { upright, mirrored, scale, series } = $use(ChartParts);
  const key = keys[at]!.dataKey;
  const points = $derived(data.length);
  const boxes = $derived(
    layout(data, keys, scale).spans[at]!.flatMap((span, i) => {
      if (!span || (span[0] === span[1] && !shaped)) return [];
      const [from, till] = span;
      const less = till > from;
      const [start, size] = [percent(upright ? 1 - Math.max(from, till) : Math.min(from, till)), percent(Math.abs(from - till))];
      const { fill: own, fillOpacity = opacity, stroke: edge = stroke, strokeWidth = width } = cells[i] ?? {};
      return [{
        i,
        x: upright ? start : "0",
        y: upright ? "0" : start,
        width: upright ? size : "100%",
        height: upright ? "100%" : size,
        radius: turn(radius, less, upright),
        fill: own ?? String(data[i]!.fill ?? fill),
        fillOpacity,
        stroke: edge,
        strokeWidth,
        class: `${upright ? "chart-grow-x" : "chart-grow-y"}${less ? " chart-less" : ""}`,
      }];
    }),
  );
  return (
    <div class="chart-layer recharts-bar z-3" style={`--points:${points};--columns:${columns};--column:${column};${barStyle(series[at]!)}`} aria-hidden="true">
      {boxes.map(({ i, ...box }) => (
        <Slot key={i} box={box} place={mirrored ? points - 1 - i : i} look={`${upright ? "chart-bar-side" : "chart-bar"} ${series[at]!.size === undefined ? "" : "chart-bar-sized"}`} shape={shape} index={i} value={Number(data[i]![key])} row={data[i]!} />
      ))}
    </div>
  );
}

type Box = Omit<BarShapeProps, "index" | "value" | "payload">;

function Slot({ box, place, look, shape, index, value, row }: { key?: number; box: Box; place: number; look: string; shape?: BarProps["shape"]; index: number; value: number; row: Row }) {
  return shape ? (
    <svg class={`recharts-bar-rectangle ${look}`} style={{ "--at": place }}>
      {shape({ index, value, payload: row, x: box.x, y: box.y, width: box.width, height: box.height, radius: box.radius, fill: box.fill, fillOpacity: box.fillOpacity, stroke: box.stroke, strokeWidth: box.strokeWidth, class: box.class })}
    </svg>
  ) : (
    <svg class={`recharts-bar-rectangle ${look}`} style={{ "--at": place }}>
      <rect class={`recharts-rectangle ${box.class}`} x={box.x} y={box.y} width={box.width} height={box.height} style={cornersOf(box.radius)} fill={box.fill} fill-opacity={box.fillOpacity} stroke={box.stroke} stroke-width={box.strokeWidth} />
    </svg>
  );
}

export function Cell(look: CellLook & { key?: string | number }) {
  const { draws } = $use(ChartPass);
  const { series } = $use(ChartParts);
  const { at } = $use(ChartSeries);
  if (!draws) series[at]!.cells.push({ fill: look.fill, fillOpacity: look.fillOpacity, stroke: look.stroke, strokeWidth: look.strokeWidth });
  return <></>;
}
