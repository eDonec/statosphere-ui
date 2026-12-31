import { type Bound, type Row, layout } from "../lib/chart/layout";
import { along, percent } from "../lib/chart/place";
import { textWidth } from "../lib/chart/text-width";
import { ChartData, ChartParts, ChartPass, type Parts, halfOf, keysOf } from "./parts";

const LINE_HEIGHT = 18;

type Written<Type, Value> = { type: Type; tickFormatter?: (value: Value, index: number) => string | undefined };
type Usual<Written> = Omit<Written, "type"> & { type?: Written extends { type: infer Type } ? Type : never };

type AxisProps = {
  dataKey?: string;
  hide?: boolean;
  tickLine?: boolean;
  axisLine?: boolean;
  tickMargin?: number;
  tickSize?: number;
  minTickGap?: number;
  interval?: "preserveEnd" | "preserveStartEnd";
  reversed?: boolean;
  tickCount?: number;
  domain?: readonly [Bound, Bound];
  ticks?: readonly number[];
  class?: string;
};

export type XAxisProps = AxisProps & { height?: number; orientation?: "bottom" | "top" } & (Usual<Written<"category", string>> | Written<"number", number>);
export type YAxisProps = AxisProps & { width?: number; orientation?: "left" | "right" } & (Usual<Written<"number", number>> | Written<"category", string>);

type Format = (value: never, index: number) => string | undefined;

const AxisGiven = $context<{ tickFormatter?: Format }>();

const fit = (fits: boolean): void => {
  if (!fits) throw new Error('In a chart with layout="vertical" the XAxis has type="number" and the YAxis type="category". Without that layout it is the other way round.');
};

function register(parts: Parts, category: boolean, { dataKey, reversed = false, tickCount, domain, ticks }: AxisProps): void {
  if (category) {
    parts.labelKey ??= dataKey;
    parts.mirrored = reversed;
    return;
  }
  Object.assign(parts.scale, { ...(tickCount !== undefined && { count: tickCount }), ...(domain && { domain }), ...(ticks && { ticks }), ...(reversed && { flip: true }) });
}

const categories = (data: readonly Row[], key: string | undefined, format: Format | undefined): string[] =>
  data.map((row, at) => {
    const value = String((key === undefined ? at : row[key]) ?? "");
    return (format ? (format as (value: string, index: number) => string | undefined)(value, at) : value) ?? "";
  });

const amounts = (ticks: readonly number[], format: Format | undefined): string[] => ticks.map((tick, at) => (format ? (format as (value: number, index: number) => string | undefined)(tick, at) : String(tick)) ?? "");

interface TickProps {
  category: boolean;
  dataKey?: string;
  offset: number;
  gap: number;
  line: number;
  axis: boolean;
  both: boolean;
  far: boolean;
  look?: string;
}

export function XAxis({ dataKey, type = "category", hide = false, height = 30, orientation = "bottom", tickLine = true, axisLine = true, tickMargin = 2, tickSize = 6, minTickGap = 5, interval = "preserveEnd", tickFormatter, class: look, ...rest }: XAxisProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const category = type === "category";
  if (!draws) {
    fit(category !== parts.upright);
    register(parts, category, { dataKey, ...rest });
    if (!hide) parts[orientation === "top" ? "above" : "below"] += height;
  }
  return (
    <AxisGiven.Provider value={{ tickFormatter }}>
      {draws && !hide && <Across category={category} dataKey={dataKey} offset={tickSize + tickMargin} gap={minTickGap} line={tickLine ? tickSize : 0} axis={axisLine} both={interval === "preserveStartEnd"} far={orientation === "top"} look={look} />}
    </AxisGiven.Provider>
  );
}

export function YAxis({ dataKey, type = "number", hide = false, width = 60, orientation = "left", tickLine = true, axisLine = true, tickMargin = 2, tickSize = 6, minTickGap = 5, interval = "preserveEnd", tickFormatter, class: look, ...rest }: YAxisProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  const category = type === "category";
  if (!draws) {
    fit(category === parts.upright);
    register(parts, category, { dataKey, ...rest });
    if (!hide) parts[orientation] += width;
  }
  return (
    <AxisGiven.Provider value={{ tickFormatter }}>
      {draws && !hide && <Along category={category} dataKey={dataKey} offset={tickSize + tickMargin} gap={minTickGap} line={tickLine ? tickSize : 0} axis={axisLine} both={interval === "preserveStartEnd"} far={orientation === "right"} look={look} />}
    </AxisGiven.Provider>
  );
}

const gapsOf = (count: number, half: number, marks?: readonly number[] | null | undefined): number =>
  marks && marks.length > 1 ? 1 / Math.min(...marks.slice(1).map((mark, at) => Math.abs(mark - marks[at]!))) : Math.max(1, count - 1 + 2 * half);

const spread = (widths: readonly number[], gaps: number): string =>
  `--gaps:${gaps};--wide:${Math.max(0, ...widths)}ch;--usual:${widths.reduce((sum, width) => sum + width, 0) / Math.max(1, widths.length)}ch;--head:${widths[0] ?? 0}ch;--last:${widths.at(-1) ?? 0}ch`;

const colour = "text-muted-foreground z-5 select-none";

function Across({ category, dataKey, offset, gap, line, axis, both, far, look }: TickProps) {
  const { kind, mirrored, series, scale } = $use(ChartParts);
  const { data } = $use(ChartData);
  const { tickFormatter } = $use(AxisGiven);
  const half = category ? halfOf(kind) : 0;
  const keys = keysOf(series);
  const measure = $derived(category ? null : layout(data, keys, scale));
  const labels = $derived(measure ? amounts(measure.ticks, tickFormatter) : categories(data, dataKey, tickFormatter));
  const places = $derived(labels.map((_, at) => (measure ? 1 - measure.marks[at]! : along(at, labels.length, half, mirrored))));
  const fixed = `--half:${half};--gap:${gap}px;--offset:${offset}px;--line:${line}px;--edge:var(${mirrored ? "--from" : "--till"});--start:var(${mirrored ? "--till" : "--from"})`;
  const tick = `recharts-cartesian-axis-tick chart-tick-x ${both ? "chart-spaced-both" : "chart-spaced-x"} ${far ? "chart-tick-far" : ""}`;
  return (
    <div class={`chart-layer recharts-cartesian-axis recharts-xAxis ${colour} ${look ?? ""}`} style={`${spread(labels.map(textWidth), gapsOf(labels.length, half, scale.ticks && measure?.marks))};${fixed}`} aria-hidden="true">
      {axis && <span class={`absolute inset-x-0 h-px bg-current ${far ? "top-0 -translate-y-1/2" : "top-full -translate-y-1/2"}`} />}
      <div class="chart-measure" data-labels={labels.join("\n")}>
        <div class="chart-measured">
          {labels.map((label, at) => (
            <span key={at} hidden={!label} class={tick} style={`--at:${at};--rest:${labels.length - 1 - at};--x:${places[at] ?? 0}`}>
              <span class="recharts-cartesian-axis-tick-value">{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Along({ category, dataKey, offset, gap, line, axis, far, look }: TickProps) {
  const { kind, mirrored, series, scale } = $use(ChartParts);
  const { data } = $use(ChartData);
  const { tickFormatter } = $use(AxisGiven);
  const half = category ? halfOf(kind) : 0;
  const keys = keysOf(series);
  const measure = $derived(category ? null : layout(data, keys, scale));
  const labels = $derived(measure ? amounts(measure.ticks, tickFormatter) : categories(data, dataKey, tickFormatter));
  const gaps = $derived(gapsOf(labels.length, half, scale.ticks && measure?.marks));
  const places = $derived(labels.map((_, at) => (measure ? measure.marks[at]! : along(at, labels.length, half, mirrored))));
  const last = $derived(labels.length - 1);
  return (
    <div class={`chart-layer recharts-cartesian-axis recharts-yAxis ${colour} ${look ?? ""}`} style={{ "--gaps": gaps, "--half": half, "--need": `${LINE_HEIGHT + gap}px`, "--push": `max(0px, ${LINE_HEIGHT / 2}px - var(${category && !mirrored ? "--under" : "--over"}) - ${half} * 100cqh / ${gaps})`, "--offset": `${offset}px`, "--line": `${line}px` }} aria-hidden="true">
      {axis && <span class={`absolute inset-y-0 w-px -translate-x-1/2 bg-current ${far ? "left-full" : "left-0"}`} />}
      {labels.map((label, at) => (
        <span key={at} hidden={!label} class={`recharts-cartesian-axis-tick chart-tick-y chart-spaced-y ${far ? "chart-tick-far" : ""}`} style={{ "--rest": last - at, top: percent(places[at] ?? 0) }}>
          <span class="recharts-cartesian-axis-tick-value" style={{ translate: at !== last ? "0 -50%" : category && !mirrored ? "0 calc(-50% - var(--push))" : "0 calc(-50% + var(--push))" }}>{label}</span>
        </span>
      ))}
    </div>
  );
}
