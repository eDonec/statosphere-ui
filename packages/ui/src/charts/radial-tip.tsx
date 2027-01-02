import type { Row } from "../lib/chart/layout";
import { MIDDLE, type Reach, type Wedge, between, middleOf, zoneOf } from "../lib/chart/polar";
import { turnsOf } from "../lib/chart/radial";
import { ChartData, ChartNames, ChartParts, keysOf, nameOf } from "./parts";
import { PolarChart } from "./polar-parts";
import { Tip, type TipPlace, TipPlaces, type TipProps } from "./tip";

const ringsOf = (rows: readonly Row[], turns: readonly Wedge[] | undefined, inner: Reach, outer: Reach, wedge: Wedge): TipPlace[] =>
  rows.map((_, row) => {
    const [low, high] = [between(inner, outer, row / rows.length), between(inner, outer, (row + 1) / rows.length)];
    return { values: [(wedge.start + (turns?.[row]?.end ?? wedge.start)) / 2, ...middleOf(low, high)], zone: zoneOf(wedge.start, wedge.end, low, high) };
  });

export function RingTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { inner, outer, wedge, domain } = $use(PolarChart);
  const { data } = $use(ChartData);
  const keys = keysOf(parts.series);
  const places = $derived(ringsOf(data, turnsOf(data, keys, wedge, domain)[0], inner, outer, wedge));
  const marks = cursor && (
    <svg class="polar-room polar-origin pointer-events-none z-12">
      <circle class="recharts-tooltip-cursor polar-edge" pathLength="360" stroke="var(--border)" style={`--e:var(--d);--a:${wedge.start};--b:${wedge.end};--from:${wedge.start}`} />
    </svg>
  );
  return (
    <TipPlaces.Provider value={{ count: places.length, places }}>
      <Tip base={MIDDLE} way="radial" label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset} marks={marks}>
        {children}
      </Tip>
    </TipPlaces.Provider>
  );
}
