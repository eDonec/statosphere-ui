import type { Children } from "statosphere";
import { type CurveType, SIZE, curve } from "../lib/chart/curve";
import { type Key, layout } from "../lib/chart/layout";
import { Dots, Lone, activeOf } from "./line";
import { ChartData, ChartParts, ChartPass, ChartSeries, type Dotted, keysOf } from "./parts";

export interface AreaProps {
  dataKey: string;
  name?: string;
  type?: CurveType;
  stackId?: string | number;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  dot?: boolean | Dotted;
  activeDot?: boolean | Dotted;
  children?: Children;
}

export function Area({ dataKey, name = dataKey, type = "linear", stackId, fill = "#3182bd", fillOpacity = 0.6, stroke = "#3182bd", strokeWidth = 1, dot = false, activeDot = true, children }: AreaProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const at = draws ? parts.drawn++ : parts.series.push({ shape: "area", dataKey, name, stackId, color: stroke === "none" ? fill : stroke, dot: activeOf(activeDot), cells: [] }) - 1;
  return (
    <ChartSeries.Provider value={{ at }}>
      {draws && <Shape at={at} keys={keysOf(parts.series)} type={type} fill={fill} opacity={fillOpacity} stroke={stroke} width={strokeWidth} />}
      {draws && dot !== false && <Dots covered at={at} keys={keysOf(parts.series)} look={{ r: 3, fill, stroke, strokeWidth, ...(typeof dot === "object" && dot) }} />}
      {draws && dot === false && <Lone at={at} keys={keysOf(parts.series)} look={{ r: 3, fill, stroke, strokeWidth }} />}
      {children}
    </ChartSeries.Provider>
  );
}

function Shape({ at, keys, type, fill, opacity, stroke, width }: { at: number; keys: Key[]; type: CurveType; fill: string; opacity: number; stroke: string; width: number }) {
  const { data } = $use(ChartData);
  const { scale, mirrored } = $use(ChartParts);
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  return (
    <svg class={`chart-layer recharts-area z-1 ${mirrored ? "chart-unveil-back" : "chart-unveil"}`} viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none" aria-hidden="true">
      <path class="recharts-curve recharts-area-area chart-morph" fill={fill} fill-opacity={opacity} d={curve(spans, type, true, mirrored)} />
      <path class="recharts-curve recharts-area-curve chart-morph" fill="none" stroke={stroke} stroke-width={width} vector-effect="non-scaling-stroke" d={curve(spans, type, false, mirrored)} />
    </svg>
  );
}
