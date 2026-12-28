import { changing, type ChangeDetails } from "../lib/change";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { quietly } from "../lib/quietly";
import { type Collision, clamp, move, type NumberFormat, percent, placeAt, type Scale, spaced, spoken, stepBy, toStep } from "../lib/slider";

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
    thumb: "bottom-(--at) left-1/2 -translate-x-1/2",
    edge: "translate-y-(--at)",
    centre: "translate-y-1/2",
    input: "[direction:rtl] [writing-mode:vertical-lr]",
  },
};

function Parts() {
  const { values, orientation, centred, disabled, label, labelledBy, describedBy, format, locale, ...input } = $use(Drawing);
  const [from, to] = ends(values, input);
  const place = places[orientation];
  const state = { "data-orientation": orientation, "data-disabled": disabled || undefined };
  return (
    <>
      <div data-slot="slider-track" {...state} class="cn-slider-track relative grow overflow-hidden select-none noscript:hidden">
        <div
          data-slot="slider-range"
          {...state}
          style={{ "--from": from, "--to": to }}
          class={`cn-slider-range absolute select-none data-horizontal:h-full data-vertical:w-full ${place.range}`}
        />
      </div>
      {values.map((value, index) => (
        <div
          data-slot="slider-thumb"
          data-index={index}
          {...state}
          style={{ "--at": `${percent(value, input)}%` }}
          class={cn("cn-slider-thumb block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 noscript:contents", "absolute", place.thumb, centred ? place.centre : place.edge)}
        >
          <input
            type="range"
            {...input}
            value={value}
            disabled={disabled}
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            aria-orientation={orientation}
            aria-valuenow={value}
            aria-valuetext={spoken(values, index, format, locale ?? "en-US")}
            class={cn("pointer-events-none absolute inset-0 m-0 size-full opacity-0 noscript:pointer-events-auto noscript:static noscript:accent-primary noscript:opacity-100", place.input)}
          />
        </div>
      ))}
    </>
  );
}

export type SliderChangeDetails = ChangeDetails & { activeThumbIndex: number };

export type SliderProps = Omit<Props<"div">, "children" | "aria-label" | "aria-labelledby" | "aria-describedby"> & {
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
  onValueChange?: (value: number | number[], details: SliderChangeDetails) => void;
  onValueCommitted?: (value: number | number[], details: ChangeDetails) => void;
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
  ...props
}: SliderProps) {
  const root = $ref<HTMLDivElement>();
  const control = $ref<HTMLDivElement>();
  let own = $state<Value>(defaultValue ?? min);
  const values = $derived(listOf(value ?? own, min, max));
  const scale = $derived<Scale>({ min, max, step, gap: step * minStepsBetweenValues });
  const vertical = orientation === "vertical";
  let pressed = $state(-1);
  let grip = $state(0);
  let finger = $state(-1);
  let moves = $state(0);
  let applied = $state<number[]>([]);
  let began = $state<number[]>([]);
  let reason = $state("");

  const inputs = () => [...root.querySelectorAll("input")];

  function paint() {
    const [from, to] = ends(values, scale);
    const range = root.querySelector<HTMLElement>("[data-slot=slider-range]")!;
    range.style.setProperty("--from", from);
    range.style.setProperty("--to", to);
    for (const [index, input] of inputs().entries()) {
      const at = values[index] ?? min;
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(at);
      input.ariaValueNow = String(at);
      input.disabled = disabled;
      input.parentElement!.style.setProperty("--at", `${percent(at, scale)}%`);
      const text = spoken(values, index, format, locale ?? undefined);
      if (text) input.setAttribute("aria-valuetext", text);
    }
    for (const part of root.querySelectorAll("[data-orientation]")) part.toggleAttribute("data-disabled", disabled);
  }

  const shaped = (next: number[]) => (typeof (value ?? own) === "number" ? next[0]! : next);

  function change(next: number[], index: number, why: string, event: Event): boolean {
    if (String(next) === String(value ?? own)) return false;
    const details = Object.assign(changing(event, why), { activeThumbIndex: index });
    onValueChange?.(shaped(next), details);
    if (details.isCanceled) return false;
    own = shaped(next);
    return true;
  }

  function set(to: number, index: number, why: string, event: Event) {
    const next = placeAt(values, index, to, scale);
    if (spaced(next, scale.gap) && change(next, index, why, event)) onValueCommitted?.(shaped(next), changing(event, why));
    paint();
  }

  function focus(index: number, visible: boolean) {
    inputs()[index]?.focus({ preventScroll: true, focusVisible: visible } as FocusOptions);
  }

  const middle = (input: HTMLInputElement) => {
    const box = input.parentElement!.getBoundingClientRect();
    return vertical ? box.top + box.height / 2 : box.left + box.width / 2;
  };

  function drag(event: PointerEvent, why: string) {
    const box = control.getBoundingClientRect();
    const thumb = inputs()[pressed]!.parentElement!.getBoundingClientRect();
    const inset = thumbAlignment === "center" ? 0 : (vertical ? thumb.height : thumb.width) / 2;
    const at = (vertical ? event.clientY : event.clientX) - grip;
    const from = vertical ? box.bottom - at : root.matches(":dir(rtl)") ? box.right - at : at - box.left;
    const share = clamp((from - inset) / ((vertical ? box.height : box.width) - inset * 2), 0, 1);
    const to = clamp(toStep(min + (max - min) * share, step, min), min, max);
    const next = move(thumbCollisionBehavior, values, began, pressed, to, scale);
    if (!spaced(next.values, scale.gap)) return;
    if (change(next.values, next.index, why, event)) {
      reason = why;
      applied = next.values;
      if (next.index !== pressed) focus((pressed = next.index), false);
    }
  }

  function press(event: PointerEvent) {
    if (disabled || event.button !== 0 || event.defaultPrevented || pressed >= 0) return;
    const all = inputs();
    const at = vertical ? event.clientY : event.clientX;
    const hit = all.findIndex((input) => input.parentElement!.contains(event.target as Node));
    let index = hit;
    if (hit < 0) {
      let nearest = Infinity;
      for (const [other, input] of all.entries()) {
        const far = Math.abs(at - middle(input));
        if (far <= nearest) [index, nearest] = [other, far];
      }
    } else while (index > 0 && values[index] === max && values[index - 1] === max) index -= 1;
    grip = hit < 0 ? 0 : at - middle(all[hit]!);
    began = values;
    pressed = index;
    finger = event.pointerId;
    moves = 0;
    reason = "";
    event.preventDefault();
    control.setPointerCapture(event.pointerId);
    focus(index, false);
    if (hit < 0) drag(event, "track-press");
  }

  function slide(event: PointerEvent) {
    if (pressed < 0 || disabled || event.pointerId !== finger) return;
    if (event.buttons === 0) return release(event);
    moves += 1;
    if (moves > 2) root.toggleAttribute("data-dragging", true);
    drag(event, "drag");
  }

  function release(event: PointerEvent) {
    if (pressed < 0 || event.pointerId !== finger) return;
    pressed = -1;
    root.removeAttribute("data-dragging");
    if (reason && !disabled) onValueCommitted?.(shaped(applied), changing(event, reason));
  }

  function key(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const index = inputs().indexOf(input);
    if (index < 0 || event.defaultPrevented) return;
    const now = toStep(values[index]!, step, min);
    const by = event.shiftKey ? largeStep : step;
    const ahead = root.matches(":dir(rtl)") ? -by : by;
    const keys: Record<string, number> = {
      ArrowUp: stepBy(now, by, scale),
      ArrowDown: stepBy(now, -by, scale),
      ArrowRight: stepBy(now, ahead, scale),
      ArrowLeft: stepBy(now, -ahead, scale),
      PageUp: stepBy(now, largeStep, scale),
      PageDown: stepBy(now, -largeStep, scale),
      Home: index > 0 ? values[index - 1]! + scale.gap : min,
      End: index < values.length - 1 ? values[index + 1]! - scale.gap : max,
    };
    const to = keys[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (!input.matches(":focus-visible")) {
      quietly(() => {
        input.blur();
        focus(index, true);
      });
    }
    set(to, index, "keyboard", event);
  }

  $effect(() => paint());
  $effect(() => {
    const { form } = root.querySelector("input")!;
    const reset = () => setTimeout(() => {
      own = defaultValue ?? min;
      paint();
    });
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  });

  return (
    <div
      role="group"
      data-slot="slider"
      {...props}
      ref={root}
      data-orientation={orientation}
      data-disabled={disabled || undefined}
      class={cn("data-horizontal:w-full data-vertical:h-full", look)}
    >
      <div
        ref={control}
        data-orientation={orientation}
        data-disabled={disabled || undefined}
        class="cn-slider relative flex w-full touch-none items-center select-none noscript:flex-col data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col"
        onPointerDown={press}
        onPointerMove={slide}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={key}
        onFocusIn={(event) => {
          for (const input of inputs()) input.parentElement!.style.zIndex = input === event.target ? "1" : "";
        }}
        onInput={(event) => {
          const input = event.target as HTMLInputElement;
          set(input.valueAsNumber, inputs().indexOf(input), "input-change", event);
        }}
      >
        <Drawing.Provider
          value={{
            values: listOf(value ?? defaultValue ?? min, min, max),
            min,
            max,
            step,
            orientation,
            centred: thumbAlignment === "center",
            disabled,
            name,
            form,
            label: props["aria-label"],
            labelledBy: props["aria-labelledby"],
            describedBy: props["aria-describedby"],
            format,
            locale: locale ?? undefined,
          }}
        >
          <Parts />
        </Drawing.Provider>
      </div>
    </div>
  );
}
