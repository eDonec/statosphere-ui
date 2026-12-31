import type { Children } from "statosphere";
import { type CurveType, SIZE, curve } from "../lib/chart/curve";
import { type Key, layout } from "../lib/chart/layout";
import { DrawnDots, type LineDotProps } from "./line-dot";
import { percent } from "../lib/chart/place";
import { Dots } from "./line-dots";
import { Dot } from "./marks";
import { ChartData, ChartParts, ChartPass, ChartSeries, type Dotted, keysOf } from "./parts";

export type { LineDotProps };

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

export const activeOf = (dot: boolean | Dotted): Dotted | false => (typeof dot === "object" ? dot : dot && {});

export function Line({ dataKey, name = dataKey, type = "linear", stroke = "#3182bd", strokeWidth = 1, strokeOpacity, strokeDasharray, dot, activeDot = true, children }: LineProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const at = draws ? parts.drawn++ : parts.series.push({ shape: "line", dataKey, name, color: stroke, dot: activeOf(activeDot), cells: [] }) - 1;
  return (
    <ChartSeries.Provider value={{ at }}>
      {draws && <Stroke at={at} keys={keysOf(parts.series)} type={type} stroke={stroke} width={strokeWidth} opacity={strokeOpacity} dashes={strokeDasharray} lone={dot === false} />}
      {draws && dot !== false && typeof dot !== "function" && <Dots at={at} keys={keysOf(parts.series)} look={{ r: 3, fill: "#fff", stroke, strokeWidth, ...(typeof dot === "object" && dot) }} />}
      {draws && typeof dot === "function" && <DrawnDots at={at} keys={keysOf(parts.series)} draw={dot} />}
      {children}
    </ChartSeries.Provider>
  );
}

function Stroke({ at, keys, type, stroke, width, opacity, dashes, lone }: { at: number; keys: Key[]; type: CurveType; stroke: string; width: number; opacity?: number; dashes?: string; lone: boolean }) {
  const { data } = $use(ChartData);
  const { scale, mirrored } = $use(ChartParts);
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  return (
    <div class="contents" aria-hidden="true">
      <svg class={`chart-layer recharts-line z-4 ${mirrored ? "chart-unveil-back" : "chart-unveil"}`} viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none">
        <path class="recharts-curve recharts-line-curve chart-morph" fill="none" stroke={stroke} stroke-width={width} stroke-opacity={opacity} stroke-dasharray={dashes} vector-effect="non-scaling-stroke" d={curve(spans, type, false, mirrored)} />
      </svg>
      {lone && (
        <div class="chart-layer recharts-line-dots z-4" hidden={spans.length !== 1 || !spans[0]}>
          <svg class="absolute left-1/2 size-px overflow-visible" style={`top:${percent(spans[0]?.[1] ?? 0)}`}>
            <Dot class="recharts-line-dot" r={3} fill="#fff" stroke={stroke} strokeWidth={width} />
          </svg>
        </div>
      )}
    </div>
  );
}
