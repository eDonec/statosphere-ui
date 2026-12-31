import { type Children, Slot } from "statosphere";
import hover, { type HoverOptions } from "../behaviours/hover.client";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import { FirstTrigger, Opening, type OpenProps } from "../lib/opening";
import { OffsetBy } from "../lib/offset-by";
import { Payload, type PayloadChildren, written } from "../lib/payload";
import type { Props } from "../lib/props";
import { styled } from "../lib/style";
import type { PartProps, Render } from "../lib/slot";

interface Group {
  id: string;
  delay: number;
  closeDelay: number;
  timeout: number;
}

const TooltipGroup = $context<Group | null>(null);
const TooltipContext = $context<{ id: string; disabled: boolean; track?: string; begin?: boolean; options: HoverOptions }>({ id: "", disabled: false, options: {} });

export interface TooltipProviderProps {
  delay?: number;
  closeDelay?: number;
  timeout?: number;
  children?: Children;
}

export function TooltipProvider({ delay = 0, closeDelay = 0, timeout = 400, children }: TooltipProviderProps) {
  return <TooltipGroup.Provider value={{ id: $id(), delay, closeDelay, timeout }}>{children}</TooltipGroup.Provider>;
}

export interface TooltipProps<Payload = unknown> extends OpenProps {
  id?: string;
  handle?: string;
  disabled?: boolean;
  disableHoverablePopup?: boolean;
  trackCursorAxis?: "none" | "x" | "y" | "both";
  children?: PayloadChildren<Payload>;
}

export function Tooltip<Given>({ id: given, handle, disabled = false, open, defaultOpen = false, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, disableHoverablePopup = false, trackCursorAxis = "none", children }: TooltipProps<Given>) {
  const own = $id();
  const id = given ?? handle ?? own;
  const group = $use(TooltipGroup);
  return (
    <TooltipContext.Provider
      value={{
        id,
        disabled,
        begin: open === undefined && defaultOpen && !disabled,
        track: trackCursorAxis === "none" ? undefined : trackCursorAxis,
        options: {
          group: group?.id,
          timeout: group && group.timeout !== 400 ? group.timeout : undefined,
          still: disableHoverablePopup || undefined,
        },
      }}
    >
      {typeof children === "function" ? <Payload id={id}>{children}</Payload> : children}
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open === undefined ? undefined : open && !disabled} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId ?? ""} />}
    </TooltipContext.Provider>
  );
}

export type TooltipTriggerProps = PartProps & { payload?: unknown; handle?: string; delay?: number; closeDelay?: number; closeOnClick?: boolean };

export function TooltipTrigger({ handle, delay, closeDelay, closeOnClick = true, disabled = false, payload, render, style, children, type, ...props }: TooltipTriggerProps) {
  const { id: around, disabled: off } = $use(TooltipContext);
  const id = handle ?? around;
  if (!id) throw new Error("A trigger that stands outside its tooltip needs `handle`, the `handle` or `id` of the tooltip.");
  const group = $use(TooltipGroup);
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (render ? undefined : "button")}
      data-slot="tooltip-trigger"
      data-payload={written(payload)}
      data-popup={id}
      data-delay={delay ?? group?.delay ?? 600}
      data-close-delay={closeDelay ?? group?.closeDelay ?? 0}
      data-keep={closeOnClick ? undefined : ""}
      style={styled({ "--a-over": `--${id},` }, style)}
      {...props}
      data-off={off || disabled ? "" : undefined}
    >
      {children}
    </Slot>
  );
}

export type TooltipContentProps = { render?: Render } & Omit<Props<"div">, "id"> & Placement;

function TooltipPopup({ children, options, render, ...props }: Props<"div"> & { options: HoverOptions; children?: Children } & { render?: Render }) {
  return (
    <div class="anchoring">
      <Slot of={render ?? <div />} popover="manual" data-slot="tooltip-content" {...props} use={hover.with(options)}
    >
        {children}
      </Slot>
    </div>
  );
}

export function TooltipContent({ side = "top", align = "center", sideOffset, alignOffset, class: look, style, children, ...props }: TooltipContentProps) {
  const { id, disabled, track, begin, options } = $use(TooltipContext);
  return (
    <TooltipPopup
      id={id}
      options={options}
      data-side={side}
      data-align={align}
      class={cn(
        placed(side, align),
        "any-side cn-tooltip-content cn-tooltip-content-logical z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background",
        options.still && "pointer-events-none",
        look,
      )}
      style={styled(offsets(`--${id}`, sideOffset ?? 4, alignOffset ?? 0), style)}
      {...props}
      data-off={disabled ? "" : undefined}
      data-track={track}
      data-begin={begin ? "" : undefined}
    >
      {children}
      <div
        aria-hidden="true"
        data-slot="tooltip-arrow"
        data-side={side}
        class="absolute left-[calc(var(--arrow-x,50%)-0.3125rem)] cn-tooltip-arrow cn-tooltip-arrow-logical z-50 bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:left-auto data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5 data-[side=inline-end]:left-auto data-[side=inline-start]:left-auto"
      />
      {(typeof sideOffset === "function" || typeof alignOffset === "function") && <OffsetBy id={id} side={typeof sideOffset === "function" ? sideOffset : undefined} align={typeof alignOffset === "function" ? alignOffset : undefined} />}
    </TooltipPopup>
  );
}
