import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { variants, type VariantProps } from "../lib/variants";

const base = "cn-alert group/alert relative w-full";

const looks = {
  variant: {
    default: "cn-alert-variant-default",
    destructive: "cn-alert-variant-destructive",
  },
} as const;

const alertVariants = variants(base, { variants: looks, defaults: { variant: "default" } });

export function Alert({ class: look, variant = "default", ...props }: Props<"div"> & VariantProps<typeof alertVariants>) {
  const own = cn(base, look);
  return <div data-slot="alert" role="alert" {...props} class={`${own} ${looks.variant[variant]}`} />;
}

export function AlertTitle({ class: look, ...props }: Props<"div">) {
  return <div data-slot="alert-title" class={cn("cn-alert-title [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", look)} {...props} />;
}

export function AlertDescription({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="alert-description"
      class={cn("cn-alert-description [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", look)}
      {...props}
    />
  );
}

export function AlertAction({ class: look, ...props }: Props<"div">) {
  return <div data-slot="alert-action" class={cn("cn-alert-action", look)} {...props} />;
}
