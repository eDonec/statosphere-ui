import type { Row } from "../lib/chart/layout";
import { type Reach, type Wedge, between, middleOf, zoneOf } from "../lib/chart/polar";
import { turnsOf } from "../lib/chart/radial";
import type { Spot } from "../lib/chart/zone";
import { ChartData, ChartNames, ChartParts, keysOf, nameOf } from "./parts";
import { PolarPane } from "./polar-pane";
import { PolarChart, type TipProps } from "./polar-parts";

const ringsOf = (rows: readonly Row[], turns: readonly Wedge[] | undefined, inner: Reach, outer: Reach, wedge: Wedge): Spot[] =>
  rows.map((_, row) => {
    const [low, high] = [between(inner, outer, row / rows.length), between(inner, outer, (row + 1) / rows.length)];
    return { pie: 0, row, turn: (wedge.start + (turns?.[row]?.end ?? wedge.start)) / 2, far: middleOf(low, high), zone: zoneOf(wedge.start, wedge.end, low, high), dots: [] };
  });

export function RingTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { inner, outer, wedge, domain } = $use(PolarChart);
  const { data } = $use(ChartData);
  const keys = keysOf(parts.series);
  const spots = $derived(ringsOf(data, turnsOf(data, keys, wedge, domain)[0], inner, outer, wedge));
  return (
    <PolarPane kind="radial" spots={spots} cursor={cursor} label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset}>
      {children}
    </PolarPane>
  );
}
