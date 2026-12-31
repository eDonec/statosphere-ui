import { MARK, type Reach, between, lengthOf, polygon, reach, spokes } from "../lib/chart/polar";
import { type Room, marksOf, scaled, shareOn, sizeOf } from "../lib/chart/radar";
import { linesOf } from "../lib/chart/radial";
import type { Row } from "../lib/chart/layout";
import { ChartData, ChartParts, ChartPass, keysOf } from "./parts";
import { Layer } from "./polar";
import { PolarChart } from "./polar-parts";

export interface PolarGridProps {
  gridType?: "polygon" | "circle";
  radialLines?: boolean;
  polarRadius?: readonly number[];
  polarAngles?: readonly number[];
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  class?: string;
}

export function PolarGrid(props: PolarGridProps) {
  const { draws } = $use(ChartPass);
  if (!draws) return <></>;
  return <Net {...props} />;
}

const levelsOf = (data: readonly Row[], keys: readonly string[], radial: boolean, { inner, outer }: Room): Reach[] => {
  if (radial) return data.map((_, i) => between(inner, outer, (i + 0.5) / data.length));
  const marks = marksOf(data, keys);
  return marks.map((mark) => between(inner, outer, shareOn(marks, mark)));
};

const netOf = (size: number, angles: readonly number[]): string =>
  polygon(
    angles.map(() => size),
    angles,
  );

function Net({ gridType = "polygon", radialLines = true, polarRadius, polarAngles, stroke = "#ccc", strokeWidth, fill = "none", class: look = "" }: PolarGridProps) {
  const { data } = $use(ChartData);
  const { kind, series } = $use(ChartParts);
  const { inner, outer, wedge, domain } = $use(PolarChart);
  const room: Room = { inner, outer, wedge };
  const keys = series.map((one) => one.dataKey);
  const stacks = keysOf(series);
  const line = stroke === "#ccc" ? "var(--border)" : stroke;
  const radial = kind === "radial";
  const angles = $derived(polarAngles ?? (radial ? linesOf(data, stacks, wedge, domain).map(({ angle }) => angle) : spokes(data.length, wedge)));
  const levels = $derived(polarRadius ? polarRadius.map((one) => reach(one, 0)) : levelsOf(data, keys, radial, room));
  const lines = $derived(radialLines ? angles : []);
  const own = { inner: { share: 0, px: 0 }, outer: polarRadius ? { share: 0, px: 0 } : outer };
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
