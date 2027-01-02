import type { Row } from "../lib/chart/layout";
import { amount } from "../lib/chart/place";
import { MIDDLE, beyond, middleOf, zoneOf } from "../lib/chart/polar";
import { slices } from "../lib/chart/slices";
import { ChartData, ChartNames, ChartParts, nameOf } from "./parts";
import { PieTold } from "./pie-told";
import { type PieLook, PolarChart } from "./polar-parts";
import { Tip, type TipPlace, TipPlaces, type TipProps } from "./tip";

const slicesOf = (rows: readonly Row[], { dataKey, wedge, padding, least, inner, outer }: Pick<PieLook, "dataKey" | "wedge" | "padding" | "least" | "inner" | "outer">): TipPlace[] =>
  slices(
    rows.map((row) => amount(row, dataKey) ?? 0),
    wedge,
    rows.length > 1 ? padding : 0,
    least,
  ).map(({ start, end, middle }) => ({ values: [middle, ...middleOf(inner, outer)], zone: start === end ? [0, -1, 0, 0, 0, 0] : zoneOf(start, end, beyond(inner, -0.001), outer) }));

export function PieTip({ defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { pies } = $use(PolarChart);
  const chart = $use(ChartData);
  const fixed = pies.map(({ data }) => data ?? null);
  const looks = pies.map(({ dataKey, wedge, padding, least, inner, outer }) => ({ dataKey, wedge, padding, least, inner, outer }));
  const places = $derived(looks.flatMap((look, i) => slicesOf(fixed[i] ?? chart.data, look)));
  return (
    <TipPlaces.Provider value={{ count: places.length, places }}>
      <Tip base={MIDDLE} way="pie" label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset}>
        {pies.map((pie, i) => (
          <PieTold data={pie.data} at={pie.at} nameKey={pie.nameKey} before={pies.length > 1 ? pies.slice(0, i).map((one) => one.data ?? null) : undefined}>
            {children}
          </PieTold>
        ))}
      </Tip>
    </TipPlaces.Provider>
  );
}
