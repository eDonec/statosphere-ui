import type { Children } from "statosphere";
import { type Row } from "../lib/chart/layout";
import { MARK, between, beyond, direction, lengthOf, levelOf, sideOf, spokes } from "../lib/chart/polar";
import { marksOf, shareOn } from "../lib/chart/radar";
import { type Ends, linesOf } from "../lib/chart/radial";
import { ChartData, ChartParts, ChartPass, keysOf } from "./parts";
import { LabelBox, Layer } from "./polar";
import { PolarChart } from "./polar-parts";

const DROP = { start: "0.71em", middle: "0.355em", end: "0em" } as const;

export interface PolarTickProps {
  x: number;
  y: number;
  index: number;
  value: string;
  textAnchor: "start" | "middle" | "end";
}

type Read = { type?: "category"; tickFormatter?: (value: string, index: number) => string } | { type: "number"; tickFormatter?: (value: number, index: number) => string };
type Format = (value: never, index: number) => string;

const textOf = (format: Format | undefined, counted: boolean, value: string | number, index: number): string => (format ? (format as (value: string | number, index: number) => string)(counted ? Number(value) : String(value), index) : String(value));

const fit = (fits: boolean, axis: string): void => {
  if (!fits) throw new Error(`${axis}: in a RadarChart the angle axis has type="category" and the radius axis type="number". In a RadialBarChart it is the other way round.`);
};

export type PolarAngleAxisProps = Read & {
  dataKey?: string;
  domain?: Ends;
  tick?: boolean | ((props: PolarTickProps) => JSX.Element);
  tickSize?: number;
  tickLine?: boolean;
  axisLine?: boolean;
  stroke?: string;
};

export function PolarAngleAxis({ dataKey, domain, tick = true, tickSize = 8, stroke = "var(--muted-foreground)", ...read }: PolarAngleAxisProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const polar = $use(PolarChart);
  if (!draws) {
    fit(read.type === undefined || (read.type === "number") === (parts.kind === "radial"), "PolarAngleAxis");
    if (dataKey !== undefined) parts.labelKey = dataKey;
    if (domain) polar.domain = domain;
    return <></>;
  }
  if (tick === false) return <></>;
  return <Around dataKey={dataKey} draw={typeof tick === "function" ? tick : undefined} format={read.tickFormatter} counted={read.type === "number"} size={tickSize} color={stroke} />;
}

function Around({ dataKey, draw, format, counted, size, color }: { dataKey?: string; draw?: (props: PolarTickProps) => JSX.Element; format?: Format; counted: boolean; size: number; color: string }) {
  const { data } = $use(ChartData);
  const { kind, series } = $use(ChartParts);
  const { outer, wedge, domain } = $use(PolarChart);
  const keys = keysOf(series);
  const place = `--d:${lengthOf(beyond(outer, size))}`;
  const ticks = $derived(
    kind === "radial" ? linesOf(data, keys, wedge, domain).filter(({ angle }, i) => i === 0 || Math.abs(angle - wedge.start) < 360).map(({ value, angle }, i) => ({ angle, text: draw ? String(value) : textOf(format, counted, value, i) })) : spokes(data.length, wedge).map((angle, i) => {
          const value = dataKey === undefined ? i : ((data[i]![dataKey] as string | number | undefined) ?? "");
          return { angle, text: draw ? String(value) : textOf(format, counted, value, i) };
        }),
  );
  return (
    <Layer class="recharts-polar-angle-axis z-15">
      {ticks.map((tick, i) => (
        <Tick key={i} index={i} angle={tick.angle} text={tick.text} place={place} draw={draw} color={color} />
      ))}
    </Layer>
  );
}

const Tick = ({ index, angle, text, place, draw, color }: { key?: number; index: number; angle: number; text: string; place: string; draw?: (props: PolarTickProps) => JSX.Element; color: string }) => (
  <svg class={`${MARK} recharts-layer recharts-polar-angle-axis-tick`}>
    <g class="polar-spot" style={`${place};${direction(angle)}`}>
      {draw ? (
        draw({ x: 0, y: 0, index, value: text, textAnchor: sideOf(angle) })
      ) : (
        <text class="recharts-text recharts-polar-angle-axis-tick-value" text-anchor={sideOf(angle)} dy={DROP[levelOf(angle)]} fill={color}>{text}</text>
      )}
    </g>
  </svg>
);

export type PolarRadiusAxisProps = Read & {
  dataKey?: string;
  angle?: number;
  orientation?: "left" | "middle" | "right";
  tick?: boolean;
  tickCount?: number;
  tickLine?: boolean;
  axisLine?: boolean;
  stroke?: string;
  children?: Children;
};

export function PolarRadiusAxis({ dataKey, angle = 0, orientation = "right", tick = true, tickCount = 5, axisLine = true, stroke = "#ccc", children, ...read }: PolarRadiusAxisProps) {
  const { draws } = $use(ChartPass);
  const { inner, outer } = $use(PolarChart);
  const { kind } = $use(ChartParts);
  fit(read.type === undefined || (read.type === "category") === (kind === "radial"), "PolarRadiusAxis");
  return (
    <LabelBox.Provider value={{ inner, outer, wedge: { start: angle, end: angle } }}>
      {draws && (tick || axisLine) && <Along dataKey={dataKey} angle={angle} side={orientation === "left" ? "end" : orientation === "right" ? "start" : "middle"} tick={tick} count={tickCount} format={read.tickFormatter} counted={read.type === "number"} line={axisLine} color={stroke} />}
      {children}
    </LabelBox.Provider>
  );
}

function Along({ dataKey, angle, side, tick, count, format, counted, line, color }: { dataKey?: string; angle: number; side: "start" | "middle" | "end"; tick: boolean; count: number; format?: Format; counted: boolean; line: boolean; color: string }) {
  const { data } = $use(ChartData);
  const { kind, series } = $use(ChartParts);
  const { inner, outer } = $use(PolarChart);
  const keys = series.map((one) => one.dataKey);
  const ticks = $derived((tick ? levelled(data, keys, count, kind === "radial", dataKey) : []).map(({ share, value }, i) => ({ text: textOf(format, counted, value, i), place: `--d:${lengthOf(between(inner, outer, share))};${direction(angle)}` })));
  return (
    <Layer class="recharts-polar-radius-axis z-15">
      <svg class={MARK}>
        <line class="recharts-polar-radius-axis-line polar-spoke" x2="1" stroke={line ? (color === "#ccc" ? "var(--border)" : color) : "none"} style={`--turn:${angle};--i:${lengthOf(inner)};--o:${lengthOf(outer)}`} />
      </svg>
      {ticks.map((one, i) => (
        <svg key={i} class={`${MARK} recharts-layer recharts-polar-radius-axis-tick`}>
          <g class="polar-spot" style={one.place}>
            <text class="recharts-text recharts-polar-radius-axis-tick-value" transform={`rotate(${90 - angle})`} text-anchor={side} fill={color === "#ccc" ? "var(--muted-foreground)" : color}>{one.text}</text>
          </g>
        </svg>
      ))}
    </Layer>
  );
}

const levelled = (data: readonly Row[], keys: readonly string[], count: number, radial: boolean, dataKey: string | undefined): { share: number; value: string | number }[] => {
  if (radial) return data.map((row, i) => ({ share: (i + 0.5) / data.length, value: dataKey === undefined ? i : ((row[dataKey] as string | number | undefined) ?? "") }));
  const marks = marksOf(data, keys.length || dataKey === undefined ? keys : [dataKey], count);
  return marks.map((mark) => ({ share: shareOn(marks, mark), value: mark }));
};
