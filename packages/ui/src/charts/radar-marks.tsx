import { lengthOf } from "../lib/chart/polar";
import { ChartParts } from "./parts";
import { PolarChart } from "./polar-parts";

export function WebMarks({ cursor }: { cursor: boolean }) {
  const { series } = $use(ChartParts);
  const { inner, outer } = $use(PolarChart);
  const dots = series.flatMap(({ dot, color }) => (dot ? { r: dot.r ?? 4, fill: dot.fill ?? color, opacity: dot.fillOpacity ?? dot.opacity } : []));
  return (
    <svg class="polar-room polar-origin polar-turn pointer-events-none z-12">
      {cursor && <line class="recharts-tooltip-cursor polar-spoke" x2="1" stroke="var(--border)" style={`--i:${lengthOf(inner)};--o:${lengthOf(outer)}`} />}
      {dots.map(({ r, fill, opacity }, i) => (
        <g class="polar-spot" style={`--d:calc(var(--r) * var(--v${1 + 2 * i}) + var(--v${2 + 2 * i}) * 1px)`}>
          <circle class="recharts-dot recharts-active-dot forced-color-adjust-none" style={`r:calc(var(--v${1 + 2 * i}) * 0px + ${r}px)`} fill={fill} opacity={opacity} />
        </g>
      ))}
    </svg>
  );
}
