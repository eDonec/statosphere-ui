import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";

export type SeparatorProps = Props<"div"> & { orientation?: "horizontal" | "vertical"; render?: Render };

export function Separator({ class: look, orientation = "horizontal", render, children, ...props }: SeparatorProps) {
  const own = cn("shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch", look);
  return render ? (
    <Part
      render={render}
      attributes={{
        "data-slot": "separator",
        role: "separator",
        "aria-orientation": orientation,
        "data-orientation": orientation,
        ...(props as Attributes),
        class: own,
      }}
    >
      {children}
    </Part>
  ) : (
    <div data-slot="separator" role="separator" {...props} class={own} aria-orientation={orientation} data-orientation={orientation}>
      {children}
    </div>
  );
}
