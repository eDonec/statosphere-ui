import hover from "../behaviours/hover.client";
import popover from "../behaviours/popover.client";
import type { Children } from "statosphere";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import { Opening, type OpenProps } from "../lib/opening";
import type { Props } from "../lib/props";
import { ButtonPart, type PartProps } from "../lib/slot";
import { styled } from "../lib/style";

interface Root {
  id: string;
  modal: boolean;
  open: boolean;
}

const PopoverContext = $context<Root>();

export interface PopoverProps extends OpenProps {
  id?: string;
  modal?: boolean;
  children?: Children;
}

interface Hovers {
  on: boolean;
}

const PopoverHovers = $context<Hovers | null>(null);

const hovers = (all: Hovers | null, on: boolean): void => {
  if (all && on) all.on = true;
};

function PopoverHover({ id, all }: { id: string; all: Hovers }) {
  return all.on ? <span hidden use={hover.with({ for: id })} /> : null;
}

export function Popover({ id, modal = false, open, defaultOpen = false, triggerId, onOpenChange, onOpenChangeComplete, children }: PopoverProps) {
  const own = $id();
  const all: Hovers = { on: false };
  return (
    <PopoverContext.Provider value={{ id: id ?? own, modal, open: open === undefined && defaultOpen }}>
      <PopoverHovers.Provider value={all}>{children}</PopoverHovers.Provider>
      <PopoverHover id={id ?? own} all={all} />
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id ?? own} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
    </PopoverContext.Provider>
  );
}

export type PopoverTriggerProps = PartProps & { openOnHover?: boolean; delay?: number; closeDelay?: number };

export function PopoverTrigger({ openOnHover = false, delay = 300, closeDelay = 0, disabled, style, ...props }: PopoverTriggerProps) {
  const { id } = $use(PopoverContext);
  const all = $use(PopoverHovers);
  hovers(all, openOnHover);
  return (
    <ButtonPart
      data-slot="popover-trigger"
      attributes={{
        "aria-haspopup": "dialog",
        popovertarget: id,
        disabled: !!disabled,
        style: styled({ "anchor-name": `--${id}` }, style),
        ...(openOnHover ? { "data-popup": id, "data-delay": delay, "data-close-delay": closeDelay, "data-off": disabled ? "" : undefined } : {}),
      }}
      {...props}
    />
  );
}

export type PopoverContentProps = Omit<Props<"div">, "id"> & Placement & { initialFocus?: string | false; finalFocus?: string | false };

export function PopoverContent({ side = "bottom", align = "center", sideOffset = 4, alignOffset = 0, initialFocus, finalFocus, class: look, style, ...props }: PopoverContentProps) {
  const { id, modal, open } = $use(PopoverContext);
  return (
    <div class="anchoring">
      <div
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
        class={cn(placed(side, align), "any-side cn-popover-content cn-popover-content-logical z-50 w-72 origin-(--transform-origin) outline-hidden", look)}
        style={styled(offsets(`--${id}`, sideOffset, alignOffset), style)}
        {...props}
        use={popover.with({ open: open || undefined, first: initialFocus, last: finalFocus })}
      />
    </div>
  );
}

export function PopoverHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="popover-header" class={cn("cn-popover-header", look)} {...props} />;
}

export function PopoverTitle({ class: look, ...props }: Omit<Props<"h2">, "id">) {
  const { id } = $use(PopoverContext);
  return <h2 id={`${id}-title`} data-slot="popover-title" class={cn("cn-popover-title", look)} {...props} />;
}

export function PopoverDescription({ class: look, ...props }: Omit<Props<"p">, "id">) {
  const { id } = $use(PopoverContext);
  return <p id={`${id}-description`} data-slot="popover-description" class={cn("cn-popover-description", look)} {...props} />;
}
