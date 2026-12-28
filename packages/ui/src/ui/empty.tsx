import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { variants, type VariantProps } from "../lib/variants";

export function Empty({ class: look, ...props }: Props<"div">) {
  return (
    <div data-slot="empty" class={cn("cn-empty flex w-full min-w-0 flex-1 flex-col items-center justify-center text-center text-balance", look)} {...props} />
  );
}

export function EmptyHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="empty-header" class={cn("cn-empty-header flex max-w-sm flex-col items-center", look)} {...props} />;
}

const base = "cn-empty-media flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0";

const looks = {
  variant: {
    default: "cn-empty-media-default",
    icon: "cn-empty-media-icon",
  },
} as const;

const emptyMediaVariants = variants(base, { variants: looks, defaults: { variant: "default" } });

export function EmptyMedia({ class: look, variant = "default", ...props }: Props<"div"> & VariantProps<typeof emptyMediaVariants>) {
  const own = cn(base, look);
  return <div data-slot="empty-icon" {...props} data-variant={variant} class={`${own} ${looks.variant[variant]}`} />;
}

export function EmptyTitle({ class: look, ...props }: Props<"div">) {
  return <div data-slot="empty-title" class={cn("cn-empty-title cn-font-heading", look)} {...props} />;
}

export function EmptyDescription({ class: look, ...props }: Props<"p">) {
  return (
    <div
      data-slot="empty-description"
      class={cn("cn-empty-description text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", look)}
      {...props}
    />
  );
}

export function EmptyContent({ class: look, ...props }: Props<"div">) {
  return <div data-slot="empty-content" class={cn("cn-empty-content flex w-full max-w-sm min-w-0 flex-col items-center text-balance", look)} {...props} />;
}
