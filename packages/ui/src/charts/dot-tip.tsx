import { type Key, type Row, type Scale, layout } from "../lib/chart/layout";
import { percent } from "../lib/chart/place";
import { AxisMarks } from "./axis-marks";
import { middleOf, spotsOf } from "./axis-spots";
import { ChartData, ChartNames, ChartParts, halfOf, keysOf, nameOf } from "./parts";
import { Tip, type TipProps } from "./tip";

const endsOf = (data: readonly Row[], keys: readonly Key[], scale: Scale, lines: readonly number[]): string[] => {
  const { spans } = layout(data, keys, scale);
  return data.map((_, row) =>
    lines
      .map((line, i) => {
        const span = spans[line]?.[row];
        return span ? `;--p${i}:${percent(span[1])}` : `;--s${i}:hidden`;
      })
      .join(""),
  );
};

export function DotTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { data } = $use(ChartData);
  const { mirrored, series, scale } = parts;
  const half = halfOf(parts.kind);
  const rest = middleOf(parts);
  const keys = keysOf(series);
  const lines = series.flatMap(({ dot }, line) => (dot ? line : []));
  const ends = $derived(endsOf(data, keys, scale, lines));
  const spots = $derived(spotsOf(data, half, mirrored, rest, (row) => ends[row]!));
  return (
    <Tip spots={spots} way={parts.upright ? "upright" : "across"} label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset} marks={<AxisMarks cursor={cursor} />}>
      {children}
    </Tip>
  );
}
