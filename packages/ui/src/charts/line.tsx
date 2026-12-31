import type { Children } from "statosphere";
import { type CurveType, SIZE, curve } from "../lib/chart/curve";
import { type Key, type Row, layout } from "../lib/chart/layout";
import { along, percent } from "../lib/chart/place";
import { Dot } from "./marks";
import { ChartData, ChartParts, ChartPass, ChartSeries, type Dotted, keysOf } from "./parts";

export interface LineDotProps {
  cx: number;
  cy: number;
  index: number;
  value: number | null;
  payload: Row;
}

export interface LineProps {
  dataKey: string;
  name?: string;
  type?: CurveType;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  strokeDasharray?: string;
  dot?: boolean | Dotted | ((props: LineDotProps) => JSX.Element);
  activeDot?: boolean | Dotted;
  children?: Children;
}

type Draw = (props: LineDotProps) => JSX.Element;

export const activeOf = (dot: boolean | Dotted): Dotted | false => (typeof dot === "object" ? dot : dot && {});

export function Line({ dataKey, name = dataKey, type = "linear", stroke = "#3182bd", strokeWidth = 1, strokeOpacity, strokeDasharray, dot, activeDot = true, children }: LineProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const at = draws ? parts.drawn++ : parts.series.push({ shape: "line", dataKey, name, color: stroke, dot: activeOf(activeDot), cells: [] }) - 1;
  return (
    <ChartSeries.Provider value={{ at }}>
      {draws && <Stroke at={at} keys={keysOf(parts.series)} type={type} stroke={stroke} width={strokeWidth} opacity={strokeOpacity} dashes={strokeDasharray} />}
      {draws && dot !== false && <Dots at={at} keys={keysOf(parts.series)} look={{ r: 3, fill: "#fff", stroke, strokeWidth, ...(typeof dot === "object" && dot) }} draw={typeof dot === "function" ? dot : undefined} />}
      {draws && dot === false && <Lone at={at} keys={keysOf(parts.series)} look={{ r: 3, fill: "#fff", stroke, strokeWidth }} />}
      {children}
    </ChartSeries.Provider>
  );
}

function Stroke({ at, keys, type, stroke, width, opacity, dashes }: { at: number; keys: Key[]; type: CurveType; stroke: string; width: number; opacity?: number; dashes?: string }) {
  const { data } = $use(ChartData);
  const { scale, mirrored } = $use(ChartParts);
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  return (
    <svg class={`chart-layer recharts-line z-4 ${mirrored ? "chart-unveil-back" : "chart-unveil"}`} viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none" aria-hidden="true">
      <path class="recharts-curve recharts-line-curve chart-morph" fill="none" stroke={stroke} stroke-width={width} stroke-opacity={opacity} stroke-dasharray={dashes} vector-effect="non-scaling-stroke" d={curve(spans, type, false, mirrored)} />
    </svg>
  );
}

export function Dots({ at, keys, look, draw, covered = false }: { at: number; keys: Key[]; look: Dotted; draw?: Draw; covered?: boolean }) {
  const { data } = $use(ChartData);
  const { scale, mirrored } = $use(ChartParts);
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  const key = keys[at]!.dataKey;
  return (
    <div class={`chart-layer recharts-line-dots z-4 ${covered ? (mirrored ? "chart-unveil-back" : "chart-unveil") : ""}`} aria-hidden="true">
      {data.map((row, i) => (
        <Place key={i} left={percent(along(i, data.length, 0, mirrored))} top={percent(spans[i]?.[1] ?? 0)} empty={!spans[i]} look={look} draw={draw} index={i} value={Number(row[key])} row={row} />
      ))}
    </div>
  );
}

export function Lone({ at, keys, look }: { at: number; keys: Key[]; look: Dotted }) {
  const { data } = $use(ChartData);
  const { scale } = $use(ChartParts);
  const end = $derived(data.length === 1 ? (layout(data, keys, scale).spans[at]![0]?.[1] ?? null) : null);
  return (
    <div class="chart-layer recharts-line-dots z-4" hidden={end === null} aria-hidden="true">
      <svg class="absolute left-1/2 size-px overflow-visible" style={{ top: percent(end ?? 0) }}>
        <Dot class="recharts-line-dot" {...look} />
      </svg>
    </div>
  );
}

function Place({ left, top, empty, look, draw, index, value, row }: { key?: number; left: string; top: string; empty: boolean; look: Dotted; draw?: Draw; index: number; value: number; row: Row }) {
  return draw ? (
    <svg class="absolute size-px overflow-visible chart-move" style={{ left, top }} hidden={empty}>
      {draw({ cx: 0, cy: 0, index, value, payload: row })}
    </svg>
  ) : (
    <svg class="absolute size-px overflow-visible chart-move" style={{ left, top }} hidden={empty}>
      <Dot class="recharts-line-dot" {...look} />
    </svg>
  );
}
