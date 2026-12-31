import { MARK, direction } from "../lib/chart/polar";
import { webOf } from "../lib/chart/radar";
import { type Room, scaled } from "../lib/chart/room";
import { Dot } from "./marks";
import { ChartData, ChartParts, ChartPass, type Dotted } from "./parts";
import { Layer } from "./polar";
import { PolarChart } from "./polar-parts";

export interface RadarProps {
  dataKey: string;
  name?: string;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  dot?: boolean | Dotted;
  activeDot?: boolean | Dotted;
  class?: string;
}

export function Radar({ dataKey, name = dataKey, fill = "#808080", fillOpacity, stroke, strokeWidth, dot = false, activeDot = true, class: look }: RadarProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  if (!draws) {
    parts.series.push({ shape: "radar", dataKey, name, color: stroke && stroke !== "none" ? stroke : fill, dot: activeDot === false ? false : { r: 4, ...(typeof activeDot === "object" && activeDot) }, cells: [] });
    return <></>;
  }
  return <Web dataKey={dataKey} fill={fill} opacity={fillOpacity} stroke={stroke} width={strokeWidth} dots={dot === false ? undefined : { r: 3, fill, fillOpacity, stroke, strokeWidth, ...(typeof dot === "object" && dot) }} look={look} />;
}

function Web({ dataKey, fill, opacity, stroke, width, dots, look }: { dataKey: string; fill: string; opacity?: number; stroke?: string; width?: number; dots?: Dotted; look?: string }) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { inner, outer, wedge } = $use(PolarChart);
  const room: Room = { inner, outer, wedge };
  const keys = series.map((one) => one.dataKey);
  const web = $derived(webOf(data, dataKey, keys, room));
  const spots = $derived(dots ? web.points : []);
  return (
    <Layer class={`recharts-radar polar-opens z-1 ${look ?? ""}`}>
      <svg class={MARK}>
        <path class={`recharts-polygon ${scaled(room) ? "polar-scaled" : "polar-grown"} chart-morph`} style="--grown:var(--open)" d={web.path} fill={fill} fill-opacity={opacity} stroke={stroke} stroke-width={width} />
      </svg>
      {spots.map((point, i) => (
        <svg key={i} class={`${MARK} recharts-radar-dots`} style="--moves:var(--open)">
          <g class="polar-spot" style={`--d:${point.far};${direction(point.angle)}`} visibility={point.empty ? "hidden" : undefined}>
            <Dot class="recharts-radar-dot" {...dots} />
          </g>
        </svg>
      ))}
    </Layer>
  );
}
