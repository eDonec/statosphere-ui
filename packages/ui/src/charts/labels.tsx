import { type Key, type Row, type Scale, layout } from "../lib/chart/layout";
import { along, percent } from "../lib/chart/place";
import { bandOf } from "./bar";
import { barStyle } from "./bar-box";
import { PolarLabels } from "./polar-labels";
import { ChartData, ChartParts, ChartPass, ChartSeries, keysOf } from "./parts";

export type LabelPosition = "top" | "bottom" | "left" | "right" | "center" | "insideTop" | "insideBottom" | "insideLeft" | "insideRight" | "insideStart" | "insideEnd" | "end" | "outside";

type Format = (value: string | number, index: number) => string | number | undefined;

export interface LabelListProps {
  dataKey?: string;
  position?: LabelPosition;
  offset?: number;
  formatter?: (value: string) => string | number | undefined;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  fontSize?: number;
  class?: string;
}

const LabelGiven = $context<{ format?: Format }>();

export function LabelList({ dataKey, position = "center", offset = 5, formatter, fill, fillOpacity, stroke, fontSize, class: look }: LabelListProps) {
  const { draws } = $use(ChartPass);
  const { kind, series } = $use(ChartParts);
  const { at } = $use(ChartSeries);
  return <LabelGiven.Provider value={{ format: formatter as Format | undefined }}>{draws && (kind === "pie" || kind === "radial") ? <PolarLabels at={at} dataKey={dataKey} position={position} offset={offset} format={formatter as Format | undefined} fill={fill} opacity={fillOpacity} stroke={stroke} size={fontSize} look={look} /> : draws && <Labels at={at} keys={keysOf(series)} dataKey={dataKey} position={position} offset={offset} fill={fill} opacity={fillOpacity} stroke={stroke} size={fontSize} look={look} />}</LabelGiven.Provider>;
}

const VERTICAL = { start: "0.71em", middle: "0.355em", end: "0em" } as const;

interface Place {
  at: number;
  keys: Key[];
  scale: Scale;
  bar: boolean;
  upright: boolean;
  mirrored: boolean;
  dataKey?: string;
  position: LabelPosition;
  offset: number;
  given: string | null;
  fills: string[];
  color: string;
}

const place = (data: readonly Row[], { at, keys, scale, bar, upright, mirrored, dataKey, position, offset, given, fills, color }: Place, format: Format | undefined) => {
  const points = data.length;
  const inside = position.startsWith("inside");
  const side = position.replace("inside", "").toLowerCase();
  const { spans, ends } = layout(data, keys, scale);
  return data.map((row, i) => {
    const [from, till] = spans[at]![i] ?? [0, 0];
    const less = till > from;
    const [start, end] = bar ? (upright ? [1 - from, 1 - till] : [till, from]) : [till, till];
    const middle = (start + end) / 2;
    const deep = upright || !bar || !less ? 1 : -1;
    const wide = upright && less ? -1 : 1;
    const level = side === "top" ? start : side === "bottom" ? end : middle;
    const beside = side === "left" ? start : side === "right" ? end : middle;
    const down = (side === "top" ? -1 : side === "bottom" ? 1 : 0) * (inside ? -1 : 1) * deep;
    const right = (side === "left" ? -1 : side === "right" ? 1 : 0) * (inside ? -1 : 1) * wide;
    const flat = bar ? 0 : along(i, points, 0, mirrored);
    const value = dataKey === undefined ? ends[at]![i] : row[dataKey];
    return {
      x: percent(!bar ? 0 : upright ? beside : side === "left" ? 0 : side === "right" ? 1 : 0.5),
      y: percent(!bar ? 0 : upright ? (side === "top" ? 0 : side === "bottom" ? 1 : 0.5) : level),
      left: percent(flat),
      top: percent(bar ? 0 : till),
      dx: right * offset,
      dy: down * offset,
      base: down === 0 ? VERTICAL.middle : down < 0 ? VERTICAL.end : VERTICAL.start,
      anchor: right === 0 ? "middle" : right < 0 ? "end" : "start",
      fill: given ?? (fills[i] || String((bar && row.fill) || color)),
      text: value === null || value === undefined || !spans[at]![i] ? "" : String(format ? (format(value as string | number, i) ?? "") : value),
    };
  });
};

function Labels({ at, keys, dataKey, position, offset, fill, opacity, stroke, size, look }: { at: number; keys: Key[]; dataKey?: string; position: LabelPosition; offset: number; fill?: string; opacity?: number; stroke?: string; size?: number; look?: string }) {
  const { data } = $use(ChartData);
  const { kind, upright, mirrored, scale, series } = $use(ChartParts);
  const { format } = $use(LabelGiven);
  const bar = kind === "bar";
  const points = $derived(data.length);
  const fills = series[at]!.cells.map((cell) => cell.fill ?? "");
  const color = bar ? series[at]!.color : "#808080";
  const spots = $derived(place(data, { at, keys, scale, bar, upright, mirrored, dataKey, position, offset, given: fill ?? null, fills, color }, format));
  return (
    <div class="chart-layer recharts-label-list z-20" style={bar ? `--points:${points};--columns:${bandOf(series, at).columns};--column:${bandOf(series, at).column};${barStyle(series[at]!)}` : undefined} aria-hidden="true">
      {spots.map((spot, i) => (
        <svg key={i} class={bar ? `${upright ? "chart-bar-side" : "chart-bar"} ${series[at]!.size === undefined ? "" : "chart-bar-sized"} chart-wait-bar` : "absolute size-px overflow-visible chart-wait-line"} style={{ "--at": mirrored ? points - 1 - i : i, left: bar ? undefined : spot.left, top: bar ? undefined : spot.top }}>
          <svg class="overflow-visible" x={spot.x} y={spot.y}>
            <text class={`recharts-text recharts-label ${look ?? ""}`} x={spot.dx} y={spot.dy} dy={spot.base} text-anchor={spot.anchor} fill={spot.fill} fill-opacity={opacity} stroke={stroke} font-size={size}>{spot.text}</text>
          </svg>
        </svg>
      ))}
    </div>
  );
}
