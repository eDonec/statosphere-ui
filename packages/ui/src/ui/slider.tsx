import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { quietly } from "../lib/quietly";
import { type Collision, clamp, move, type NumberFormat, percent, placeAt, type Scale, spaced, spoken, stepBy, toStep } from "../lib/slider";
import type { Render } from "../lib/slot";

type Value = number | readonly number[];
type Orientation = "horizontal" | "vertical";

const Drawing = $context<{
  values: readonly number[];
  min: number;
  max: number;
  step: number;
  orientation: Orientation;
  centred: boolean;
  disabled: boolean;
  name: string | undefined;
  form: string | undefined;
  label: string | undefined;
  labelledBy: string | undefined;
  describedBy: string | undefined;
  format: NumberFormat | null;
  locale: string | undefined;
}>();

const listOf = (value: Value, min: number, max: number): number[] => (typeof value === "number" ? [clamp(value, min, max)] : [...value].sort((a, b) => a - b));
const ends = (values: readonly number[], scale: Pick<Scale, "min" | "max">): readonly [from: string, to: string] => [
  values.length > 1 ? `${percent(values[0]!, scale)}%` : "0%",
  `${percent(values.at(-1)!, scale)}%`,
];

const places = {
  horizontal: {
    range: "start-(--from) end-[calc(100%-var(--to))]",
    thumb: "start-(--at) top-1/2 -translate-y-1/2",
    edge: "translate-x-[calc(var(--at)*-1)] rtl:translate-x-(--at)",
    centre: "-translate-x-1/2 rtl:translate-x-1/2",
    input: "",
  },
  vertical: {
    range: "bottom-(--from) top-[calc(100%-var(--to))]",
    thumb: "bottom-(--at) start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
    edge: "translate-y-(--at)",
    centre: "translate-y-1/2",
    input: "[direction:rtl] [writing-mode:vertical-lr]",
  },
};

function Parts() {
  const { values, orientation, centred, disabled, label, labelledBy, describedBy, format, locale, min, max, step, name, form } = $use(Drawing);
  const reach = $derived(ends(values, { min, max }));
  const place = places[orientation];
  return (
    <div
      data-orientation={orientation}
      data-disabled={disabled || undefined}
      class="cn-slider relative flex w-full touch-none items-center select-none noscript:flex-col data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col"
    >
      <div data-slot="slider-track" data-orientation={orientation}
        data-disabled={disabled || undefined} class="cn-slider-track relative grow overflow-hidden select-none noscript:hidden">
        <div
          data-slot="slider-range"
          data-orientation={orientation}
        data-disabled={disabled || undefined}
          style={{ "--from": reach[0], "--to": reach[1] }}
          class={`cn-slider-range absolute select-none data-horizontal:h-full data-vertical:w-full ${place.range}`}
        />
      </div>
      {values.map((value, index) => (
        <div
          key={index}
          data-slot="slider-thumb"
          data-index={index}
          data-orientation={orientation}
        data-disabled={disabled || undefined}
          style={{ "--at": `${percent(value, { min, max })}%` }}
          class={`cn-slider-thumb block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 noscript:contents absolute ${place.thumb} ${centred ? place.centre : place.edge}`}
        >
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            name={name}
            form={form}
            value={value}
            disabled={disabled}
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            aria-orientation={orientation}
            aria-valuenow={value}
            aria-valuetext={spoken(values, index, format, locale ?? "en-US")}
            class={`pointer-events-none absolute inset-0 m-0 size-full opacity-0 noscript:pointer-events-auto noscript:static noscript:accent-primary noscript:opacity-100 ${place.input}`}
          />
        </div>
      ))}
    </div>
  );
}

export type SliderProps = { render?: Render } & Omit<Props<"div">, "children" | "aria-label" | "aria-labelledby" | "aria-describedby"> & {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  value?: Value | null;
  defaultValue?: Value | null;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  minStepsBetweenValues?: number;
  orientation?: Orientation;
  disabled?: boolean;
  name?: string;
  form?: string;
  format?: NumberFormat | null;
  locale?: string | null;
  thumbAlignment?: "center" | "edge" | "edge-client-only";
  thumbCollisionBehavior?: Collision;
  onValueChange?: (value: number | number[], event: Event, activeThumbIndex: number) => void;
  onValueCommitted?: (value: number | number[], event: Event) => void;
};

export function Slider({
  class: look,
  value = null,
  defaultValue = null,
  min = 0,
  max = 100,
  step = 1,
  largeStep = 10,
  minStepsBetweenValues = 0,
  orientation = "horizontal",
  disabled = false,
  name,
  form,
  format = null,
  locale = null,
  thumbAlignment = "edge",
  thumbCollisionBehavior = "push",
  onValueChange,
  onValueCommitted,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  render,
  ...props
}: SliderProps) {
  const root = $ref<HTMLDivElement>();
  const scale = $derived<Scale>({ min, max, step, gap: step * minStepsBetweenValues });
  const vertical = orientation === "vertical";
  const single = $derived(!Array.isArray(value ?? defaultValue));

  let first = $state(listOf(value ?? defaultValue ?? min, min, max));
  let off = $state(disabled);

  const control = () => root.firstElementChild as HTMLDivElement;
  const inputs = () => [...root.querySelectorAll("input")];
  const current = () => inputs().map((input) => Number(input.ariaValueNow));
  const shaped = (values: number[]) => (single ? values[0]! : values);

  function paint(values: number[]) {
    const [from, to] = ends(values, scale);
    root.querySelector<HTMLElement>("[data-slot=slider-range]")!.style.cssText = `--from:${from};--to:${to}`;
    for (const [index, input] of inputs().entries()) {
      const at = values[index] ?? min;
      Object.assign(input, { min, max, step, value: at, disabled, ariaValueNow: at, ariaValueText: spoken(values, index, format, locale ?? undefined) });
      input.parentElement!.style.setProperty("--at", `${percent(at, scale)}%`);
    }
    for (const part of root.querySelectorAll("[data-orientation]")) part.toggleAttribute("data-disabled", disabled);
  }

  function change(next: number[], index: number, event: Event): boolean {
    let done = spaced(next, scale.gap) && String(next) !== String(value ?? current());
    if (done) {
      onValueChange?.(shaped(next), event, index);
      done = !event.defaultPrevented;
    }
    paint(done && value === null ? next : current());
    return done;
  }

  function set(to: number, index: number, event: Event) {
    const next = placeAt(current(), index, to, scale);
    if (change(next, index, event)) onValueCommitted?.(shaped(next), event);
  }

  function focus(index: number, visible = false) {
    inputs()[index]?.focus({ preventScroll: true, focusVisible: visible } as FocusOptions);
  }

  const edges = (part: Element) => {
    const { left, right, top, bottom } = part.getBoundingClientRect();
    return vertical ? ([bottom, top] as const) : root.matches(":dir(rtl)") ? ([right, left] as const) : ([left, right] as const);
  };

  function press(event: PointerEvent) {
    const pad = control();
    if (disabled || pad.onpointermove || event.button || event.defaultPrevented) return;
    const thumbs = inputs().map((input) => input.parentElement!);
    const along = (event: PointerEvent) => (vertical ? event.clientY : event.clientX);
    const off = (thumb: Element) => along(event) - (edges(thumb)[0] + edges(thumb)[1]) / 2;
    const hit = thumbs.findIndex((thumb) => thumb.contains(event.target as Node));
    const first = current();
    const id = event.pointerId;
    let index = hit;
    let moves = 0;
    let applied: number[] | null = null;
    if (hit < 0) index = thumbs.reduce((near, thumb, at) => (Math.abs(off(thumb)) <= Math.abs(off(thumbs[near]!)) ? at : near), 0);
    else while (first[index - 1] === max) index -= 1;
    const grip = hit < 0 ? 0 : off(thumbs[hit]!);

    const drag = (event: PointerEvent) => {
      const [start, end] = edges(pad);
      const [from, to] = edges(thumbs[index]!);
      const inset = thumbAlignment === "center" ? 0 : (to - from) / 2;
      const share = clamp((along(event) - grip - start - inset) / (end - start - inset * 2), 0, 1);
      const next = move(thumbCollisionBehavior, current(), first, index, clamp(toStep(min + (max - min) * share, scale), min, max), scale);
      if (!change(next.values, next.index, event)) return;
      applied = next.values;
      if (next.index !== index) focus((index = next.index));
    };
    const release = (event: PointerEvent) => {
      if (event.pointerId !== id) return;
      pad.onpointermove = pad.onpointerup = pad.onpointercancel = null;
      root.removeAttribute("data-dragging");
      if (applied && !disabled) onValueCommitted?.(shaped(applied), event);
    };

    pad.onpointerup = pad.onpointercancel = release;
    pad.onpointermove = (event) => {
      if (event.pointerId !== id || disabled) return;
      if (event.buttons === 0) return release(event);
      moves += 1;
      if (moves > 2) root.toggleAttribute("data-dragging", true);
      drag(event);
    };

    pad.setPointerCapture(id);
    focus(index);
    if (hit < 0) drag(event);
    event.preventDefault();
  }

  function key(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const index = inputs().indexOf(input);
    if (index < 0 || event.defaultPrevented) return;
    const values = current();
    const now = toStep(values[index]!, scale);
    const by = event.shiftKey ? largeStep : step;
    const ahead = root.matches(":dir(rtl)") ? -1 : 1;
    const ways: Record<string, number> = { ArrowUp: by, ArrowDown: -by, ArrowRight: by * ahead, ArrowLeft: -by * ahead, PageUp: largeStep, PageDown: -largeStep };
    const way = ways[event.key];
    const to = way
      ? stepBy(now, way, scale)
      : event.key === "Home"
        ? (values[index - 1] ?? min - scale.gap) + scale.gap
        : event.key === "End"
          ? (values[index + 1] ?? max + scale.gap) - scale.gap
          : undefined;
    if (to === undefined) return;
    if (!input.matches(":focus-visible")) {
      quietly(() => {
        input.blur();
        focus(index, true);
      });
    }
    set(to, index, event);
    event.preventDefault();
  }

  function raise(event: FocusEvent) {
    for (const input of inputs()) input.parentElement!.style.zIndex = input === event.target ? "1" : "";
  }

  function input(event: Event) {
    const input = event.target as HTMLInputElement;
    const asked = new Event("input", { cancelable: true });
    input.dispatchEvent(asked);
    set(input.valueAsNumber, inputs().indexOf(input), asked);
  }

  $effect(() => {
    paint(value === null ? current() : listOf(value, min, max));
    Object.assign(control(), { onpointerdown: press, onkeydown: key, oninput: input });
    root.addEventListener("focusin", raise);
    const owner = form ? document.getElementById(form) : root.closest("form");
    const reset = () => setTimeout(() => paint(listOf(value ?? defaultValue ?? min, min, max)));
    owner?.addEventListener("reset", reset);
    return () => owner?.removeEventListener("reset", reset);
  });

  return (
    <Slot
      of={render ?? <div />}
      role="group"
      data-slot="slider"
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      {...props}
      class={cn("data-horizontal:w-full data-vertical:h-full", look)}
      ref={root}
      data-orientation={orientation}
      data-disabled={disabled || undefined}
    >
      <Drawing.Provider
        value={{
          values: first,
          min,
          max,
          step,
          orientation,
          centred: thumbAlignment === "center",
          disabled: off,
          name,
          form,
          label,
          labelledBy,
          describedBy,
          format,
          locale: locale ?? undefined,
        }}
      >
        <Parts />
      </Drawing.Provider>
    </Slot>
  );
}
