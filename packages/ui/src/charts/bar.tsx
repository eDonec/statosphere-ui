import type { Children } from "statosphere";
import { layout } from "../lib/chart/layout";
import { type BarShapeProps, type BarsProps, barStyle, boxesOf, lookOf } from "./bar-box";
import { ShapedBars } from "./bar-shape";
import { type CellLook, ChartData, ChartParts, ChartPass, ChartSeries, type Radius, type Series, keysOf } from "./parts";

export type { BarShapeProps };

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
      {draws && !shape && <Bars at={at} keys={keysOf(parts.series)} {...bandOf(parts.series, at)} cells={parts.series[at]!.cells} radius={radius} fill={fill} opacity={fillOpacity} stroke={stroke} width={strokeWidth} />}
      {draws && shape && <ShapedBars at={at} keys={keysOf(parts.series)} {...bandOf(parts.series, at)} cells={parts.series[at]!.cells} radius={radius} fill={fill} opacity={fillOpacity} stroke={stroke} width={strokeWidth} shape={shape} />}
      {children}
    </ChartSeries.Provider>
  );
}

function Bars({ at, keys, column, columns, cells, radius, fill, opacity, stroke, width }: BarsProps) {
  const { data } = $use(ChartData);
  const { upright, mirrored, scale, series } = $use(ChartParts);
  const look = { radius, fill, fillOpacity: opacity, stroke, strokeWidth: width };
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  const boxes = $derived(boxesOf(data, spans, look, cells, upright, false));
  const kind = `recharts-bar-rectangle ${upright ? "chart-bar-side" : "chart-bar"} ${series[at]!.size === undefined ? "" : "chart-bar-sized"}`;
  return (
    <div class={`chart-layer recharts-bar z-3 ${spans.some(Boolean) ? "chart-known" : ""}`} style={`--points:${data.length};--columns:${columns};--column:${column};${barStyle(series[at]!)}`} aria-hidden="true">
      {boxes.map(({ i, ...box }) => (
        <svg key={i} class={kind} style={`--at:${mirrored ? data.length - 1 - i : i}`}>
          <rect class={`recharts-rectangle ${box.class}`} x={box.x} y={box.y} width={box.width} height={box.height} style={lookOf(box)} fill={box.fill} />
        </svg>
      ))}
    </div>
  );
}

export function Cell(look: CellLook & { key?: string | number }) {
  const { draws } = $use(ChartPass);
  const { series } = $use(ChartParts);
  const { at } = $use(ChartSeries);
  if (!draws) series[at]!.cells.push({ fill: look.fill, fillOpacity: look.fillOpacity, stroke: look.stroke, strokeWidth: look.strokeWidth });
  return <></>;
}
