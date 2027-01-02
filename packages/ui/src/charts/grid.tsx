import { type Row, layout } from "../lib/chart/layout";
import { along, percent } from "../lib/chart/place";
import { textWidth } from "../lib/chart/text-width";
import { ChartData, ChartParts, ChartPass, halfOf, keysOf } from "./parts";

const LINE_HEIGHT = 24;
const TICK_GAP = 5;

export interface CartesianGridProps {
  horizontal?: boolean;
  vertical?: boolean;
  stroke?: string;
  strokeDasharray?: string;
  class?: string;
}

interface LineProps {
  stroke: string;
  dashes?: string;
  look?: string;
}

export function CartesianGrid({ horizontal = true, vertical = true, stroke = "#ccc", strokeDasharray, class: look }: CartesianGridProps) {
  const { draws } = $use(ChartPass);
  const { upright, scale } = $use(ChartParts);
  const steady = !upright && !scale.domain && !scale.ticks;
  return (
    <>
      {draws && horizontal && (steady ? <Levels stroke={stroke} dashes={strokeDasharray} look={look} /> : <Rows stroke={stroke} dashes={strokeDasharray} look={look} />)}
      {draws && vertical && <Columns stroke={stroke} dashes={strokeDasharray} look={look} />}
    </>
  );
}


function Levels({ stroke, dashes, look }: LineProps) {
  const { scale } = $use(ChartParts);
  const count = Math.max(2, scale.count ?? 5);
  const levels = Array.from({ length: count }, (_, at) => ({ at, y: percent(scale.flip ? 1 - at / (count - 1) : at / (count - 1)) }));
  return (
    <div class={`chart-layer recharts-cartesian-grid recharts-cartesian-grid-horizontal ${look ?? ""}`} aria-hidden="true" style={`--gaps:${count - 1};--need:${LINE_HEIGHT + TICK_GAP}px;--push:max(0px, ${LINE_HEIGHT / 2}px - var(${scale.flip ? "--under" : "--over"}))`}>
      <svg class="size-full overflow-visible">
        {levels.map(({ at, y }) => (
          <line class={`recharts-cartesian-grid-line ${at === count - 1 ? "" : "chart-spaced-y"} ${at > 0 && at < count - 1 ? "chart-level" : ""}`} stroke={stroke} stroke-dasharray={dashes} x1="0" x2="100%" y1={y} y2={y} style={`--rest:${at}`} />
        ))}
      </svg>
    </div>
  );
}

interface Rule {
  at: number;
  rest: number;
  place: number;
  text: string;
  edge: boolean;
}

const edged = (rules: Rule[]): Rule[] => [
  ...rules.map((rule) => ({ ...rule, edge: rule.place === 0 || rule.place === 1 })),
  ...[0, 1].filter((place) => !rules.some((rule) => rule.place === place)).map((place) => ({ at: 0, rest: 0, place, text: "", edge: true })),
];

const bands = (data: readonly Row[], key: string | undefined, half: number, mirrored: boolean): Rule[] =>
  data.map((row, at) => ({ at, rest: data.length - 1 - at, place: along(at, data.length, half, mirrored), text: String((key === undefined ? at : row[key]) ?? ""), edge: false }));

const amounts = ({ ticks, marks }: { ticks: number[]; marks: number[] }, turned: boolean): Rule[] => ticks.map((tick, at) => ({ at, rest: ticks.length - 1 - at, place: turned ? 1 - marks[at]! : marks[at]!, text: String(tick), edge: false }));

function Rows({ stroke, dashes, look }: LineProps) {
  const { kind, upright, labelKey, mirrored, scale, series } = $use(ChartParts);
  const { data } = $use(ChartData);
  const half = upright ? halfOf(kind) : 0;
  const keys = keysOf(series);
  const rules = $derived(edged(upright ? bands(data, labelKey, half, mirrored) : amounts(layout(data, keys, scale), false)));
  const gaps = $derived(Math.max(1, (upright ? data.length : (scale.ticks?.length ?? scale.count ?? 5)) - 1 + 2 * half));
  return (
    <div class={`chart-layer recharts-cartesian-grid recharts-cartesian-grid-horizontal ${look ?? ""}`} aria-hidden="true" style={{ "--gaps": gaps, "--need": `${LINE_HEIGHT + TICK_GAP}px`, "--push": `max(0px, ${LINE_HEIGHT / 2}px - var(${upright && !mirrored ? "--under" : "--over"}) - ${half} * 100cqh / ${gaps})` }}>
      {rules.map(({ rest, place, edge }, i) => (
        <svg key={i} class={`absolute inset-x-0 h-px w-full overflow-visible ${edge ? "" : "chart-spaced-y"}`} style={{ "--rest": rest, top: percent(place) }}>
          <line class="recharts-cartesian-grid-line" stroke={stroke} stroke-dasharray={dashes} x2="100%" />
        </svg>
      ))}
    </div>
  );
}

function Columns({ stroke, dashes, look }: LineProps) {
  const { kind, upright, labelKey, mirrored, scale, series } = $use(ChartParts);
  const { data } = $use(ChartData);
  const half = upright ? 0 : halfOf(kind);
  const keys = keysOf(series);
  const rules = $derived(edged(upright ? amounts(layout(data, keys, scale), true) : bands(data, labelKey, half, mirrored)));
  const labels = $derived(rules.map(({ text }) => text).filter(Boolean));
  const widths = $derived(labels.map(textWidth));
  const gaps = $derived(Math.max(1, widths.length - 1 + 2 * half));
  return (
    <div class={`chart-layer recharts-cartesian-grid recharts-cartesian-grid-vertical text-base ${look ?? ""}`} aria-hidden="true" style={{ "--gaps": gaps, "--half": half, "--wide": `${Math.max(0, ...widths)}ch`, "--usual": `${widths.reduce((sum, width) => sum + width, 0) / Math.max(1, widths.length)}ch`, "--head": `${widths[0] ?? 0}ch`, "--last": `${widths.at(-1) ?? 0}ch`, "--gap": `${TICK_GAP}px`, "--edge": "var(--till)" }}>
      <div class="chart-measure" data-labels={labels.join("\n")}>
        <div class="chart-measured">
          {rules.map(({ at, rest, place, edge }, i) => (
            <svg key={i} class={`absolute inset-y-0 left-[calc(var(--x)*var(--chart-plot))] h-full w-px overflow-visible ${edge ? "" : "chart-spaced-x"}`} style={{ "--at": at, "--rest": rest, "--x": place }}>
              <line class="recharts-cartesian-grid-line" stroke={stroke} stroke-dasharray={dashes} y2="100%" />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
