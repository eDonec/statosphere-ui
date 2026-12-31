import { type Row, layout } from "../lib/chart/layout";
import { type BarShapeProps, type BarsProps, type Box, barStyle, boxesOf } from "./bar-box";
import { ChartData, ChartParts } from "./parts";

type Shape = (props: BarShapeProps) => JSX.Element;

export function ShapedBars({ at, keys, column, columns, cells, radius, fill, opacity, stroke, width, shape }: BarsProps & { shape: Shape }) {
  const { data } = $use(ChartData);
  const { upright, mirrored, scale, series } = $use(ChartParts);
  const key = keys[at]!.dataKey;
  const look = { radius, fill, fillOpacity: opacity, stroke, strokeWidth: width };
  const boxes = $derived(boxesOf(data, layout(data, keys, scale).spans[at]!, look, cells, upright, true));
  const kind = `recharts-bar-rectangle ${upright ? "chart-bar-side" : "chart-bar"} ${series[at]!.size === undefined ? "" : "chart-bar-sized"}`;
  return (
    <div class="chart-layer recharts-bar z-3" style={`--points:${data.length};--columns:${columns};--column:${column};${barStyle(series[at]!)}`} aria-hidden="true">
      {boxes.map(({ i, ...box }) => (
        <Slot key={i} box={box} place={mirrored ? data.length - 1 - i : i} look={kind} shape={shape} index={i} value={Number(data[i]![key])} row={data[i]!} />
      ))}
    </div>
  );
}

const Slot = ({ box, place, look, shape, index, value, row }: { key?: number; box: Box; place: number; look: string; shape: Shape; index: number; value: number; row: Row }) => (
  <svg class={look} style={`--at:${place}`}>
    {shape({ index, value, payload: row, x: box.x, y: box.y, width: box.width, height: box.height, radius: box.radius, fill: box.fill, fillOpacity: box.fillOpacity, stroke: box.stroke, strokeWidth: box.strokeWidth, class: box.class })}
  </svg>
);
