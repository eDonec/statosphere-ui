import type { Children } from "statosphere";
import { type Zone, angleOf, zoneAt } from "../lib/chart/zone";
import { ChartPoint } from "./point";

export interface TipPlace {
  values: readonly (number | null)[];
  zone?: Zone;
}

export const TipPlaces = $context<{ count: number; places: readonly TipPlace[] }>();

export interface TipProps {
  cursor: boolean;
  defaultIndex?: number;
  offset: number;
  children: Children;
}

type Way = "across" | "upright" | "pie" | "radar" | "radial";

const LAYER = { across: "chart-tip relative col-start-2 row-start-3", upright: "chart-tip relative col-start-2 row-start-3", pie: "polar-tip relative", radar: "polar-tip relative", radial: "polar-tip relative" } as const;

export function Tip({ half = 0, mirrored = false, base, way, label, defaultIndex, offset, marks, children }: { half?: number; mirrored?: boolean; base?: string; way: Way; label?: string; defaultIndex?: number; offset: number; marks?: Children; children: Children }) {
  const { count, places } = $use(TipPlaces);
  const round = way === "pie" || way === "radar" || way === "radial";

  const given = defaultIndex !== undefined && defaultIndex >= 0 ? defaultIndex : -1;

  let index = $state(given);
  let row = $state(given);
  let pointed = $state("");
  const area = $ref<HTMLDivElement>();
  const clamp = (at: number): number => Math.max(0, Math.min(at, count - 1));
  const at = $derived(clamp(index));
  const open = $derived(index >= 0 && count > 0);

  const show = (at: number) => {
    index = row = at;
    pointed = "";
  };

  const hide = () => {
    index = -1;
  };

  const point = (event: PointerEvent) => {
    const box = area.getBoundingClientRect();
    const frame = way === "radar" || way === "radial" ? area.closest(".recharts-wrapper")!.getBoundingClientRect() : box;
    const right = event.clientX - frame.left;
    const down = event.clientY - frame.top;
    if (round) {
      const x = right - frame.width / 2;
      const y = down - frame.height / 2;
      index = zoneAt(places, x, y, Math.min(box.width, box.height) / 2);
      pointed = way === "radar" ? `--d:${Math.hypot(x, y)}px` : way === "radial" ? `--turn:${angleOf(x, y)}` : " ";
    } else {
      const along = way === "upright" ? down / box.height : right / box.width;
      index = clamp(Math.round((mirrored ? 1 - along : along) * (count - 1 + 2 * half) - half));
      pointed = way === "upright" ? `--x:${right}px` : `--y:${down}px`;
    }
  };

  const press = (event: KeyboardEvent) => {
    const now = clamp(row);
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Escape" || (event.key === "Enter" && open)) hide();
    else if (event.key === "Enter") show(now);
    else if (by) {
      const next = mirrored ? now - by : now + by;
      event.preventDefault();
      if (next === clamp(next)) show(next);
    }
  };

  return (
    <div
      ref={area}
      class={`recharts-tooltip-layer min-h-0 touch-pan-y outline-none ${LAYER[way]}`}
      style={`--off:${offset}px`}
      role="application"
      tabindex={0}
      aria-label={label}
      onPointerDown={point}
      onPointerMove={point}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") hide();
      }}
      onKeyDown={press}
      onFocus={() => {
        if (area.matches(":focus-visible")) show(clamp(row));
      }}
      onBlur={hide}
    >
      <div class={round ? "polar-looks contents" : "contents"} hidden={!open} style={`--at:${at};--of:${count};${places[at]?.values.map((value, i) => `--v${i}:${value};`).join("") ?? ""}`}>
        <div class="contents" style={base}>
          {marks && (
            <div class="contents" aria-hidden="true">
              {marks}
            </div>
          )}
          <div
            class={`recharts-tooltip-wrapper chart-pane pointer-events-none absolute top-0 left-0 z-20 w-max transition-[translate] duration-400 motion-reduce:transition-none ${round ? "polar-turn polar-pane" : ""}`}
            style={pointed}
            role="status"
            aria-atomic="true"
            aria-live={pointed ? "off" : "polite"}
          >
            <ChartPoint.Provider value={{ index: at }}>{children}</ChartPoint.Provider>
          </div>
        </div>
      </div>
    </div>
  );
}
