import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render, Slot } from "../lib/slot";
import { styled } from "../lib/style";

const base =
  "cn-input w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

export function Input({ class: look, style, render, ...props }: Props<"input"> & { render?: Render }) {
  const slot = $use(Slot);
  return render ? (
    <Part render={render} attributes={{ "data-slot": "input", ...(props as Attributes), style, class: cn(base, look) }} />
  ) : (
    <input
      data-slot="input"
      {...slot?.attributes}
      {...props}
      style={slot?.attributes.style ? styled(slot.attributes.style, style) : style}
      class={cn(base, slot?.attributes.class, look)}
    />
  );
}
