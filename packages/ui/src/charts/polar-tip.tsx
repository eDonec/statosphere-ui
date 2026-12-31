import type { Children } from "statosphere";
import { type Row, amount } from "../lib/chart/layout";
import { type Reach, type Slice, between, direction, lengthOf, nearest, pointed, resolve, sliceAt, slices, spokes } from "../lib/chart/polar";
import { webOf } from "../lib/chart/radar";
import { turnsOf } from "../lib/chart/radial";
import { ChartData, ChartNames, ChartParts, type Parts, keysOf, nameOf } from "./parts";
import { ChartPoint } from "./point";
import { type PieLook, PolarChart } from "./polar-parts";

interface TipProps {
  cursor: boolean;
  defaultIndex?: number;
  offset: number;
  children: Children;
}

export function PolarTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const { kind } = $use(ChartParts);
  return kind === "pie" ? (
    <PieTip defaultIndex={defaultIndex} offset={offset}>
      {children}
    </PieTip>
  ) : (
    <RoundTip cursor={cursor} defaultIndex={defaultIndex} offset={offset}>
      {children}
    </RoundTip>
  );
}

const cut = (data: readonly Row[], pie: Pick<PieLook, "dataKey" | "wedge" | "padding" | "least">): Slice[] => slices(data.map((row) => amount(row, pie.dataKey) ?? 0), pie.wedge, data.length > 1 ? pie.padding : 0, pie.least);

const LAYER = "recharts-tooltip-layer polar-tip relative min-h-0 touch-pan-y outline-none";
const PANE = "recharts-tooltip-wrapper chart-pane pointer-events-none absolute top-0 left-0 z-20 w-max transition-[translate] duration-400 motion-reduce:transition-none";

function PieTip({ defaultIndex, offset, children }: Omit<TipProps, "cursor">) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { pies } = $use(PolarChart);
  const chart = $use(ChartData);
  const fixed = pies.map(({ data }) => data ?? null);
  const looks = pies.map(({ dataKey, wedge, padding, least, inner, outer }) => ({ dataKey, wedge, padding, least, inner, outer }));
  const label = nameOf(parts, names);
  const whole = $derived(fixed.map((data, i) => cut(data ?? chart.data, looks[i]!)));
  const count = $derived(whole.reduce((sum, list) => sum + list.length, 0));

  const given = defaultIndex !== undefined && defaultIndex >= 0 ? defaultIndex : -1;

  let index = $state(given);
  let shown = $state(given >= 0);
  let row = $state(Math.max(0, given));
  let quiet = $state(false);
  const area = $ref<HTMLDivElement>();
  const pane = $ref<HTMLDivElement>();
  const at = $derived(Math.max(0, Math.min(index, count - 1)));
  const open = $derived(shown && index >= 0 && count > 0);
  const pie = $derived(Math.max(0, whole.findIndex((_, i) => at < whole.slice(0, i + 1).reduce((sum, list) => sum + list.length, 0))));
  const inside = $derived(at - whole.slice(0, pie).reduce((sum, list) => sum + list.length, 0));
  const spot = $derived(`--d:${lengthOf(between(looks[pie]!.inner, looks[pie]!.outer, 0.5))};${direction(whole[pie]?.[inside]?.middle ?? 0)}`);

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
    const half = Math.min(box.width, box.height) / 2;
    const [x, y] = [event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2];
    let before = 0;
    let found = -1;
    whole.forEach((list, i) => {
      const hit = sliceAt(list, x, y, resolve(looks[i]!.inner, half), resolve(looks[i]!.outer, half));
      if (hit >= 0) found = before + hit;
      before += list.length;
    });
    shown = found >= 0;
    if (found >= 0) index = found;
    quiet = true;
  };

  const press = (event: KeyboardEvent) => {
    row = Math.max(0, Math.min(row, count - 1));
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Escape") shown = false;
    else if (event.key === "Enter") {
      index = row;
      quiet = false;
      shown = !shown;
    } else if (step) {
      event.preventDefault();
      if (row + step < 0 || row + step >= count) return;
      index = row += step;
      quiet = false;
      shown = true;
    }
  };

  return (
    <div
      ref={area}
      class={LAYER}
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
        index = row = Math.max(0, Math.min(row, count - 1));
        quiet = false;
        shown = true;
      }}
      onBlur={() => (shown = false)}
    >
      <div ref={pane} class={`${PANE} polar-pane ${open ? "" : "invisible"}`} style={`--off:${offset}px;${spot}`} role="status" aria-atomic="true" aria-live={quiet ? "off" : "polite"}>
        {pies.map((one, i) => (
          <div hidden={pie !== i}>
            <Told data={one.data} parts={parts} at={one.at} index={inside} nameKey={one.nameKey}>
              {children}
            </Told>
          </div>
        ))}
      </div>
    </div>
  );
}

function Told({ data, parts, at, index, nameKey, children }: { data?: readonly Row[]; parts: Parts; at: number; index: number; nameKey: string; children: Children }) {
  const chart = $use(ChartData);
  const rows = $derived(data ?? chart.data);
  return (
    <ChartData.Provider value={{ data: rows }}>
      <ChartParts.Provider value={{ ...parts, series: [{ ...parts.series[at]!, name: nameKey }], labelKey: undefined }}>
        <ChartPoint.Provider value={{ index: Math.min(index, Math.max(0, rows.length - 1)) }}>{children}</ChartPoint.Provider>
      </ChartParts.Provider>
    </ChartData.Provider>
  );
}

const middleOf = (inner: Reach, outer: Reach): string => lengthOf(between(inner, outer, 0.5));

function RoundTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { inner, outer, wedge, domain } = $use(PolarChart);
  const { data } = $use(ChartData);
  const { kind, series } = parts;
  const radar = kind === "radar";
  const keys = keysOf(series);
  const fields = series.map(({ dataKey }) => dataKey);
  const dots = radar ? series.flatMap(({ dot, color }, line) => (dot ? { line, size: (dot.r ?? 4) * 2, fill: dot.fill ?? color, opacity: dot.fillOpacity ?? dot.opacity } : [])) : [];
  const label = nameOf(parts, names);

  const given = defaultIndex !== undefined && defaultIndex >= 0 ? defaultIndex : -1;

  let index = $state(given);
  let shown = $state(given >= 0);
  let row = $state(Math.max(0, given));
  let far = $state(-1);
  let turn = $state(0);
  const area = $ref<HTMLDivElement>();
  const pane = $ref<HTMLDivElement>();
  const at = $derived(Math.max(0, Math.min(index, data.length - 1)));
  const open = $derived(shown && index >= 0 && data.length > 0);
  const angles = $derived(radar ? spokes(data.length, wedge) : []);
  const angle = $derived(radar ? (angles[at] ?? 0) : far < 0 ? (wedge.start + (turnsOf(data, keys, wedge, domain)[0]?.[at]?.end ?? wedge.start)) / 2 : turn);
  const ring = $derived(between(inner, outer, (at + 0.5) / Math.max(1, data.length)));
  const spot = $derived(`--d:${far >= 0 ? `${far}px` : radar ? middleOf(inner, outer) : lengthOf(ring)};${direction(angle)}`);
  const points = $derived(dots.map(({ line }) => webOf(data, fields[line]!, fields, { inner, outer, wedge }).points[at]));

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
    const frame = area.closest(".recharts-wrapper")!.getBoundingClientRect();
    const half = Math.min(box.width, box.height) / 2;
    const hit = pointed(event.clientX - frame.left - frame.width / 2, event.clientY - frame.top - frame.height / 2, wedge);
    const [low, high] = [resolve(inner, half), resolve(outer, half)];
    if (!hit || hit.radius === 0 || hit.radius < low || hit.radius > high || data.length === 0) {
      shown = false;
      return;
    }
    index = radar ? nearest(angles, hit.angle, 360) : Math.min(data.length - 1, Math.floor(((hit.radius - low) / (high - low)) * data.length));
    far = radar ? hit.radius : low + ((high - low) * (index + 0.5)) / data.length;
    turn = hit.angle;
    shown = true;
  };

  const press = (event: KeyboardEvent) => {
    row = Math.max(0, Math.min(row, data.length - 1));
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Escape") shown = false;
    else if (event.key === "Enter") {
      index = row;
      far = -1;
      shown = !shown;
    } else if (step) {
      event.preventDefault();
      if (row + step < 0 || row + step >= data.length) return;
      index = row += step;
      far = -1;
      shown = true;
    }
  };

  return (
    <div
      ref={area}
      class={LAYER}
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
        index = row = Math.max(0, Math.min(row, data.length - 1));
        far = -1;
        shown = true;
      }}
      onBlur={() => (shown = false)}
    >
      <div class="contents" aria-hidden="true">
        <svg class={`polar-room polar-origin pointer-events-none z-12 ${open ? "" : "invisible"}`}>
          {cursor && radar && <line class="recharts-tooltip-cursor polar-spoke" x2="1" stroke="var(--border)" style={`--turn:${angle};--i:${lengthOf(inner)};--o:${lengthOf(outer)}`} />}
          {cursor && !radar && <circle class="recharts-tooltip-cursor polar-edge" pathLength="360" stroke="var(--border)" style={`--a:${wedge.start};--b:${wedge.end};--from:${wedge.start};--e:${lengthOf(ring)}`} />}
          {dots.map(({ size, fill, opacity }, i) => (
            <g class="polar-spot" style={`--d:${points[i]?.far ?? "0px"};${direction(angle)}`} visibility={points[i] && !points[i].empty ? undefined : "hidden"}>
              <circle class="recharts-dot recharts-active-dot forced-color-adjust-none" r={size / 2} fill={fill} opacity={opacity} />
            </g>
          ))}
        </svg>
      </div>
      <div ref={pane} class={`${PANE} polar-pane ${open ? "" : "invisible"}`} style={`--off:${offset}px;${spot}`} role="status" aria-atomic="true" aria-live={far < 0 ? "polite" : "off"}>
        <ChartPoint.Provider value={{ index: at }}>{children}</ChartPoint.Provider>
      </div>
    </div>
  );
}
