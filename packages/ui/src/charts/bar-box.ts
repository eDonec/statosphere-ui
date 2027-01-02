import type { Key, Row, Span } from "../lib/chart/layout";
import { percent } from "../lib/chart/place";
import { cornersOf } from "./corners";
import type { CellLook, Radius } from "./parts";

export interface BarShapeProps {
  index: number;
  value: number | null;
  payload: Row;
  x: string;
  y: string;
  width: string;
  height: string;
  radius: Radius;
  fill: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  class: string;
}

export interface BarsProps {
  at: number;
  keys: Key[];
  column: number;
  columns: number;
  cells: CellLook[];
  radius: Radius;
  fill: string;
  opacity?: number;
  stroke?: string;
  width?: number;
}

export type Box = Omit<BarShapeProps, "index" | "value" | "payload">;
type Look = Pick<Box, "radius" | "fill" | "fillOpacity" | "stroke" | "strokeWidth">;

export const barStyle = ({ size, most }: { size?: number; most?: number }): string => `${size === undefined ? "" : `--bar:${size}px;`}${most === undefined ? "" : `--most:${most}px;`}`;

const turn = (radius: Radius, less: boolean, upright: boolean): Radius => {
  if (typeof radius === "number" || !less) return radius;
  const [a, b, c, d] = radius;
  return upright ? [b, a, d, c] : [d, c, b, a];
};

export const boxesOf = (data: readonly Row[], spans: readonly Span[], look: Look, cells: readonly CellLook[], upright: boolean, empty: boolean): (Box & { i: number })[] =>
  spans.flatMap((span, i) => {
    if (!span || (span[0] === span[1] && !empty)) return [];
    const [from, till] = span;
    const less = till > from;
    const [start, size] = [percent(upright ? 1 - Math.max(from, till) : Math.min(from, till)), percent(Math.abs(from - till))];
    const own = cells[i];
    return [{
      i,
      x: upright ? start : "0",
      y: upright ? "0" : start,
      width: upright ? size : "100%",
      height: upright ? "100%" : size,
      radius: turn(look.radius, less, upright),
      fill: own?.fill ?? String(data[i]!.fill ?? look.fill),
      fillOpacity: own?.fillOpacity ?? look.fillOpacity,
      stroke: own?.stroke ?? look.stroke,
      strokeWidth: own?.strokeWidth ?? look.strokeWidth,
      class: `${upright ? "chart-grow-x" : "chart-grow-y"}${less ? " chart-less" : ""}`,
    }];
  });

export const lookOf = ({ radius, fillOpacity, stroke, strokeWidth }: Look): string =>
  `${cornersOf(radius)}${fillOpacity === undefined ? "" : `;fill-opacity:${fillOpacity}`}${stroke === undefined ? "" : `;stroke:${stroke}`}${strokeWidth === undefined ? "" : `;stroke-width:${strokeWidth}px`}`;
