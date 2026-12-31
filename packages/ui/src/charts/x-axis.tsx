import type { Row } from "../lib/chart/layout";
import { textWidth } from "../lib/chart/text-width";
import { ChartData, ChartParts, ChartPass } from "./parts";

type Format = (value: any, index: number) => string;

const AxisGiven = $context<{ tickFormatter?: Format }>();

export interface XAxisProps {
  dataKey?: string;
  hide?: boolean;
  height?: number;
  tickLine?: boolean;
  axisLine?: boolean;
  tickMargin?: number;
  tickSize?: number;
  minTickGap?: number;
  tickFormatter?: Format;
}

export function XAxis({ dataKey, hide = false, height = 30, tickLine = true, axisLine = true, tickMargin = 2, tickSize = 6, minTickGap = 5, tickFormatter }: XAxisProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  if (!draws) {
    parts.labelKey ??= dataKey;
    if (!hide) parts.below += height;
  }
  if (!draws || hide) return <></>;
  return (
    <AxisGiven.Provider value={{ tickFormatter }}>
      <Ticks dataKey={dataKey} top={tickSize + tickMargin} gap={minTickGap} line={tickLine ? tickSize : 0} axis={axisLine} />
    </AxisGiven.Provider>
  );
}

const texts = (data: readonly Row[], key: string | undefined, format: Format | undefined): string[] =>
  data.map((row, at) => {
    const value = key === undefined ? at : row[key];
    return String(format ? format(value, at) : (value ?? ""));
  });

function Ticks({ dataKey, top, gap, line, axis }: { dataKey?: string; top: number; gap: number; line: number; axis: boolean }) {
  const { kind } = $use(ChartParts);
  const { data } = $use(ChartData);
  const { tickFormatter } = $use(AxisGiven);
  const half = kind === "bar" ? 0.5 : 0;
  const labels = $derived(texts(data, dataKey, tickFormatter));
  const widths = $derived(labels.map(textWidth));
  const gaps = $derived(Math.max(1, labels.length - 1 + 2 * half));
  return (
    <div class="chart-layer recharts-cartesian-axis recharts-xAxis z-5 text-[#666] select-none" style={{ "--gaps": gaps, "--half": half, "--wide": `${Math.max(...widths)}ch`, "--usual": `${widths.reduce((sum, width) => sum + width, 0) / widths.length}ch`, "--last": `${widths.at(-1)}ch`, "--gap": `${gap}px`, "--top": `${top}px`, "--line": `${line}px` }} aria-hidden="true">
      {axis && <span class="absolute inset-x-0 top-full h-px -translate-y-1/2 bg-current" />}
      {labels.map((label, at) => (
        <span key={at} class="recharts-cartesian-axis-tick chart-spaced-x chart-label" style={{ "--at": at, "--rest": labels.length - 1 - at }}>{label}</span>
      ))}
    </div>
  );
}
