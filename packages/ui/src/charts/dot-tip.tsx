import { type Key, type Row, type Scale, layout } from "../lib/chart/layout";
import { AxisMarks } from "./axis-marks";
import { baseOf } from "./axis-spots";
import { ChartData, ChartNames, ChartParts, halfOf, keysOf, nameOf } from "./parts";
import { Tip, type TipPlace, TipPlaces, type TipProps } from "./tip";

const placesOf = (data: readonly Row[], keys: readonly Key[], scale: Scale, lines: readonly number[]): TipPlace[] => {
  const { spans } = layout(data, keys, scale);
  return data.map((_, row) => ({
    values: lines.map((line) => {
      const span = spans[line]?.[row];
      return span ? Math.round(span[1] * 1e3) / 10 : null;
    }),
  }));
};

export function DotTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { data } = $use(ChartData);
  const { series, scale } = parts;
  const keys = keysOf(series);
  const lines = series.flatMap(({ dot }, line) => (dot ? line : []));
  const places = $derived(placesOf(data, keys, scale, lines));
  return (
    <TipPlaces.Provider value={{ count: data.length, places }}>
      <Tip half={halfOf(parts.kind)} mirrored={parts.mirrored} base={baseOf(parts)} way={parts.upright ? "upright" : "across"} label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset} marks={<AxisMarks cursor={cursor} />}>
        {children}
      </Tip>
    </TipPlaces.Provider>
  );
}
