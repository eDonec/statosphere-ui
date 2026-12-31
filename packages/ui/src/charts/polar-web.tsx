import { MARK, lengthOf, polygon } from "../lib/chart/polar";
import { scaled, sizeOf } from "../lib/chart/room";
import { Layer } from "./polar";
import type { NetProps } from "./polar-parts";

const netOf = (size: number, angles: readonly number[]): string =>
  polygon(
    angles.map(() => size),
    angles,
  );

export function Web({ stroke = "#ccc", strokeWidth, fill = "none", class: look = "", inner, outer, own, angles, lines, levels }: NetProps) {
  const line = stroke === "#ccc" ? "var(--border)" : stroke;
  const grown = scaled(own) ? "polar-scaled" : "";
  return (
    <Layer class="recharts-polar-grid polar-cut -z-1">
      <div class="recharts-polar-grid-concentric contents">
        {levels.map((level, i) => (
          <svg key={i} class={`${MARK} recharts-polar-grid-concentric-polygon ${look}`} stroke={line} stroke-width={strokeWidth} fill={fill}>
            <path class={grown} d={netOf(sizeOf(level, own), angles)} />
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
