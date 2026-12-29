import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { variants, type VariantProps } from "../lib/variants";
import { Label } from "./label";
import { Separator } from "./separator";

export function FieldSet({ class: look, ...props }: Props<"fieldset">) {
  return <fieldset data-slot="field-set" class={cn("cn-field-set flex flex-col", look)} {...props} />;
}

export function FieldLegend({ class: look, variant = "legend", ...props }: Props<"legend"> & { variant?: "legend" | "label" }) {
  return <legend data-slot="field-legend" class={cn("cn-field-legend", look)} {...props} data-variant={variant} />;
}

export function FieldGroup({ class: look, ...props }: Props<"div">) {
  return <div data-slot="field-group" class={cn("cn-field-group group/field-group @container/field-group flex w-full flex-col", look)} {...props} />;
}

const looks = {
  orientation: {
    vertical: "cn-field-orientation-vertical flex-col [&>*]:w-full [&>.sr-only]:w-auto",
    horizontal:
      "cn-field-orientation-horizontal flex-row items-center has-[>[data-slot=field-content]]:items-start [&>*]:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
    responsive:
      "cn-field-orientation-responsive flex-col [&>*]:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:[&>*]:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:[&>*]:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
  },
} as const;

const fieldVariants = variants("cn-field group/field flex w-full", { variants: looks, defaults: { orientation: "vertical" } });

export function Field({
  class: look,
  orientation = "vertical",
  "data-invalid": invalid,
  "data-disabled": disabled,
  ...props
}: Props<"div"> & VariantProps<typeof fieldVariants>) {
  const own = {
    vertical: fieldVariants({ orientation: "vertical", class: look }),
    horizontal: fieldVariants({ orientation: "horizontal", class: look }),
    responsive: fieldVariants({ orientation: "responsive", class: look }),
  };
  return (
    <div
      role="group"
      data-slot="field"
      {...props}
      data-orientation={orientation}
      data-invalid={invalid && invalid !== "false" ? "true" : undefined}
      data-disabled={disabled && disabled !== "false" ? "true" : undefined}
      class={own[orientation]}
    />
  );
}

export function FieldContent({ class: look, ...props }: Props<"div">) {
  return <div data-slot="field-content" class={cn("cn-field-content group/field-content flex flex-1 flex-col leading-snug", look)} {...props} />;
}

export function FieldLabel({ class: look, ...props }: Props<"label">) {
  return (
    <Label
      data-slot="field-label"
      class={cn("cn-field-label group/field-label peer/field-label flex w-fit", "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col", look)}
      {...props}
    />
  );
}

export function FieldTitle({ class: look, ...props }: Props<"div">) {
  return <div data-slot="field-label" class={cn("cn-field-title flex w-fit items-center", look)} {...props} />;
}

export function FieldDescription({ class: look, ...props }: Props<"p">) {
  return (
    <p
      data-slot="field-description"
      class={cn(
        "cn-field-description leading-normal font-normal group-has-data-horizontal/field:text-balance",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        look,
      )}
      {...props}
    />
  );
}

export function FieldSeparator({ children, class: look, ...props }: Props<"div">) {
  return (
    <div data-slot="field-separator" data-content={children ? "true" : "false"} class={cn("cn-field-separator relative", look)} {...props}>
      <Separator class="absolute inset-0 top-1/2" />
      {children ? (
        <span class="cn-field-separator-content relative mx-auto block w-fit bg-background" data-slot="field-separator-content">
          {children}
        </span>
      ) : null}
    </div>
  );
}

const messages = (errors: readonly ({ message?: string } | null)[]): string[] => [...new Set(errors.map((error) => error?.message ?? ""))];

export function FieldError({ class: look, children, errors = [], ...props }: Props<"div"> & { errors?: ({ message?: string } | null)[] }) {
  const given = Boolean(children);
  const all = $derived(messages(given ? [] : errors));
  const shown = $derived(all.filter((message) => message !== ""));
  return (
    <div role="alert" data-slot="field-error" class={cn("cn-field-error font-normal", look)} {...props} hidden={!given && shown.length === 0}>
      {children}
      {all.length === 1 ? (all[0] ?? "") : ""}
      {all.length > 1 && (
        <ul class="ms-4 flex list-disc flex-col gap-1">
          {shown.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
