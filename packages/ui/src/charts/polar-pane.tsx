import type { Children } from "statosphere";
import type { Row } from "../lib/chart/layout";
import { type Spot, angleOf, zoneAt } from "../lib/chart/zone";
import { ChartData, ChartParts, type Parts } from "./parts";
import { ChartPoint } from "./point";
import { PolarChart } from "./polar-parts";

interface PaneProps {
  kind: "pie" | "radar" | "radial";
  spots: readonly Spot[];
  label?: string;
  cursor?: boolean;
  dots?: readonly { r: number; fill?: string; opacity?: number }[];
  defaultIndex?: number;
  offset: number;
  children: Children;
}

const lengthOf = ({ share, px }: { share: number; px: number }): string => `calc(var(--r)*${share} + ${px}px)`;

export function PolarPane({ kind, spots, label, cursor = false, dots = [], defaultIndex, offset, children }: PaneProps) {
  const parts = $use(ChartParts);
  const { pies, inner, outer, wedge } = $use(PolarChart);
  const pie = kind === "pie";
  const given = defaultIndex !== undefined && defaultIndex >= 0 ? defaultIndex : -1;

  let index = $state(given);
  let shown = $state(given >= 0);
  let row = $state(Math.max(0, given));
  let pointed = $state("");
  const area = $ref<HTMLDivElement>();
  const pane = $ref<HTMLDivElement>();
  const spot = $derived(spots[Math.max(0, Math.min(index, spots.length - 1))]);
  const open = $derived(shown && spot !== undefined);

  $effect(() => {
    if (open) pane.getBoundingClientRect();
    pane.style.transitionDuration = open ? "" : "0s";
  });

  const show = (at: number) => {
    index = row = at;
    pointed = "";
    shown = true;
  };

  const point = (event: PointerEvent) => {
    const box = area.getBoundingClientRect();
    const frame = pie ? box : area.closest(".recharts-wrapper")!.getBoundingClientRect();
    const [x, y] = [event.clientX - frame.left - frame.width / 2, event.clientY - frame.top - frame.height / 2];
    const hit = pie || x || y ? zoneAt(spots.map(({ zone }) => zone), x, y, Math.min(box.width, box.height) / 2) : -1;
    shown = hit >= 0;
    if (hit < 0) return;
    index = hit;
    pointed = kind === "radar" ? `;--d:${Math.hypot(x, y)}px` : kind === "radial" ? `;--turn:${angleOf(x, y)}` : ";";
  };

  const press = (event: KeyboardEvent) => {
    const now = Math.max(0, Math.min(row, spots.length - 1));
    const next = now + ({ ArrowLeft: -1, ArrowRight: 1 }[event.key] ?? 0);
    if (event.key === "Escape") shown = false;
    else if (event.key === "Enter") {
      const closes = shown;
      show(now);
      shown = !closes;
    } else if (next !== now) {
      event.preventDefault();
      if (spots[next]) show(next);
    }
  };

  return (
    <div
      ref={area}
      class="recharts-tooltip-layer polar-tip relative min-h-0 touch-pan-y outline-none"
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
        if (area.matches(":focus-visible")) show(Math.max(0, Math.min(row, spots.length - 1)));
      }}
      onBlur={() => (shown = false)}
    >
      {(cursor || dots.length > 0) && (
        <div class="contents" aria-hidden="true">
          <svg class={`polar-room polar-origin polar-turn pointer-events-none z-12 ${open ? "" : "invisible"}`} style={`--turn:${spot?.turn ?? 0};--e:${spot?.far ?? "0px"}`}>
            {cursor && kind === "radar" && <line class="recharts-tooltip-cursor polar-spoke" x2="1" stroke="var(--border)" style={`--i:${lengthOf(inner)};--o:${lengthOf(outer)}`} />}
            {cursor && kind === "radial" && <circle class="recharts-tooltip-cursor polar-edge" pathLength="360" stroke="var(--border)" style={`--a:${wedge.start};--b:${wedge.end};--from:${wedge.start}`} />}
            {dots.map(({ r, fill, opacity }, i) => (
              <g class="polar-spot" style={`--d:${spot?.dots[i] ?? "0px"}`} visibility={spot?.dots[i] ? undefined : "hidden"}>
                <circle class="recharts-dot recharts-active-dot forced-color-adjust-none" r={r} fill={fill} opacity={opacity} />
              </g>
            ))}
          </svg>
        </div>
      )}
      <div
        ref={pane}
        class={`recharts-tooltip-wrapper chart-pane polar-turn polar-pane pointer-events-none absolute top-0 left-0 z-20 w-max transition-[translate] duration-400 motion-reduce:transition-none ${open ? "" : "invisible"}`}
        style={`--off:${offset}px;--turn:${spot?.turn ?? 0};--d:${spot?.far ?? "0px"}${pointed}`}
        role="status"
        aria-atomic="true"
        aria-live={pointed ? "off" : "polite"}
      >
        {pie ? (
          pies.map((one, i) => (
            <div hidden={(spot?.pie ?? 0) !== i}>
              <Told data={one.data} parts={parts} at={one.at} index={spot?.row ?? 0} nameKey={one.nameKey}>
                {children}
              </Told>
            </div>
          ))
        ) : (
          <ChartPoint.Provider value={{ index: spot?.row ?? 0 }}>{children}</ChartPoint.Provider>
        )}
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
