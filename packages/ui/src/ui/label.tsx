import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function Label({ class: look, children, ...props }: Props<"label">) {
  return (
    <label
      data-slot="label"
      {...props}
      class={cn(
        "cn-label flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed",
        look,
      )}
    >
      {children}
    </label>
  );
}
