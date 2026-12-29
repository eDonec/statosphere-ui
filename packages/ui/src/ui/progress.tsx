import type { Children } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { styleText } from "../lib/style";
import { type Attributes, Part, type Render } from "../lib/slot";

interface Shown {
  value: number | null;
  text: string;
  percent: number | null;
  label: string;
}
type Status = "indeterminate" | "progressing" | "complete";

const Bar = $context<Shown>({ value: null, text: "", percent: null, label: "" });

export type ProgressProps = Props<"div"> & {
  value: number | null;
  min?: number;
  max?: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
};

const write = (value: number | null, locale: string, options: string, scale: number): string =>
  value == null ? "" : new Intl.NumberFormat(locale, JSON.parse(options)).format(value / scale);

const statusOf = (value: number | null, max: number): Status =>
  value == null || !Number.isFinite(value) ? "indeterminate" : value === max ? "complete" : "progressing";

export function Progress({ class: look, children, value, min = 0, max = 100, format, locale = "en-US", ...props }: ProgressProps) {
  const label = $id();
  const options = JSON.stringify(format ?? { style: "percent" });
  const scale = format ? 1 : 100;
  return (
    <div
      data-slot="progress"
      role="progressbar"
      aria-labelledby={children && !props["aria-label"] ? label : undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      class={cn("cn-progress-root flex flex-wrap gap-3", look)}
      {...props}
      aria-valuenow={value ?? undefined}
      aria-valuetext={value == null ? "indeterminate progress" : write(value, locale, options, scale)}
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
    </div>
  );
}

export function ProgressTrack({ class: look, render, children, ...props }: Props<"div"> & { render?: Render }) {
  const own = cn("cn-progress-track relative flex w-full items-center overflow-x-hidden", look);
  return render ? (
    <Part render={render} attributes={{ "data-slot": "progress-track", ...(props as Attributes), class: own }}>
      {children}
    </Part>
  ) : (
    <div data-slot="progress-track" class={own} {...props}>
      {children}
    </div>
  );
}

export function ProgressIndicator({ class: look, style, ...props }: Props<"div">) {
  const bar = $use(Bar);
  const own = styleText(style);
  return (
    <div
      data-slot="progress-indicator"
      class={cn("cn-progress-indicator h-full transition-all", look)}
      {...props}
      style={`${bar.percent == null ? "" : `inset-inline-start:0;height:inherit;width:${bar.percent}%;`}${own}`}
    />
  );
}

export function ProgressLabel({ class: look, render, children, ...props }: Props<"span"> & { render?: Render }) {
  const bar = $use(Bar);
  const own = cn("cn-progress-label", look);
  return render ? (
    <Part render={render} attributes={{ "data-slot": "progress-label", id: bar.label, role: "presentation", ...(props as Attributes), class: own }}>
      {children}
    </Part>
  ) : (
    <span data-slot="progress-label" id={bar.label} role="presentation" class={own} {...props}>
      {children}
    </span>
  );
}

export function ProgressValue({
  class: look,
  children,
  ...props
}: Omit<Props<"span">, "children"> & { children?: (text: string, value: number | null) => Children }) {
  const bar = $use(Bar);
  const classes = cn("cn-progress-value", look);
  let value = $state(bar.value);
  let text = $state(bar.text);
  const own = children ? children(value == null ? "indeterminate" : text, value) : null;
  return children ? (
    <span data-slot="progress-value" aria-hidden="true" class={classes} {...props}>
      {own}
    </span>
  ) : (
    <span data-slot="progress-value" aria-hidden="true" class={classes} {...props}>
      {bar.text}
    </span>
  );
}
