import refusePress from "../behaviours/refuse-press.client";
import type { Props } from "../lib/props";
import { cn } from "../lib/cn";
import { Slot } from "../lib/slot";
import { styled } from "../lib/style";
import { variants, type VariantProps } from "../lib/variants";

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

export type ButtonProps = Props<"button"> & VariantProps<typeof buttonVariants>;

export function Button({
  class: look = "",
  variant = "default",
  size = "default",
  focusableWhenDisabled = false,
  disabled,
  "aria-disabled": ariaDisabled = null,
  "data-disabled": dataDisabled = null,
  children,
  style,
  ...props
}: ButtonProps & { focusableWhenDisabled?: boolean }) {
  const slot = $use(Slot);
  const own = cn(base, slot?.attributes.class, look);
  const held = slot?.attributes.disabled === true;
  const heldAria = slot?.attributes["aria-disabled"] ?? null;
  const heldData = slot?.attributes["data-disabled"] ?? null;
  return (
    <button
      type="button"
      data-slot="button"
      {...slot?.attributes}
      {...(focusableWhenDisabled ? { use: refusePress, tabindex: 0 } : {})}
      {...props}
      style={slot?.attributes.style ? styled(slot.attributes.style, style) : style}
      disabled={!focusableWhenDisabled && (disabled || held)}
      aria-disabled={focusableWhenDisabled && disabled ? "true" : (ariaDisabled ?? heldAria)}
      data-disabled={focusableWhenDisabled && disabled ? "" : (dataDisabled ?? heldData)}
      class={`${own} ${looks.variant[variant]} ${looks.size[size]}`}
    >
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </button>
  );
}
