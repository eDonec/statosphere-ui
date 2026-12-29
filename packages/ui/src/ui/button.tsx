import { Slot } from "statosphere";
import refusePress from "../behaviours/refuse-press.client";
import type { Props } from "../lib/props";
import { cn } from "../lib/cn";
import { variants, type VariantProps } from "../lib/variants";
import type { PartProps } from "../lib/slot";

const base =
  "cn-button group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0";

const looks = {
  variant: {
    default: "cn-button-variant-default",
    outline: "cn-button-variant-outline",
    secondary: "cn-button-variant-secondary",
    ghost: "cn-button-variant-ghost",
    destructive: "cn-button-variant-destructive",
    link: "cn-button-variant-link",
  },
  size: {
    default: "cn-button-size-default",
    xs: "cn-button-size-xs",
    sm: "cn-button-size-sm",
    lg: "cn-button-size-lg",
    icon: "cn-button-size-icon",
    "icon-xs": "cn-button-size-icon-xs",
    "icon-sm": "cn-button-size-icon-sm",
    "icon-lg": "cn-button-size-icon-lg",
  },
} as const;

export const buttonVariants = variants(base, { variants: looks, defaults: { variant: "default", size: "default" } });

export type ButtonProps = PartProps & VariantProps<typeof buttonVariants>;

export function Button({
  class: look,
  variant = "default",
  size = "default",
  focusableWhenDisabled = false,
  disabled,
  render,
  children,
  ...props
}: ButtonProps & { focusableWhenDisabled?: boolean }) {
  const own = cn(base, look);
  return (
    <Slot
      of={render ?? <button type="button" />}
      data-slot="button"
      tabindex={focusableWhenDisabled ? 0 : undefined}
      aria-disabled={focusableWhenDisabled && disabled ? "true" : undefined}
      data-disabled={focusableWhenDisabled && disabled ? "" : undefined}
      {...props}
      {...(focusableWhenDisabled ? { use: refusePress } : {})}
      disabled={!focusableWhenDisabled && disabled}
      class={`${own} ${looks.variant[variant]} ${looks.size[size]}`}
    >
      {children}
    </Slot>
  );
}
