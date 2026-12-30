import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";

export function Input({ class: look, render, ...props }: Props<"input"> & { render?: Render }) {
  return (
    <Slot
      of={render ?? <input />}
      data-slot="input"
      {...props}
      class={cn(
        "cn-input w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        look,
      )}
    />
  );
}
