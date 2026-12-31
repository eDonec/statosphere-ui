import type { Children } from "statosphere";
import { layout } from "../lib/chart/layout";
import { ChartData, ChartNames, ChartParts, ChartPass, keysOf, nameOf } from "./parts";

export const ChartPoint = $context<{ index: number }>();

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
  return (
    <Tip cursor={cursor} defaultIndex={defaultIndex} offset={offset}>
      {content}
    </Tip>
  );
}

const fit = (at: number, size: number, room: number, offset: number): number => Math.max(at + offset + size > room ? at - size - offset : at + offset, 0);

function Tip({ cursor, defaultIndex, offset, children }: { cursor: boolean; defaultIndex?: number; offset: number; children: Children }) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { kind, series, margin } = parts;
  const { data } = $use(ChartData);
  const bar = kind === "bar";
  const half = bar ? 0.5 : 0;
  const top = margin.top;
  const dots = series.flatMap(({ dot, color }, at) => (dot ? { at, color } : []));
  const keys = keysOf(series);
  const label = nameOf(parts, names);

  let index = $state(defaultIndex ?? -1);
  let shown = $state(defaultIndex !== undefined);
  let level = $state(-1);
  let row = $state(Math.max(0, defaultIndex ?? 0));
  const area = $ref<HTMLDivElement>();
  const pane = $ref<HTMLDivElement>();
  const at = $derived(Math.max(0, Math.min(index, data.length - 1)));
  const open = $derived(shown && index >= 0 && index < data.length);
  const gaps = $derived(Math.max(1, data.length - 1 + 2 * half));
  const left = $derived(`${((at + half) / gaps) * 100}%`);
  const points = $derived(dots.length ? layout(data, keys).spans.map((spans) => spans[at]?.[1]) : []);

  $effect(() => {
    if (!open) {
      pane.style.transitionDuration = "0s";
      return;
    }
    const x = ((at + half) / gaps) * area.clientWidth;
    const y = level < 0 ? (area.parentElement!.clientHeight - top) / 2 : level;
    pane.style.translate = `${fit(x, pane.offsetWidth, area.clientWidth, offset)}px ${fit(y, pane.offsetHeight, area.clientHeight, offset)}px`;
    pane.getBoundingClientRect();
    pane.style.transitionDuration = "";
  });

  const point = (event: PointerEvent) => {
    const box = area.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    index = Math.max(0, Math.min(data.length - 1, bar ? Math.floor(share * data.length) : Math.round(share * gaps)));
    level = event.clientY - box.top;
    shown = true;
  };

  const press = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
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
      class="recharts-tooltip-layer relative col-start-1 row-start-2 min-h-0 touch-pan-y outline-none"
      role="application"
      tabindex={0}
      aria-label={label}
      onPointerDown={point}
      onPointerMove={point}
      onPointerLeave={() => (shown = false)}
      onKeyDown={press}
      onFocus={() => {
        if (!area.matches(":focus-visible")) return;
        index = row = Math.min(row, data.length - 1);
        level = -1;
        shown = true;
      }}
      onBlur={() => (shown = false)}
    >
      {cursor && (bar ? (
        <span hidden={!open} class="recharts-tooltip-cursor pointer-events-none absolute inset-y-[0.5px] z-2 bg-muted" style={{ left, width: `${100 / gaps}%`, translate: "-50%" }} />
      ) : (
        <span hidden={!open} class="recharts-tooltip-cursor pointer-events-none absolute inset-y-0 z-11 w-px -translate-x-1/2 bg-border" style={{ left }} />
      ))}
      {dots.map(({ at: line, color }) => (
        <span hidden={!open || points[line] === undefined} class="recharts-active-dot pointer-events-none absolute z-12 size-2 -translate-1/2 rounded-full" style={{ left, top: `${(points[line] ?? 0) * 100}%`, background: color }} />
      ))}
      <div
        ref={pane}
        class={`recharts-tooltip-wrapper pointer-events-none absolute top-0 left-0 z-20 w-max transition-[translate] duration-400 motion-reduce:transition-none ${open ? "" : "invisible"}`}
        role="status"
        aria-atomic="true"
        aria-live={level < 0 ? "polite" : "off"}
      >
        <ChartPoint.Provider value={{ index: at }}>{children}</ChartPoint.Provider>
      </div>
    </div>
  );
}

