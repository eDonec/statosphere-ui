import { MARK, type Reach, lengthOf, polygon } from "../lib/chart/polar";
import { scaled, sizeOf } from "../lib/chart/room";
import { Layer } from "./polar";
import type { PolarGridProps } from "./polar-parts";

export type NetProps = Pick<PolarGridProps, "gridType" | "stroke" | "strokeWidth" | "fill" | "class"> & {
  inner: Reach;
  outer: Reach;
  own: { inner: Reach; outer: Reach };
  angles: readonly number[];
  lines: readonly number[];
  levels: readonly Reach[];
};

const netOf = (size: number, angles: readonly number[]): string =>
  polygon(
    angles.map(() => size),
    angles,
  );

export function Net({ gridType = "polygon", stroke = "#ccc", strokeWidth, fill = "none", class: look = "", inner, outer, own, angles, lines, levels }: NetProps) {
  const line = stroke === "#ccc" ? "var(--border)" : stroke;
  const kindOf = scaled(own) ? "polar-scaled" : "";
  return (
    <Layer class="recharts-polar-grid polar-cut -z-1">
      {gridType === "circle" ? (
        <div class="recharts-polar-grid-concentric contents">
          {levels.map((level, i) => (
            <svg key={i} class={`${MARK} recharts-polar-grid-concentric-circle ${look}`} stroke={line} stroke-width={strokeWidth} fill={fill}>
              <circle class="polar-circle" style={`--o:${lengthOf(level)}`} />
            </svg>
          ))}
        </div>
      ) : (
        <div class="recharts-polar-grid-concentric contents">
          {levels.map((level, i) => (
            <svg key={i} class={`${MARK} recharts-polar-grid-concentric-polygon ${look}`} stroke={line} stroke-width={strokeWidth} fill={fill}>
              <path class={kindOf} d={netOf(sizeOf(level, own), angles)} />
            </svg>
          ))}
        </div>
      )}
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
