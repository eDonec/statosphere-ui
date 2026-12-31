import type { Children } from "statosphere";
import { type Zone, angleOf, zoneAt } from "../lib/chart/zone";
import { ChartPoint } from "./point";

export interface TipSpot {
  look: string;
  at?: number;
  zone?: Zone;
}

export interface TipProps {
  cursor: boolean;
  defaultIndex?: number;
  offset: number;
  children: Children;
}

type Way = "across" | "upright" | "pie" | "radar" | "radial";

const LAYER = { across: "chart-tip relative col-start-2 row-start-3", upright: "chart-tip relative col-start-2 row-start-3", pie: "polar-tip relative", radar: "polar-tip relative", radial: "polar-tip relative" } as const;

export function Tip({ spots, way, label, defaultIndex, offset, marks, children }: { spots: readonly TipSpot[]; way: Way; label?: string; defaultIndex?: number; offset: number; marks?: Children; children: Children }) {
  const given = defaultIndex !== undefined && defaultIndex >= 0 ? defaultIndex : -1;
  const round = way === "pie" || way === "radar" || way === "radial";

  let index = $state(given);
  let shown = $state(given >= 0);
  let row = $state(Math.max(0, given));
  let pointed = $state("");
  const area = $ref<HTMLDivElement>();
  const at = $derived(Math.max(0, Math.min(index, spots.length - 1)));
  const open = $derived(shown && spots.length > 0);

  const show = (at: number) => {
    index = row = at;
    pointed = "";
    shown = true;
  };

  const point = (event: PointerEvent) => {
    const box = area.getBoundingClientRect();
    let hit = -1;
    if (round) {
      const frame = way === "pie" ? box : area.closest(".recharts-wrapper")!.getBoundingClientRect();
      const [x, y] = [event.clientX - frame.left - frame.width / 2, event.clientY - frame.top - frame.height / 2];
      if (way === "pie" || x || y) hit = zoneAt(spots.map(({ zone }) => zone!), x, y, Math.min(box.width, box.height) / 2);
      if (hit >= 0) pointed = way === "radar" ? `--d:${Math.hypot(x, y)}px` : way === "radial" ? `--turn:${angleOf(x, y)}` : "--p:0";
    } else {
      const right = (event.clientX - box.left) / box.width;
      const down = (event.clientY - box.top) / box.height;
      const share = way === "upright" ? down : right;
      hit = spots.reduce((best, { at }, i) => (Math.abs(at! - share) < Math.abs(spots[best]!.at! - share) ? i : best), 0);
      pointed = way === "upright" ? `--x:${Math.max(0, right) * 100}cqw` : `--y:${Math.max(0, down) * 100}cqh`;
    }
    shown = hit >= 0;
    if (shown) index = hit;
  };

  const press = (event: KeyboardEvent) => {
    const now = Math.max(0, Math.min(row, spots.length - 1));
    const next = now + ({ ArrowLeft: -1, ArrowRight: 1 }[event.key] ?? 0) * (spots[0]?.at! > spots.at(-1)?.at! ? -1 : 1);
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
      class={`recharts-tooltip-layer min-h-0 touch-pan-y outline-none ${LAYER[way]}`}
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
      <div class={round ? "polar-looks contents" : "contents"} style={spots[at]?.look}>
        {marks && (
          <div hidden={!open} class="contents" aria-hidden="true">
            {marks}
          </div>
        )}
        <div
          hidden={!open}
          class={`recharts-tooltip-wrapper chart-pane pointer-events-none absolute top-0 left-0 z-20 w-max transition-[translate] duration-400 motion-reduce:transition-none ${round ? "polar-turn polar-pane" : ""}`}
          style={`--off:${offset}px;${pointed}`}
          role="status"
          aria-atomic="true"
          aria-live={pointed ? "off" : "polite"}
        >
          <ChartPoint.Provider value={{ index: at }}>{children}</ChartPoint.Provider>
        </div>
      </div>
    </div>
  );
}
