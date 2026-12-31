import type { Children } from "statosphere";
import type { Row } from "../lib/chart/layout";
import { MARK, type Wedge, pack } from "../lib/chart/polar";
import { rings } from "../lib/chart/rings";
import { columnsOf, turnsOf } from "../lib/chart/radial";
import { ChartData, ChartParts, ChartPass, ChartSeries, keysOf } from "./parts";
import { Layer } from "./polar";
import { PolarChart } from "./polar-parts";
import { Slab, colorOf, lined } from "./sector";

export interface RadialBarProps {
  dataKey: string;
  name?: string;
  stackId?: string | number;
  background?: boolean | { fill?: string };
  cornerRadius?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  class?: string;
  children?: Children;
}

export function RadialBar({ dataKey, name = dataKey, stackId, background = false, cornerRadius = 0, fill = "#808080", stroke, strokeWidth, class: look, children }: RadialBarProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const at = draws ? parts.drawn++ : parts.series.push({ shape: "radial", dataKey, name, stackId, color: stroke && stroke !== "none" ? stroke : fill, dot: false, cells: [] }) - 1;
  return (
    <ChartSeries.Provider value={{ at }}>
      {draws && background !== false && <Behind at={at} corner={cornerRadius} fill={(typeof background === "object" && background.fill) || "var(--muted)"} />}
      {draws && <Rings at={at} corner={cornerRadius} fill={fill} stroke={stroke} width={strokeWidth} look={look} />}
      {children}
    </ChartSeries.Provider>
  );
}

function Behind({ at, corner, fill }: { at: number; corner: number; fill: string }) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { inner, outer, wedge, gap, size } = $use(PolarChart);
  const { columns, column } = columnsOf(keysOf(series));
  const bands = $derived(rings(data.length, columns, inner, outer, gap, size)[column[at]!]!);
  return (
    <Layer class="recharts-radial-bar-background polar-cut">
      {bands.map((band, i) => (
        <svg key={i} class={MARK}>
          <Slab class="recharts-radial-bar-background-sector" innerRadius={pack(band.inner)} outerRadius={pack(band.outer)} startAngle={wedge.start} endAngle={wedge.end} cornerRadius={corner} fill={fill} edged={false} />
        </svg>
      ))}
    </Layer>
  );
}

const sweepOf = (turns: readonly Wedge[]): string => {
  const [first] = turns;
  if (!first) return "";
  const far = turns.reduce((most, one) => (Math.abs(one.end - first.start) > Math.abs(most - first.start) ? one.end : most), first.end);
  return `--a:${first.start};--b:${far}`;
};

function Rings({ at, corner, fill, stroke, width, look }: { at: number; corner: number; fill: string; stroke?: string; width?: number; look?: string }) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { inner, outer, wedge, gap, size, domain } = $use(PolarChart);
  const keys = keysOf(series);
  const cells = series[at]!.cells;
  const edged = lined(stroke) || cells.some((cell) => lined(cell.stroke));
  const { columns, column } = columnsOf(keys);
  const bands = $derived(rings(data.length, columns, inner, outer, gap, size)[column[at]!]!);
  const turns = $derived(turnsOf(data, keys, wedge, domain)[at]!);
  const swept = $derived(corner > 0 ? sweepOf(turns) : "");
  const colors = $derived(data.map((row: Row, i) => colorOf(row, cells[i], fill)));
  return (
    <Layer class={`recharts-radial-bar polar-cut polar-opens z-3 ${look ?? ""}`} style={`--from:${wedge.start}`}>
      <div class={corner > 0 ? "polar-room polar-sweeps" : "contents"} style={swept}>
        <div class={corner > 0 ? "polar-swept" : "contents"}>
          {bands.map((band, i) => (
            <svg key={i} class={MARK}>
              <Slab class="recharts-radial-bar-sector" innerRadius={pack(band.inner)} outerRadius={pack(band.outer)} startAngle={turns[i]!.start} endAngle={turns[i]!.end} cornerRadius={corner} fill={colors[i]} stroke={cells[i]?.stroke ?? stroke} strokeWidth={cells[i]?.strokeWidth ?? width} edged={edged} />
            </svg>
          ))}
        </div>
      </div>
    </Layer>
  );
}
