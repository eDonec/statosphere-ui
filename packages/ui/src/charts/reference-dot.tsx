import { layout } from "../lib/chart/layout";
import { along, placeOn, percent } from "../lib/chart/place";
import { Dot } from "./marks";
import { ChartData, ChartParts, ChartPass, type Dotted, halfOf, keysOf } from "./parts";

export interface ReferenceDotProps extends Dotted {
  x: string | number;
  y: number;
  class?: string;
}

export function ReferenceDot({ x, y, r = 10, fill = "#fff", stroke = "#ccc", strokeWidth = 1, fillOpacity = 1, opacity, class: look }: ReferenceDotProps) {
  const { draws } = $use(ChartPass);
  return <>{draws && <Mark x={x} y={y} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} fillOpacity={fillOpacity} opacity={opacity} class={look} />}</>;
}

function Mark({ x, y, class: look, ...rest }: ReferenceDotProps) {
  const { data } = $use(ChartData);
  const { kind, labelKey = "", mirrored, scale, series } = $use(ChartParts);
  const half = halfOf(kind);
  const keys = keysOf(series);
  const at = $derived(data.findIndex((row, i) => (labelKey ? row[labelKey] === x : i === x)));
  const level = $derived(placeOn(layout(data, keys, scale).domain, y));
  return (
    <div class="chart-layer recharts-reference-dot z-6" hidden={at < 0 || level < 0 || level > 1} aria-hidden="true">
      <svg class="absolute size-px overflow-visible" style={{ left: percent(along(at, data.length, half, mirrored)), top: percent(scale.flip ? 1 - level : level) }}>
        <Dot class={`recharts-reference-dot-dot ${look ?? ""}`} {...rest} />
      </svg>
    </div>
  );
}
