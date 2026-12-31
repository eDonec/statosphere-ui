import { type CurveType, SIZE, curve } from "../lib/chart/curve";
import { type Key, layout } from "../lib/chart/layout";
import { ChartData, ChartParts, ChartPass, keysOf } from "./parts";

export interface AreaProps {
  dataKey: string;
  name?: string;
  type?: CurveType;
  stackId?: string | number;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  activeDot?: boolean;
}

export function Area({ dataKey, name = dataKey, type = "linear", stackId, fill = "#3182bd", fillOpacity = 0.6, stroke = "#3182bd", strokeWidth = 1, activeDot = true }: AreaProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  if (!draws) {
    parts.series.push({ shape: "area", dataKey, name, stackId, color: stroke === "none" ? fill : stroke, dot: activeDot });
    return <></>;
  }
  return <Shape at={parts.drawn++} keys={keysOf(parts.series)} type={type} fill={fill} opacity={fillOpacity} stroke={stroke} width={strokeWidth} />;
}

function Shape({ at, keys, type, fill, opacity, stroke, width }: { at: number; keys: Key[]; type: CurveType; fill: string; opacity: number; stroke: string; width: number }) {
  const { data } = $use(ChartData);
  const spans = $derived(layout(data, keys).spans[at]!);
  return (
    <svg class="chart-layer recharts-area z-1" viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none" aria-hidden="true">
      <path class="recharts-curve recharts-area-area" fill={fill} fill-opacity={opacity} d={curve(spans, type, true)} />
      <path class="recharts-curve recharts-area-curve" fill="none" stroke={stroke} stroke-width={width} vector-effect="non-scaling-stroke" d={curve(spans, type, false)} />
    </svg>
  );
}
