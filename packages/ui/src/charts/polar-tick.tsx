import { MARK, direction, levelOf, sideOf } from "../lib/chart/polar";

const DROP = { start: "0.71em", middle: "0.355em", end: "0em" } as const;

export interface PolarTickProps {
  x: number;
  y: number;
  index: number;
  value: string;
  textAnchor: "start" | "middle" | "end";
}

export type Format = (value: never, index: number) => string;

export const textOf = (format: Format | undefined, counted: boolean, value: string | number, index: number): string => (format ? (format as (value: string | number, index: number) => string)(counted ? Number(value) : String(value), index) : String(value));

export interface AroundProps {
  dataKey?: string;
  draw?: (props: PolarTickProps) => JSX.Element;
  format?: Format;
  counted: boolean;
  size: number;
  color: string;
}

export const Tick = ({ index, angle, text, place, draw, color }: { key?: number; index: number; angle: number; text: string; place: string; draw?: (props: PolarTickProps) => JSX.Element; color: string }) => (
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
