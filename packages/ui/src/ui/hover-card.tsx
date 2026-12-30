import { Slot } from "statosphere";
import hover from "../behaviours/hover-card.client";
import quarter from "../behaviours/quarter.client";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import { FirstTrigger, Opening, type OpenProps } from "../lib/opening";
import { OffsetBy } from "../lib/offset-by";
import { Payload, type PayloadChildren, written } from "../lib/payload";
import type { Props } from "../lib/props";
import { styled } from "../lib/style";
import type { Render } from "../lib/slot";

const HoverCardContext = $context<{ id: string; open: boolean }>({ id: "", open: false });

export interface HoverCardProps<Payload = unknown> extends OpenProps {
  id?: string;
  handle?: string;
  children?: PayloadChildren<Payload>;
}

export function HoverCard<Given>({ id: given, handle, open, defaultOpen = false, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, children }: HoverCardProps<Given>) {
  const own = $id();
  const id = given ?? handle ?? own;
  return (
    <HoverCardContext.Provider value={{ id, open: open === undefined && defaultOpen }}>
      {typeof children === "function" ? <Payload id={id}>{children}</Payload> : children}
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId ?? ""} />}
    </HoverCardContext.Provider>
  );
}

export type HoverCardTriggerProps = Props<"a"> & { payload?: unknown; render?: Render; handle?: string; delay?: number; closeDelay?: number };

export function HoverCardTrigger({ payload, render, handle, delay = 600, closeDelay = 300, style, children, ...props }: HoverCardTriggerProps) {
  const root = $use(HoverCardContext);
  const id = handle ?? root.id;
  if (!id) throw new Error("A trigger that stands outside its hover card needs `handle`, the `handle` or `id` of the hover card.");
  return (
    <Slot
      of={render ?? <a />}
      data-slot="hover-card-trigger"
      data-payload={written(payload)}
      data-popup={id}
      data-delay={delay}
      data-close-delay={closeDelay}
      style={styled({ "--a-over": `--${id},` }, style)}
      {...props}
    >
      {children}
    </Slot>
  );
}

export type HoverCardContentProps = { render?: Render } & Omit<Props<"div">, "id"> & Placement;

export function HoverCardContent({ side = "bottom", align = "center", sideOffset, alignOffset, class: look, style, children, render, ...props }: HoverCardContentProps) {
  const { id, open } = $use(HoverCardContext);
  return (
    <div class="anchoring">
      <Slot
        of={render ?? <div />}
        id={id}
        popover="manual"
        data-slot="hover-card-content"
        data-side={side}
        data-align={align}
        style={styled(offsets(`--${id}`, sideOffset ?? 4, alignOffset ?? 4), style)}
        {...props}
        class={cn(placed(side, align), "any-side cn-hover-card-content cn-hover-card-content-logical z-50 origin-(--transform-origin) outline-hidden", look)}
        data-begin={open ? "" : undefined}
        use={hover}
      >
        {children}
      </Slot>
      {(typeof sideOffset === "function" || typeof alignOffset === "function") && <OffsetBy id={id} side={typeof sideOffset === "function" ? sideOffset : undefined} align={typeof alignOffset === "function" ? alignOffset : undefined} />}
      {align !== "center" && <span hidden use={quarter.with({ of: id })} />}
    </div>
  );
}
