import { type Row, amount } from "../lib/chart/layout";
import { middleOf, zoneOf } from "../lib/chart/polar";
import { slices } from "../lib/chart/slices";
import type { Spot } from "../lib/chart/zone";
import { ChartData, ChartNames, ChartParts, nameOf } from "./parts";
import { PolarPane } from "./polar-pane";
import { type PieLook, PolarChart, type TipProps } from "./polar-parts";

const slicesOf = (rows: readonly Row[], { dataKey, wedge, padding, least, inner, outer }: Pick<PieLook, "dataKey" | "wedge" | "padding" | "least" | "inner" | "outer">, pie: number): Spot[] =>
  slices(
    rows.map((row) => amount(row, dataKey) ?? 0),
    wedge,
    rows.length > 1 ? padding : 0,
    least,
  ).map(({ start, end, middle }, row) => ({ pie, row, turn: middle, far: middleOf(inner, outer), zone: start === end ? [0, -1, 0, 0, 0, 0] : zoneOf(start, end, inner, outer), dots: [] }));

export function PieTip({ defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { pies } = $use(PolarChart);
  const chart = $use(ChartData);
  const fixed = pies.map(({ data }) => data ?? null);
  const looks = pies.map(({ dataKey, wedge, padding, least, inner, outer }) => ({ dataKey, wedge, padding, least, inner, outer }));
  const spots = $derived(looks.flatMap((look, i) => slicesOf(fixed[i] ?? chart.data, look, i)));
  return (
    <PolarPane kind="pie" spots={spots} label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset}>
      {children}
    </PolarPane>
  );
}
