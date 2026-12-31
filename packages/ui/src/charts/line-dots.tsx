import { type Key, layout } from "../lib/chart/layout";
import { along, percent } from "../lib/chart/place";
import { Dot } from "./marks";
import { ChartData, ChartParts, type Dotted } from "./parts";

export function Dots({ at, keys, look, covered = false }: { at: number; keys: Key[]; look: Dotted; covered?: boolean }) {
  const { data } = $use(ChartData);
  const { scale, mirrored } = $use(ChartParts);
  const spans = $derived(layout(data, keys, scale).spans[at]!);
  return (
    <div class={`chart-layer recharts-line-dots z-4 ${covered ? (mirrored ? "chart-unveil-back" : "chart-unveil") : ""}`} aria-hidden="true">
      {data.map((_, i) => (
        <svg key={i} class="absolute size-px overflow-visible chart-move" hidden={!spans[i]} style={`left:${percent(along(i, data.length, 0, mirrored))};top:${percent(spans[i]?.[1] ?? 0)}`}>
          <Dot class="recharts-line-dot" {...look} />
        </svg>
      ))}
    </div>
  );
}
