import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { Slot } from "../lib/slot";
import { styled } from "../lib/style";

export function Input({ class: look, style, ...props }: Props<"input">) {
  const slot = $use(Slot);
  return (
    <input
      data-slot="input"
      {...slot?.attributes}
      {...props}
      style={slot?.attributes.style ? styled(slot.attributes.style, style) : style}
      class={cn(
        "cn-input w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        slot?.attributes.class,
        look,
      )}
    />
  );
}
