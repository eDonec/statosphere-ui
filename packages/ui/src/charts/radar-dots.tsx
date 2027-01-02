import { MARK, direction, lengthOf } from "../lib/chart/polar";
import { webOf } from "../lib/chart/radar";
import { Dot } from "./marks";
import { ChartData, ChartParts, type Dotted } from "./parts";
import { PolarChart } from "./polar-parts";

export function RadarDots({ dataKey, dots }: { dataKey: string; dots: Dotted }) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { inner, outer, wedge } = $use(PolarChart);
  const keys = series.map((one) => one.dataKey);
  const points = $derived(webOf(data, dataKey, keys, { inner, outer, wedge }).points);
  return (
    <div class="contents">
      {points.map((point, i) => (
        <svg key={i} class={`${MARK} recharts-radar-dots`} style="--moves:var(--open)">
          <g class="polar-spot" style={`--d:${lengthOf(point.reach)};${direction(point.angle)}`} visibility={point.empty ? "hidden" : undefined}>
            <Dot class="recharts-radar-dot" {...dots} />
          </g>
        </svg>
      ))}
    </div>
  );
}
