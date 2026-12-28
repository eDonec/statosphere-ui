import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function Label({ class: look, ...props }: Props<"label">) {
  return (
    <label
      data-slot="label"
      class={cn("cn-label flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed", look)}
      {...props}
    />
  );
}
