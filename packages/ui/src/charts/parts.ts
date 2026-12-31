import type { Key, Row, Scale } from "../lib/chart/layout";

export type Kind = "area" | "bar" | "line" | "pie" | "radar" | "radial";

export interface Margin {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export type Radius = number | [number, number, number, number];

export interface Dotted {
  r?: number;
  fill?: string;
  fillOpacity?: number;
  opacity?: number;
  stroke?: string;
  strokeWidth?: number;
}

export interface CellLook {
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
}

export interface Series extends Key {
  shape: Kind;
  name: string;
  color: string;
  dot: Dotted | false;
  cells: CellLook[];
  row?: Row;
  size?: number;
  most?: number;
}

export interface Parts {
  kind: Kind;
  upright: boolean;
  margin: Required<Margin>;
  left: number;
  right: number;
  above: number;
  below: number;
  label?: string;
  told: boolean;
  labelKey?: string;
  mirrored: boolean;
  scale: Scale;
  barSize?: number;
  series: Series[];
  entries?: Series[];
  drawn: number;
}

export const ChartParts = $context<Parts>();
export const ChartData = $context<{ data: readonly Row[] }>();
export const ChartPass = $context<{ draws: boolean }>();
export const ChartSeries = $context<{ at: number }>({ at: -1 });

export const ChartNames = $context<{ names: Record<string, string | undefined> }>({ names: {} });

export const nameOf = ({ label, series }: Parts, names: Record<string, string | undefined>): string => label ?? series.map(({ name }) => names[name] ?? name).join(", ");

export const keysOf = (series: readonly Series[]): Key[] => series.map(({ dataKey, stackId }) => ({ dataKey, stackId }));

export const halfOf = (kind: Kind): number => (kind === "bar" ? 0.5 : 0);
