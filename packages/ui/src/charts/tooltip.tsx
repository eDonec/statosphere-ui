import type { Children } from "statosphere";
import { along, layout, percent } from "../lib/chart/layout";
import { PolarTip } from "./polar-tip";
import { ChartPoint } from "./point";
import { ChartData, ChartNames, ChartParts, ChartPass, halfOf, keysOf, nameOf } from "./parts";

export { ChartPoint };

export interface ChartTooltipProps {
  content?: Children;
  cursor?: boolean;
  defaultIndex?: number;
  offset?: number;
}

export function Tooltip({ content, cursor = true, defaultIndex, offset = 10 }: ChartTooltipProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  if (!draws) {
    parts.told = true;
    return <></>;
  }
  if (parts.kind === "pie" || parts.kind === "radar" || parts.kind === "radial")
    return (
      <PolarTip cursor={cursor} defaultIndex={defaultIndex} offset={offset}>
        {content}
      </PolarTip>
    );
  return (
    <Tip cursor={cursor} defaultIndex={defaultIndex} offset={offset}>
      {content}
    </Tip>
  );
}

function Tip({ cursor, defaultIndex, offset, children }: { cursor: boolean; defaultIndex?: number; offset: number; children: Children }) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { kind, upright, mirrored, series, scale, margin, above, left: beside } = parts;
  const { data } = $use(ChartData);
  const half = halfOf(kind);
  const middle = upright ? `calc((var(--chart-width) - ${margin.left + beside}px) / 2)` : `calc((var(--chart-height) + ${margin.bottom - above}px) / 2)`;
  const dots = series.flatMap(({ dot, color }, at) => (dot ? { at, size: (dot.r ?? 4) * 2, fill: dot.fill ?? color, opacity: dot.fillOpacity ?? dot.opacity } : []));
  const keys = keysOf(series);
  const label = nameOf(parts, names);

  const given = defaultIndex !== undefined && defaultIndex >= 0 ? defaultIndex : -1;

  let index = $state(given);
  let shown = $state(given >= 0);
  let level = $state(-1);
  let row = $state(Math.max(0, given));
  const area = $ref<HTMLDivElement>();
  const pane = $ref<HTMLDivElement>();
  const at = $derived(Math.max(0, Math.min(index, data.length - 1)));
  const open = $derived(shown && index >= 0 && data.length > 0);
  const gaps = $derived(Math.max(1, data.length - 1 + 2 * half));
  const share = $derived(along(at, data.length, half, mirrored));
  const across = $derived(level < 0 ? middle : `calc(${level} * 100${upright ? "cqw" : "cqh"})`);
  const points = $derived(dots.length ? layout(data, keys, scale).spans.map((spans) => spans[at]?.[1]) : []);

  $effect(() => {
    if (!open) {
      pane.style.transitionDuration = "0s";
      return;
    }
    pane.getBoundingClientRect();
    pane.style.transitionDuration = "";
  });

  const point = (event: PointerEvent) => {
    const box = area.getBoundingClientRect();
    const right = (event.clientX - box.left) / box.width;
    const down = (event.clientY - box.top) / box.height;
    const share = mirrored ? 1 - (upright ? down : right) : upright ? down : right;
    index = Math.max(0, Math.min(data.length - 1, half ? Math.floor(share * data.length) : Math.round(share * gaps)));
    level = Math.max(0, upright ? right : down);
    shown = true;
  };

  const press = (event: KeyboardEvent) => {
    row = Math.max(0, Math.min(row, data.length - 1));
    const step = { ArrowLeft: mirrored ? 1 : -1, ArrowRight: mirrored ? -1 : 1 }[event.key];
    if (event.key === "Escape") shown = false;
    else if (event.key === "Enter") {
      index = row;
      level = -1;
      shown = !shown;
    } else if (step) {
      event.preventDefault();
      if (row + step < 0 || row + step >= data.length) return;
      index = row += step;
      level = -1;
      shown = true;
    }
  };

  return (
    <div
      ref={area}
      class="recharts-tooltip-layer chart-tip relative col-start-2 row-start-3 min-h-0 touch-pan-y outline-none"
      role="application"
      tabindex={0}
      aria-label={label}
      onPointerDown={point}
      onPointerMove={point}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") shown = false;
      }}
      onKeyDown={press}
      onFocus={() => {
        if (!area.matches(":focus-visible")) return;
        index = row = Math.min(row, data.length - 1);
        level = -1;
        shown = true;
      }}
      onBlur={() => (shown = false)}
    >
      {cursor && (
        <span
          hidden={!open}
          class={`recharts-tooltip-cursor pointer-events-none absolute forced-colors:bg-[Highlight]! ${half ? "z-2 bg-muted" : "z-11 w-px bg-border"} ${upright ? "inset-x-[0.5px] -translate-y-1/2" : half ? "inset-y-[0.5px] -translate-x-1/2" : "inset-y-0 -translate-x-1/2"}`}
          style={{ top: upright ? percent(share) : undefined, height: upright ? percent(1 / gaps) : undefined, left: upright ? undefined : percent(share), width: !upright && half ? percent(1 / gaps) : undefined }}
        />
      )}
      {dots.map(({ at: line, size, fill, opacity }) => (
        <span hidden={!open || points[line] === undefined} class="recharts-active-dot pointer-events-none absolute z-12 -translate-1/2 rounded-full forced-color-adjust-none" style={{ left: percent(share), top: percent(points[line] ?? 0), width: `${size}px`, height: `${size}px`, background: fill, opacity }} />
      ))}
      <div
        ref={pane}
        class={`recharts-tooltip-wrapper chart-pane pointer-events-none absolute top-0 left-0 z-20 w-max transition-[translate] duration-400 motion-reduce:transition-none ${open ? "" : "invisible"}`}
        style={{ "--off": `${offset}px`, "--x": upright ? across : `calc(${share} * 100cqw)`, "--y": upright ? `calc(${share} * 100cqh)` : across }}
        role="status"
        aria-atomic="true"
        aria-live={level < 0 ? "polite" : "off"}
      >
        <ChartPoint.Provider value={{ index: at }}>{children}</ChartPoint.Provider>
      </div>
    </div>
  );
}
