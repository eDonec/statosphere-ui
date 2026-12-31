import { ChartParts, halfOf } from "./parts";

export function AxisMarks({ cursor }: { cursor: boolean }) {
  const { kind, upright, series } = $use(ChartParts);
  const half = halfOf(kind);
  const dots = series.flatMap(({ dot, color }) => (dot ? { size: (dot.r ?? 4) * 2, fill: dot.fill ?? color, opacity: dot.fillOpacity ?? dot.opacity } : []));
  return (
    <>
      {cursor && (
        <span
          class={`recharts-tooltip-cursor pointer-events-none absolute forced-colors:bg-[Highlight]! ${half ? "z-2 bg-muted" : "z-11 w-px bg-border"} ${upright ? "inset-x-[0.5px] top-[calc(var(--n)*100%)] h-(--w) -translate-y-1/2" : half ? "inset-y-[0.5px] left-[calc(var(--n)*100%)] w-(--w) -translate-x-1/2" : "inset-y-0 left-[calc(var(--n)*100%)] -translate-x-1/2"}`}
        />
      )}
      {dots.map(({ size, fill, opacity }, i) => (
        <span class="recharts-active-dot pointer-events-none absolute left-[calc(var(--n)*100%)] z-12 -translate-1/2 rounded-full forced-color-adjust-none" style={{ top: `calc(var(--v${i}) * 1%)`, width: `calc(var(--v${i}) * 0px + ${size}px)`, height: `calc(var(--v${i}) * 0px + ${size}px)`, background: fill, opacity }} />
      ))}
    </>
  );
}
