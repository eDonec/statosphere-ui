import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";

export type SeparatorProps = Props<"div"> & { orientation?: "horizontal" | "vertical"; render?: Render };

export function Separator({ class: look, orientation = "horizontal", render, children, ...props }: SeparatorProps) {
  const own = cn("shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch", look);
  return (
    <Slot of={render ?? <div />} data-slot="separator" role="separator" aria-orientation={orientation} data-orientation={orientation} {...props} class={own}>
      {children}
    </Slot>
  );
}
