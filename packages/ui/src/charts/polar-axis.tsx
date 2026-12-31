import type { Children } from "statosphere";
import type { Row } from "../lib/chart/layout";
import { MARK, between, direction, lengthOf } from "../lib/chart/polar";
import { marksOf, shareOn } from "../lib/chart/radar";
import type { Ends } from "../lib/chart/radial";
import { ChartData, ChartParts, ChartPass } from "./parts";
import { LabelBox, Layer } from "./polar";
import { PolarChart } from "./polar-parts";
import { type Format, type PolarTickProps, textOf } from "./polar-tick";
import { WebAround } from "./radar-around";
import { RingAround } from "./radial-around";

export type { PolarTickProps };

type Read = { type?: "category"; tickFormatter?: (value: string, index: number) => string } | { type: "number"; tickFormatter?: (value: number, index: number) => string };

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
  return parts.kind === "radial" ? <RingAround dataKey={dataKey} draw={typeof tick === "function" ? tick : undefined} format={read.tickFormatter} counted={read.type === "number"} size={tickSize} color={stroke} /> : <WebAround dataKey={dataKey} draw={typeof tick === "function" ? tick : undefined} format={read.tickFormatter} counted={read.type === "number"} size={tickSize} color={stroke} />;
}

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
