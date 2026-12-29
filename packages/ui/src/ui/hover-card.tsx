import type { Children } from "statosphere";
import hover from "../behaviours/hover-card.client";
import quarter from "../behaviours/quarter.client";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import { FirstTrigger, Opening, type OpenProps } from "../lib/opening";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";
import { styled } from "../lib/style";

const HoverCardContext = $context<{ id: string; open: boolean }>({ id: "", open: false });

export interface HoverCardProps extends OpenProps {
  id?: string;
  handle?: string;
  children?: Children;
}

export function HoverCard({ id: given, handle, open, defaultOpen = false, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, children }: HoverCardProps) {
  const own = $id();
  const id = given ?? handle ?? own;
  return (
    <HoverCardContext.Provider value={{ id, open: open === undefined && defaultOpen }}>
      {children}
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId} />}
    </HoverCardContext.Provider>
  );
}

export type HoverCardTriggerProps = Props<"a"> & { render?: Render; handle?: string; delay?: number; closeDelay?: number };

export function HoverCardTrigger({ render, handle, delay = 600, closeDelay = 300, style, children, ...props }: HoverCardTriggerProps) {
  const root = $use(HoverCardContext);
  const id = handle ?? root.id;
  if (!id) throw new Error("A trigger that stands outside its hover card needs `handle`, the `handle` or `id` of the hover card.");
  const attributes = {
    "data-slot": "hover-card-trigger",
    "data-popup": id,
    "data-delay": delay,
    "data-close-delay": closeDelay,
    style: styled({ "anchor-name": `--${id}` }, style),
  };
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }} children={children} />
  ) : (
    <a {...attributes} {...props}>
      {children}
    </a>
  );
}

export type HoverCardContentProps = Omit<Props<"div">, "id"> & Placement & { render?: Render };

function HoverCardPopup({ render, options, children, ...props }: Props<"div"> & { render?: Render | undefined; options: { open?: true | undefined } }) {
  return render ? (
    <Part render={render} attributes={{ ...props, use: hover.with(options) } as Attributes}>
      {children}
    </Part>
  ) : (
    <div {...props} use={hover.with(options)}>
      {children}
    </div>
  );
}

export function HoverCardContent({ side = "bottom", align = "center", sideOffset = 4, alignOffset = 4, class: look, style, render, children, ...props }: HoverCardContentProps) {
  const { id, open } = $use(HoverCardContext);
  return (
    <div class="anchoring">
      <HoverCardPopup
        render={render}
        options={{ open: open || undefined }}
        id={id}
        popover="manual"
        data-slot="hover-card-content"
        data-side={side}
        data-align={align}
        class={cn(placed(side, align), "any-side cn-hover-card-content cn-hover-card-content-logical z-50 origin-(--transform-origin) outline-hidden", look)}
        style={styled(offsets(`--${id}`, sideOffset, alignOffset), style)}
        {...props}
      >
        {children}
      </HoverCardPopup>
      {align !== "center" && <span hidden use={quarter.with({ of: id })} />}
    </div>
  );
}
