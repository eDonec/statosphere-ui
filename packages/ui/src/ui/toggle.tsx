import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";
import { variants, type VariantProps } from "../lib/variants";

const base =
  "cn-toggle group/toggle inline-flex items-center justify-center whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0";

export const looks = {
  variant: {
    default: "cn-toggle-variant-default",
    outline: "cn-toggle-variant-outline",
  },
  size: {
    default: "cn-toggle-size-default",
    sm: "cn-toggle-size-sm",
    lg: "cn-toggle-size-lg",
  },
} as const;

export const toggleVariants = variants(base, { variants: looks, defaults: { variant: "default", size: "default" } });

export type ToggleProps = Omit<Props<"button">, "onClick"> &
  VariantProps<typeof toggleVariants> & {
    pressed?: boolean | null;
    defaultPressed?: boolean;
    render?: Render;
    onClick?: (event: MouseEvent) => void;
    onPressedChange?: (pressed: boolean, event: MouseEvent) => void;
  };

export function Toggle({
  class: look,
  variant = "default",
  size = "default",
  pressed = null,
  defaultPressed = false,
  onClick,
  onPressedChange,
  render,
  children,
  ...props
}: ToggleProps) {
  let own = $state(defaultPressed);
  const on = $derived(pressed ?? own);
  const fixed = cn(base, look);
  return (
    <Slot
      of={render ?? <button />}
      type={render ? undefined : "button"}
      data-slot="toggle"
      {...props}
      aria-pressed={on}
      class={`${fixed} ${looks.variant[variant]} ${looks.size[size]}`}
      onClick={(event) => {
        onClick?.(event);
        const next = !on;
        if (!event.defaultPrevented) onPressedChange?.(next, event);
        if (!event.defaultPrevented) own = next;
      }}
    >
      {children}
    </Slot>
  );
}
