import { type Key, type Row, layout } from "../lib/chart/layout";
import { along, percent } from "../lib/chart/place";
import { ChartData, ChartParts } from "./parts";

export interface LineDotProps {
  cx: number;
  cy: number;
  index: number;
  value: number | null;
  payload: Row;
}

type Draw = (props: LineDotProps) => JSX.Element;

export function DrawnDots({ at, keys, draw }: { at: number; keys: Key[]; draw: Draw }) {
  const { data } = $use(ChartData);
  const { scale, mirrored } = $use(ChartParts);
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  const key = keys[at]!.dataKey;
  return (
    <div class="chart-layer recharts-line-dots z-4" aria-hidden="true">
      {data.map((row, i) => (
        <Place key={i} place={`left:${percent(along(i, data.length, 0, mirrored))};top:${percent(spans[i]?.[1] ?? 0)}`} empty={!spans[i]} draw={draw} index={i} value={Number(row[key])} row={row} />
      ))}
    </div>
  );
}

const Place = ({ place, empty, draw, index, value, row }: { key?: number; place: string; empty: boolean; draw: Draw; index: number; value: number; row: Row }) => (
  <svg class="absolute size-px overflow-visible chart-move" style={place} hidden={empty}>
    {draw({ cx: 0, cy: 0, index, value, payload: row })}
  </svg>
);
