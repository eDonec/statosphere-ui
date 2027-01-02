import { MARK, lengthOf } from "../lib/chart/polar";
import { Layer } from "./polar";
import type { NetProps } from "./polar-parts";

export function Rings({ stroke = "#ccc", strokeWidth, fill = "none", class: look = "", inner, outer, lines, levels }: NetProps) {
  const line = stroke === "#ccc" ? "var(--border)" : stroke;
  return (
    <Layer class="recharts-polar-grid polar-cut -z-1">
      <div class="recharts-polar-grid-concentric contents">
        {levels.map((level, i) => (
          <svg key={i} class={`${MARK} recharts-polar-grid-concentric-circle ${look}`} stroke={line} stroke-width={strokeWidth} fill={fill}>
            <circle class="polar-circle" style={`--o:${lengthOf(level)}`} />
          </svg>
        ))}
      </div>
      <div class="contents">
        {lines.map((angle, i) => (
          <svg key={i} class={`${MARK} recharts-polar-grid-angle ${look}`} stroke={line} stroke-width={strokeWidth}>
            <line class="polar-spoke" x2="1" style={`--turn:${angle};--i:${lengthOf(inner)};--o:${lengthOf(outer)}`} />
          </svg>
        ))}
      </div>
    </Layer>
  );
}
