import scrollArea from "../behaviours/scroll-area.client";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";

type Threshold = number | { xStart?: number; xEnd?: number; yStart?: number; yEnd?: number };

const edges = (threshold: Threshold) =>
  typeof threshold === "number" ? `${threshold} ${threshold} ${threshold} ${threshold}` : `${threshold.yStart ?? 0} ${threshold.xEnd ?? 0} ${threshold.yEnd ?? 0} ${threshold.xStart ?? 0}`;

export type ScrollAreaProps = Props<"div"> & { overflowEdgeThreshold?: Threshold; render?: Render };

export function ScrollArea({ class: look, children, overflowEdgeThreshold = 0, render, ...props }: ScrollAreaProps) {
  const own = cn("cn-scroll-area relative", look);
  const parts = (
    <>
      <div
        use={scrollArea}
        role="presentation"
        tabindex={0}
        data-slot="scroll-area-viewport"
        data-edges={edges(overflowEdgeThreshold)}
        class="cn-scroll-area-viewport size-full overflow-auto rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 [@media(scripting:enabled)]:no-scrollbar"
      >
        {children}
      </div>
      <ScrollBar />
      <div hidden data-scroll-corner class="absolute end-0 bottom-0 h-(--scroll-area-corner-height) w-(--scroll-area-corner-width)" />
    </>
  );
  return render ? (
    <Part render={render} attributes={{ role: "presentation", "data-slot": "scroll-area", "data-scroll-area": "", ...(props as Attributes), class: own }}>
      {parts}
    </Part>
  ) : (
    <div role="presentation" data-slot="scroll-area" data-scroll-area class={own} {...props}>
      {parts}
    </div>
  );
}

export type ScrollBarProps = Props<"div"> & { keepMounted?: boolean; orientation?: "horizontal" | "vertical"; render?: Render };

export function ScrollBar({ class: look, orientation = "vertical", keepMounted = false, render, ...props }: ScrollBarProps) {
  const own = cn(
    "cn-scroll-area-scrollbar absolute bottom-0 flex touch-none p-px transition-colors select-none",
    orientation === "vertical" ? "end-0 top-0 bottom-(--scroll-area-corner-height)" : "start-0 end-(--scroll-area-corner-width)",
    look,
  );
  const thumb = (
    <div
      data-slot="scroll-area-thumb"
      data-scroll-thumb
      data-orientation={orientation}
      class={cn("cn-scroll-area-thumb relative flex-1 bg-border", orientation === "vertical" ? "h-(--scroll-area-thumb-height)" : "w-(--scroll-area-thumb-width)")}
    />
  );
  const attributes = { "data-slot": "scroll-area-scrollbar", "data-scrollbar": "", "data-orientation": orientation, "data-keep-mounted": keepMounted || undefined };
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes), class: own }}>
      {thumb}
    </Part>
  ) : (
    <div hidden {...attributes} class={own} {...props}>
      {thumb}
    </div>
  );
}
