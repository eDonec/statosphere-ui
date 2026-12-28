import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export type SeparatorProps = Props<"div"> & { orientation?: "horizontal" | "vertical" };

export function Separator({ class: look, orientation = "horizontal", ...props }: SeparatorProps) {
  const own = cn("shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch", look);
  return <div data-slot="separator" role="separator" class={own} {...props} aria-orientation={orientation} data-orientation={orientation} />;
}
