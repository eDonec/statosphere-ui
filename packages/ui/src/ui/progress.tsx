import { type Children, Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { styleText } from "../lib/style";
import type { Render } from "../lib/slot";

interface Shown {
  value: number | null;
  text: string;
  percent: number | null;
  label: string;
}
type Status = "indeterminate" | "progressing" | "complete";

const Bar = $context<Shown>({ value: null, text: "", percent: null, label: "" });

export type ProgressProps = { render?: Render } & Props<"div"> & {
  value: number | null;
  min?: number;
  max?: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
  getAriaValueText?: (text: string, value: number | null) => string;
};

const write = (value: number | null, locale: string, options: string, scale: number): string =>
  value == null ? "" : new Intl.NumberFormat(locale, JSON.parse(options)).format(value / scale);

const statusOf = (value: number | null, max: number): Status =>
  value == null || !Number.isFinite(value) ? "indeterminate" : value === max ? "complete" : "progressing";

export function Progress({ class: look, children, value, min = 0, max = 100, format, locale = "en-US", "aria-valuetext": said, "aria-label": named, getAriaValueText, render, ...props }: ProgressProps) {
  const label = $id();
  const options = JSON.stringify(format ?? { style: "percent" });
  const scale = format ? 1 : 100;
  return (
    <Slot
      of={render ?? <div />}
      data-slot="progress"
      role="progressbar"
      aria-labelledby={children && !named ? label : undefined}
      aria-label={named}
      aria-valuemin={min}
      aria-valuemax={max}
      {...props}
      class={cn("cn-progress-root flex flex-wrap gap-3", look)}
      aria-valuenow={value ?? undefined}
      aria-valuetext={said ?? (getAriaValueText ? getAriaValueText(write(value, locale, options, scale), value) : value == null ? "indeterminate progress" : write(value, locale, options, scale))}
      data-indeterminate={statusOf(value, max) === "indeterminate" ? "" : undefined}
      data-progressing={statusOf(value, max) === "progressing" ? "" : undefined}
      data-complete={statusOf(value, max) === "complete" ? "" : undefined}
    >
      <Bar.Provider value={{ value, text: write(value, locale, options, scale), percent: value == null ? null : ((value - min) * 100) / (max - min), label }}>
        {children}
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
        <span role="presentation" class="sr-only">
          x
        </span>
      </Bar.Provider>
    </Slot>
  );
}

export function ProgressTrack({ class: look, render, children, ...props }: Props<"div"> & { render?: Render }) {
  const own = cn("cn-progress-track relative flex w-full items-center overflow-x-hidden", look);
  return (
    <Slot of={render ?? <div />} data-slot="progress-track" {...props} class={own}>
      {children}
    </Slot>
  );
}

export function ProgressIndicator({ class: look, style, children, render, ...props }: Props<"div"> & { render?: Render }) {
  const bar = $use(Bar);
  const own = styleText(style);
  return (
    <Slot
      of={render ?? <div />}
      data-slot="progress-indicator"
      {...props}
      class={cn("cn-progress-indicator h-full transition-all", look)}
      style={`${bar.percent == null ? "" : `inset-inline-start:0;height:inherit;width:${bar.percent}%;`}${own}`}
    >
      {children}
    </Slot>
  );
}

export function ProgressLabel({ class: look, render, children, ...props }: Props<"span"> & { render?: Render }) {
  const bar = $use(Bar);
  const own = cn("cn-progress-label", look);
  return (
    <Slot of={render ?? <span />} data-slot="progress-label" id={bar.label} role="presentation" {...props} class={own}>
      {children}
    </Slot>
  );
}

export function ProgressValue({
  class: look,
  children,
  render,
  ...props
}: Omit<Props<"span">, "children"> & { children?: (text: string, value: number | null) => Children } & { render?: Render }) {
  const bar = $use(Bar);
  return (
    <Slot of={render ?? <span />} data-slot="progress-value" aria-hidden="true" {...props} class={cn("cn-progress-value", look)}>
      {children ? children(bar.value == null ? "indeterminate" : bar.text, bar.value) : bar.text}
    </Slot>
  );
}
