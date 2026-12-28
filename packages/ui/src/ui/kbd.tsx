import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export function Kbd({ class: look, ...props }: Props<"kbd">) {
  return <kbd data-slot="kbd" class={cn("cn-kbd pointer-events-none inline-flex items-center justify-center select-none", look)} {...props} />;
}

export function KbdGroup({ class: look, ...props }: Props<"div">) {
  return <kbd data-slot="kbd-group" class={cn("cn-kbd-group inline-flex items-center", look)} {...props} />;
}
