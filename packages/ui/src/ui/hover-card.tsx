import type { Children } from "statosphere";
import hover from "../behaviours/hover.client";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";

const HoverCardContext = $context<{ id: string; open: boolean }>();

export interface HoverCardProps {
  id?: string;
  defaultOpen?: boolean;
  children?: Children;
}

export function HoverCard({ id, defaultOpen = false, children }: HoverCardProps) {
  const own = $id();
  return <HoverCardContext.Provider value={{ id: id ?? own, open: defaultOpen }}>{children}</HoverCardContext.Provider>;
}

export type HoverCardTriggerProps = Props<"a"> & { render?: Render; delay?: number; closeDelay?: number };

export function HoverCardTrigger({ render, delay = 600, closeDelay = 300, style, children, ...props }: HoverCardTriggerProps) {
  const { id } = $use(HoverCardContext);
  const attributes = {
    "data-slot": "hover-card-trigger",
    "data-popup": id,
    "data-delay": delay,
    "data-close-delay": closeDelay,
    style: { "anchor-name": `--${id}`, ...(style as object | undefined) },
  };
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }} children={children} />
  ) : (
    <a {...attributes} {...props}>
      {children}
    </a>
  );
}

export type HoverCardContentProps = Omit<Props<"div">, "id"> & Placement;

export function HoverCardContent({ side = "bottom", align = "center", sideOffset = 4, alignOffset = 4, class: look, style, ...props }: HoverCardContentProps) {
  const { id, open } = $use(HoverCardContext);
  return (
    <div class="anchoring">
      <div
        id={id}
        popover="manual"
        data-slot="hover-card-content"
        data-side={side}
        data-align={align}
        class={cn(placed(side, align), "any-side cn-hover-card-content cn-hover-card-content-logical z-50 origin-(--transform-origin) outline-hidden", look)}
        style={{ ...offsets(`--${id}`, sideOffset, alignOffset), ...(style as object | undefined) }}
        {...props}
        use={hover.with({ card: true, open: open || undefined })}
      />
    </div>
  );
}
