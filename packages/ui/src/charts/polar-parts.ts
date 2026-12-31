import type { Children } from "statosphere";
import type { Row } from "../lib/chart/layout";
import type { Reach, Wedge } from "../lib/chart/polar";

export interface PieLook {
  at: number;
  data?: readonly Row[];
  dataKey: string;
  nameKey: string;
  inner: Reach;
  outer: Reach;
  wedge: Wedge;
  padding: number;
  least: number;
}

export interface RingLook {
  size?: number;
}

export interface Polar {
  wedge: Wedge;
  inner: Reach;
  outer: Reach;
  gap: number;
  size?: number;
  domain?: readonly [number | "auto", number | "auto"];
  pies: PieLook[];
  rings: RingLook[];
}

export const PolarChart = $context<Polar>();

export interface TipProps {
  cursor: boolean;
  defaultIndex?: number;
  offset: number;
  children: Children;
}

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
