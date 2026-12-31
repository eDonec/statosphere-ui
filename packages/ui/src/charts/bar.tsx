import { type Key, layout } from "../lib/chart/layout";
import { ChartData, ChartParts, ChartPass, type Radius, type Series, keysOf } from "./parts";

export interface BarProps {
  dataKey: string;
  name?: string;
  stackId?: string | number;
  fill?: string;
  fillOpacity?: number;
  radius?: Radius;
}

function columnsOf(series: readonly Series[]): string[] {
  const names = series.map(({ shape, stackId }, at) => (shape === "bar" ? (stackId === undefined ? `#${at}` : `=${stackId}`) : ""));
  return [...new Set([...names.filter((name) => name.startsWith("=")), ...names.filter(Boolean)])];
}

export function Bar({ dataKey, name = dataKey, stackId, fill = "#000", fillOpacity, radius = 0 }: BarProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  if (!draws) {
    parts.series.push({ shape: "bar", dataKey, name, stackId, color: fill, dot: false });
    return <></>;
  }
  const at = parts.drawn++;
  const columns = columnsOf(parts.series);
  return <Shape at={at} keys={keysOf(parts.series)} column={columns.indexOf(stackId === undefined ? `#${at}` : `=${stackId}`)} columns={columns.length} fill={fill} opacity={fillOpacity} radius={radius} />;
}

const percent = (share: number): string => `${Math.round(share * 1e5) / 1e3}%`;

const clip = ([a, b, c, d]: [number, number, number, number]): string => `clip-path:inset(${a || b ? 0 : "-1px"} 0 ${c || d ? 0 : "-1px"} round ${a}px ${b}px ${c}px ${d}px)`;

function Shape({ at, keys, column, columns, fill, opacity, radius }: { at: number; keys: Key[]; column: number; columns: number; fill: string; opacity?: number; radius: Radius }) {
  const { data } = $use(ChartData);
  const spans = $derived(layout(data, keys).spans[at]!);
  const points = $derived(data.length);
  const even = typeof radius === "number";
  const cut = even ? undefined : clip(radius);
  return (
    <div class="chart-layer recharts-bar z-3" style={{ "--points": points, "--columns": columns, "--column": column }} aria-hidden="true">
      {spans.map((span, i) => (
        <svg key={i} class="recharts-bar-rectangle chart-bar" style={{ "--at": i }}>
          <rect class="recharts-rectangle" width="100%" y={percent(span ? Math.min(...span) : 0)} height={percent(span ? Math.abs(span[0] - span[1]) : 0)} rx={even ? radius : undefined} fill={fill} fill-opacity={opacity} style={cut} />
        </svg>
      ))}
    </div>
  );
}
