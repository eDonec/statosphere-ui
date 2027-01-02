import type { Children } from "statosphere";
import { type CurveType, SIZE, curve } from "../lib/chart/curve";
import { type Key, layout } from "../lib/chart/layout";
import { percent } from "../lib/chart/place";
import { activeOf } from "./line";
import { Dots } from "./line-dots";
import { Dot } from "./marks";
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
      {draws && <Shape at={at} keys={keysOf(parts.series)} type={type} fill={fill} opacity={fillOpacity} stroke={stroke} width={strokeWidth} lone={dot === false} />}
      {draws && dot !== false && <Dots covered at={at} keys={keysOf(parts.series)} look={{ r: 3, fill, stroke, strokeWidth, ...(typeof dot === "object" && dot) }} />}
      {children}
    </ChartSeries.Provider>
  );
}

function Shape({ at, keys, type, fill, opacity, stroke, width, lone }: { at: number; keys: Key[]; type: CurveType; fill: string; opacity: number; stroke: string; width: number; lone: boolean }) {
  const { data } = $use(ChartData);
  const { scale, mirrored } = $use(ChartParts);
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  return (
    <div class="contents" aria-hidden="true">
      <svg class={`chart-layer recharts-area z-1 ${mirrored ? "chart-unveil-back" : "chart-unveil"}`} viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none">
        <path class="recharts-curve recharts-area-area chart-morph" fill={fill} fill-opacity={opacity} d={curve(spans, type, true, mirrored)} />
        <path class="recharts-curve recharts-area-curve chart-morph" fill="none" stroke={stroke} stroke-width={width} vector-effect="non-scaling-stroke" d={curve(spans, type, false, mirrored)} />
      </svg>
      {lone && (
        <div class="chart-layer recharts-line-dots z-4" hidden={spans.length !== 1 || !spans[0]}>
          <svg class="absolute left-1/2 size-px overflow-visible" style={`top:${percent(spans[0]?.[1] ?? 0)}`}>
            <Dot class="recharts-line-dot" r={3} fill={fill} stroke={stroke} strokeWidth={width} />
          </svg>
        </div>
      )}
    </div>
  );
}
