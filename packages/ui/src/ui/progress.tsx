import type { Children } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

interface Shown {
  value: number | null;
  text: string;
  percent: number | null;
  status: Status;
  label: string;
}
type Status = "indeterminate" | "progressing" | "complete";

const Bar = $context<Shown>({ value: null, text: "", percent: null, status: "indeterminate", label: "" });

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
  const text = $derived(write(value, locale, options, scale));
  const status = $derived(statusOf(value, max));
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
      aria-valuetext={value == null ? "indeterminate progress" : text}
      data-indeterminate={status === "indeterminate" ? "" : undefined}
      data-progressing={status === "progressing" ? "" : undefined}
      data-complete={status === "complete" ? "" : undefined}
    >
      <Bar.Provider value={{ value, text, percent: value == null ? null : ((value - min) * 100) / (max - min), status, label }}>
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

export function ProgressTrack({ class: look, ...props }: Props<"div">) {
  return <div data-slot="progress-track" class={cn("cn-progress-track relative flex w-full items-center overflow-x-hidden", look)} {...props} />;
}

export function ProgressIndicator({ class: look, ...props }: Props<"div">) {
  const bar = $use(Bar);
  return (
    <div
      data-slot="progress-indicator"
      class={cn("cn-progress-indicator h-full transition-all", look)}
      {...props}
      style={bar.percent == null ? {} : { "inset-inline-start": "0", height: "inherit", width: `${bar.percent}%` }}
    />
  );
}

export function ProgressLabel({ class: look, ...props }: Props<"span">) {
  const bar = $use(Bar);
  return <span data-slot="progress-label" id={bar.label} role="presentation" class={cn("cn-progress-label", look)} {...props} />;
}

export function ProgressValue({
  class: look,
  children,
  ...props
}: Omit<Props<"span">, "children"> & { children?: (text: string, value: number | null) => Children }) {
  const bar = $use(Bar);
  return (
    <span data-slot="progress-value" aria-hidden="true" class={cn("cn-progress-value", look)} {...props}>
      {children ? children(bar.value == null ? "indeterminate" : bar.text, bar.value) : bar.text}
    </span>
  );
}
