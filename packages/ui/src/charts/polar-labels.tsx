import { MARK, type Reach, type Wedge, between, beyond, direction, lengthOf, resolve, sideOf } from "../lib/chart/polar";
import { rings } from "../lib/chart/rings";
import { arcPath } from "../lib/chart/sector";
import { slices } from "../lib/chart/slices";
import { columnsOf, turnsOf } from "../lib/chart/radial";
import { NOMINAL } from "../lib/chart/room";
import type { Row } from "../lib/chart/layout";
import { amount } from "../lib/chart/place";
import { ChartData, ChartParts, keysOf } from "./parts";
import { Layer } from "./polar";
import { PolarChart } from "./polar-parts";

export interface PolarLabelsProps {
  at: number;
  dataKey?: string;
  position: string;
  offset: number;
  format?: (value: string | number, index: number) => string | number | undefined;
  fill?: string;
  opacity?: number;
  stroke?: string;
  size?: number;
  look?: string;
}

interface Seat extends Wedge {
  inner: Reach;
  outer: Reach;
}

const curved = ({ inner, outer, start, end }: Seat, position: string, offset: number): string => {
  const sign = end >= start ? 1 : -1;
  const angle = position === "insideStart" ? start + sign * offset : position === "insideEnd" ? end - sign * offset : end + sign * offset;
  const onward = position === "insideEnd" ? sign < 0 : sign > 0;
  return arcPath(resolve(between(inner, outer, 0.5), NOMINAL), { start: angle, end: angle + (onward ? 359 : -359) });
};

export function PolarLabels({ at, dataKey, position, offset, format, fill, opacity, stroke, size, look = "" }: PolarLabelsProps) {
  const id = $id();
  const { data } = $use(ChartData);
  const { kind, series } = $use(ChartParts);
  const { inner, outer, wedge, gap, size: thick, domain, pies } = $use(PolarChart);
  const keys = keysOf(series);
  const pie = pies.find((one) => one.at === at);
  const { columns, column } = columnsOf(keys);
  const key = dataKey ?? series[at]!.dataKey;
  const bent = kind === "radial" && ["insideStart", "insideEnd", "end"].includes(position);
  const seats = $derived(
    pie
      ? slices(data.map((row) => amount(row, pie.dataKey) ?? 0), pie.wedge, data.length > 1 ? pie.padding : 0, pie.least).map(({ start, end }): Seat => ({ start, end, inner: pie.inner, outer: pie.outer }))
      : turnsOf(data, keys, wedge, domain)[at]!.map((turn, i): Seat => ({ ...turn, ...rings(data.length, columns, inner, outer, gap, thick)[column[at]!]![i]! })),
  );
  const texts = $derived(data.map((row: Row, i) => String((format ? format(row[key] as string, i) : row[key]) ?? "")));
  const paint = fill ?? "var(--muted-foreground)";
  const place = pie ? "--delay:400ms" : "";
  return bent ? (
    <Layer class="recharts-label-list polar-waits z-20" style={place}>
      {seats.map((seat, i) => (
        <svg key={i} class={MARK}>
          <defs>
            <path id={`${id}-${i}`} d={curved(seat, position, offset)} />
          </defs>
          <text class={`recharts-radial-bar-label ${look}`} dominant-baseline="central" fill={paint} fill-opacity={opacity} stroke={stroke} font-size={size}>
            <textPath href={`#${id}-${i}`}>{texts[i]}</textPath>
          </text>
        </svg>
      ))}
    </Layer>
  ) : (
    <Layer class="recharts-label-list polar-waits z-20" style={place}>
      {seats.map((seat, i) => (
        <svg key={i} class={MARK}>
          <g class="polar-spot" style={`--d:${lengthOf(position === "outside" ? beyond(seat.outer, offset) : between(seat.inner, seat.outer, 0.5))};${direction((seat.start + seat.end) / 2)}`}>
            <text class={`recharts-text recharts-label ${look}`} dy="0.355em" text-anchor={position === "outside" ? sideOf((seat.start + seat.end) / 2) : "middle"} fill={paint} fill-opacity={opacity} stroke={stroke} font-size={size}>{texts[i]}</text>
          </g>
        </svg>
      ))}
    </Layer>
  );
}
