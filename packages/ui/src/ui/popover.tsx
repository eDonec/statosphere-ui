import asButton from "../behaviours/as-button.client";
import hover from "../behaviours/hover.client";
import popover from "../behaviours/popover.client";
import popoverFocus from "../behaviours/popover-focus.client";
import quarter from "../behaviours/quarter.client";
import severalTriggers from "../behaviours/several-triggers.client";
import shield from "../behaviours/shield.client";
import { type Children, Slot } from "statosphere";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import { FirstTrigger, Opening, type OpenProps } from "../lib/opening";
import { FocusBy, type FocusWish } from "../lib/focus-by";
import { OffsetBy } from "../lib/offset-by";
import { Payload, type PayloadChildren, written } from "../lib/payload";
import type { Props } from "../lib/props";
import { styled } from "../lib/style";
import type { ButtonPartProps, Render } from "../lib/slot";

interface Root {
  id: string;
  modal: boolean;
  open: boolean;
}

const PopoverContext = $context<Root>({ id: "", modal: false, open: false });

export interface PopoverProps<Payload = unknown> extends OpenProps {
  id?: string;
  handle?: string;
  modal?: boolean;
  children?: PayloadChildren<Payload>;
}

interface Triggers {
  hover: boolean;
  count: number;
}

const PopoverTriggers = $context<Triggers | null>(null);

const count = (all: Triggers | null, hover: boolean): void => {
  if (!all) return;
  all.count += 1;
  if (hover) all.hover = true;
};

function PopoverParts({ id, all, apart }: { id: string; all: Triggers; apart: boolean }) {
  return (
    <>
      {(all.hover || apart) && <span hidden use={hover.with({ for: id })} />}
      {(all.count !== 1 || apart) && <span hidden use={severalTriggers.with({ of: id })} />}
    </>
  );
}

export function Popover<Given>({ id: given, handle, modal = false, open, defaultOpen = false, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, children }: PopoverProps<Given>) {
  const own = $id();
  const id = given ?? handle ?? own;
  const all: Triggers = { hover: false, count: 0 };
  return (
    <PopoverContext.Provider value={{ id, modal, open: open === undefined && defaultOpen }}>
      <PopoverTriggers.Provider value={all}>{typeof children === "function" ? <Payload id={id}>{children}</Payload> : children}</PopoverTriggers.Provider>
      <PopoverParts id={id} all={all} apart={!!handle} />
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId ?? ""} />}
    </PopoverContext.Provider>
  );
}

export type PopoverTriggerProps = ButtonPartProps & { payload?: unknown; handle?: string; openOnHover?: boolean; delay?: number; closeDelay?: number };

export function PopoverTrigger({ handle, openOnHover = false, delay = 300, closeDelay = 0, nativeButton = true, payload, disabled, "data-off": refused, "data-delay": wait, "data-close-delay": rest, render, style, children, type, ...props }: PopoverTriggerProps & { "data-off"?: string; "data-delay"?: number; "data-close-delay"?: number }) {
  const root = $use(PopoverContext);
  const id = handle ?? root.id;
  if (!id) throw new Error("A trigger that stands outside its popover needs `handle`, the `handle` or `id` of the popover.");
  const all = $use(PopoverTriggers);
  if (!handle) count(all, openOnHover);
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      data-slot="popover-trigger"
      aria-haspopup="dialog"
      aria-expanded="false"
      popovertarget={id}
      role={nativeButton ? undefined : "button"}
      use={nativeButton ? undefined : asButton}
      disabled={nativeButton && !!disabled}
      style={styled({ "--a-open": `--${id}` }, style)}
      data-payload={written(payload)}
      data-popup={openOnHover ? id : undefined}
      aria-disabled={!nativeButton && disabled ? "true" : undefined}
      data-disabled={!nativeButton && disabled ? "" : undefined}
      tabindex={nativeButton ? undefined : disabled ? -1 : 0}
      {...props}
      data-off={openOnHover ? (disabled ? "" : undefined) : refused}
      data-delay={openOnHover ? delay : wait}
      data-close-delay={openOnHover ? closeDelay : rest}
    >
      {children}
    </Slot>
  );
}

export type PopoverContentProps = { render?: Render } & Omit<Props<"div">, "id"> & Placement & { initialFocus?: FocusWish; finalFocus?: FocusWish };

export function PopoverContent({ side = "bottom", align = "center", sideOffset, alignOffset, initialFocus, finalFocus, class: look, style, children, render, ...props }: PopoverContentProps) {
  const { id, modal, open } = $use(PopoverContext);
  return (
    <div class="anchoring">
      <Slot
        of={render ?? <div />}
        id={id}
        popover="auto"
        role="dialog"
        tabindex={-1}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        data-slot="popover-content"
        data-side={side}
        data-align={align}
        data-modal={modal ? "" : undefined}
        data-unfocused={initialFocus === false ? "" : undefined}
        style={styled(offsets(`--${id}`, sideOffset ?? 4, alignOffset ?? 0), style)}
        {...props}
        data-begin={open ? "" : undefined}
        class={cn(placed(side, align), "any-side cn-popover-content cn-popover-content-logical z-50 w-72 origin-(--transform-origin) outline-hidden", look)}
        use={popover}
      >
        {children}
      </Slot>
      {align !== "center" && <span hidden use={quarter.with({ of: id })} />}
      {modal && <span hidden use={shield.with({ of: id })} />}
      {(typeof initialFocus === "string" || typeof finalFocus === "string" || finalFocus === false) && <span hidden use={popoverFocus.with({ of: id, first: typeof initialFocus === "function" ? undefined : initialFocus, last: typeof finalFocus === "function" ? undefined : finalFocus })} />}
      {(typeof initialFocus === "function" || typeof finalFocus === "function") && <FocusBy id={id} first={typeof initialFocus === "function" ? initialFocus : undefined} last={typeof finalFocus === "function" ? finalFocus : undefined} />}
      {(typeof sideOffset === "function" || typeof alignOffset === "function") && <OffsetBy id={id} side={typeof sideOffset === "function" ? sideOffset : undefined} align={typeof alignOffset === "function" ? alignOffset : undefined} />}
    </div>
  );
}

export function PopoverHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="popover-header" class={cn("cn-popover-header", look)} {...props} />;
}

export function PopoverTitle({ class: look, children, render, ...props }: Omit<Props<"h2">, "id"> & { render?: Render }) {
  const { id } = $use(PopoverContext);
  return (
    <Slot of={render ?? <h2 />} id={`${id}-title`} data-slot="popover-title" {...props} class={cn("cn-popover-title", look)}>
      {children}
    </Slot>
  );
}

export function PopoverDescription({ class: look, children, render, ...props }: Omit<Props<"p">, "id"> & { render?: Render }) {
  const { id } = $use(PopoverContext);
  return (
    <Slot of={render ?? <p />} id={`${id}-description`} data-slot="popover-description" {...props} class={cn("cn-popover-description", look)}>
      {children}
    </Slot>
  );
}
