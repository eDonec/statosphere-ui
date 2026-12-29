import hover from "../behaviours/hover.client";
import popover from "../behaviours/popover.client";
import popoverFocus from "../behaviours/popover-focus.client";
import quarter from "../behaviours/quarter.client";
import severalTriggers from "../behaviours/several-triggers.client";
import shield from "../behaviours/shield.client";
import type { Children } from "statosphere";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import { FirstTrigger, Opening, type OpenProps } from "../lib/opening";
import type { Props } from "../lib/props";
import { type Attributes, ButtonPart, Part, type PartProps, type Render } from "../lib/slot";
import { styled } from "../lib/style";

interface Root {
  id: string;
  modal: boolean;
  open: boolean;
}

const PopoverContext = $context<Root>({ id: "", modal: false, open: false });

export interface PopoverProps extends OpenProps {
  id?: string;
  handle?: string;
  modal?: boolean;
  children?: Children;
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

export function Popover({ id: given, handle, modal = false, open, defaultOpen = false, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, children }: PopoverProps) {
  const own = $id();
  const id = given ?? handle ?? own;
  const all: Triggers = { hover: false, count: 0 };
  return (
    <PopoverContext.Provider value={{ id, modal, open: open === undefined && defaultOpen }}>
      <PopoverTriggers.Provider value={all}>{children}</PopoverTriggers.Provider>
      <PopoverParts id={id} all={all} apart={!!handle} />
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId} />}
    </PopoverContext.Provider>
  );
}

export type PopoverTriggerProps = PartProps & { handle?: string; openOnHover?: boolean; delay?: number; closeDelay?: number };

export function PopoverTrigger({ handle, openOnHover = false, delay = 300, closeDelay = 0, disabled, style, ...props }: PopoverTriggerProps) {
  const root = $use(PopoverContext);
  const id = handle ?? root.id;
  if (!id) throw new Error("A trigger that stands outside its popover needs `handle`, the `handle` or `id` of the popover.");
  const all = $use(PopoverTriggers);
  if (!handle) count(all, openOnHover);
  return (
    <ButtonPart
      data-slot="popover-trigger"
      attributes={{
        "aria-haspopup": "dialog",
        "aria-expanded": "false",
        popovertarget: id,
        disabled: !!disabled,
        style: styled({ "anchor-name": `--${id}` }, style),
        ...(openOnHover ? { "data-popup": id, "data-delay": delay, "data-close-delay": closeDelay, "data-off": disabled ? "" : undefined } : {}),
      }}
      {...props}
    />
  );
}

export type PopoverContentProps = Omit<Props<"div">, "id"> & Placement & { render?: Render; initialFocus?: string | false; finalFocus?: string | false };

function PopoverPopup({ render, options, children, ...props }: Props<"div"> & { render?: Render | undefined; options: { open?: true | undefined } }) {
  return render ? (
    <Part render={render} attributes={{ ...props, use: popover.with(options) } as Attributes}>
      {children}
    </Part>
  ) : (
    <div {...props} use={popover.with(options)}>
      {children}
    </div>
  );
}

export function PopoverContent({ side = "bottom", align = "center", sideOffset = 4, alignOffset = 0, initialFocus, finalFocus, render, class: look, style, children, ...props }: PopoverContentProps) {
  const { id, modal, open } = $use(PopoverContext);
  return (
    <div class="anchoring">
      <PopoverPopup
        render={render}
        options={{ open: open || undefined }}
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
        class={cn(placed(side, align), "any-side cn-popover-content cn-popover-content-logical z-50 w-72 origin-(--transform-origin) outline-hidden", look)}
        style={styled(offsets(`--${id}`, sideOffset, alignOffset), style)}
        {...props}
      >
        {children}
      </PopoverPopup>
      {align !== "center" && <span hidden use={quarter.with({ of: id })} />}
      {modal && <span hidden use={shield.with({ of: id })} />}
      {(initialFocus || finalFocus !== undefined) && <span hidden use={popoverFocus.with({ of: id, first: initialFocus, last: finalFocus })} />}
    </div>
  );
}

export function PopoverHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="popover-header" class={cn("cn-popover-header", look)} {...props} />;
}

export function PopoverTitle({ class: look, render, children, ...props }: Omit<Props<"h2">, "id"> & { render?: Render }) {
  const { id } = $use(PopoverContext);
  return render ? (
    <Part render={render} attributes={{ id: `${id}-title`, "data-slot": "popover-title", class: cn("cn-popover-title", look), ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <h2 id={`${id}-title`} data-slot="popover-title" class={cn("cn-popover-title", look)} {...props}>
      {children}
    </h2>
  );
}

export function PopoverDescription({ class: look, render, children, ...props }: Omit<Props<"p">, "id"> & { render?: Render }) {
  const { id } = $use(PopoverContext);
  return render ? (
    <Part render={render} attributes={{ id: `${id}-description`, "data-slot": "popover-description", class: cn("cn-popover-description", look), ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <p id={`${id}-description`} data-slot="popover-description" class={cn("cn-popover-description", look)} {...props}>
      {children}
    </p>
  );
}
