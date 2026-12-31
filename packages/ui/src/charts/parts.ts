import type { Key, Row } from "../lib/chart/layout";

export type Kind = "area" | "bar";

export interface Margin {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export type Radius = number | [number, number, number, number];

export interface Series extends Key {
  shape: Kind;
  name: string;
  color: string;
  dot: boolean;
}

export interface Parts {
  kind: Kind;
  margin: Required<Margin>;
  below: number;
  label?: string;
  told: boolean;
  labelKey?: string;
  series: Series[];
  drawn: number;
}

export const ChartParts = $context<Parts>();
export const ChartData = $context<{ data: readonly Row[] }>();
export const ChartPass = $context<{ draws: boolean }>();

export const ChartNames = $context<{ names: Record<string, string | undefined> }>({ names: {} });

export const nameOf = ({ label, series }: Parts, names: Record<string, string | undefined>): string => label ?? series.map(({ name }) => names[name] ?? name).join(", ");

export const keysOf = (series: readonly Series[]): Key[] => series.map(({ dataKey, stackId }) => ({ dataKey, stackId }));
