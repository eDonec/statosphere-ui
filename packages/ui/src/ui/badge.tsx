import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";
import { variants, type VariantProps } from "../lib/variants";

const base =
  "cn-badge group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none";

const looks = {
  variant: {
    default: "cn-badge-variant-default",
    secondary: "cn-badge-variant-secondary",
    destructive: "cn-badge-variant-destructive",
    outline: "cn-badge-variant-outline",
    ghost: "cn-badge-variant-ghost",
    link: "cn-badge-variant-link",
  },
} as const;

export const badgeVariants = variants(base, { variants: looks, defaults: { variant: "default" } });

export function Badge({
  class: look,
  variant = "default",
  render,
  children,
  ...props
}: Props<"span"> & VariantProps<typeof badgeVariants> & { render?: Render }) {
  const own = cn(base, look);
  return render ? (
    <Part render={render} attributes={{ "data-slot": "badge", "data-variant": variant, ...(props as Attributes), class: `${own} ${looks.variant[variant]}` }}>
      {children}
    </Part>
  ) : (
    <span data-slot="badge" data-variant={variant} {...props} class={`${own} ${looks.variant[variant]}`}>
      {children}
    </span>
  );
}
