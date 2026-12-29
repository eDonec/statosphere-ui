import type { Children } from "statosphere";
import hover, { type HoverOptions } from "../behaviours/hover.client";
import { cn } from "../lib/cn";
import { type Placement, offsets, placed } from "../lib/placement";
import { FirstTrigger, Opening, type OpenProps } from "../lib/opening";
import type { Props } from "../lib/props";
import { type Attributes, ButtonPart, Part, type PartProps, type Render } from "../lib/slot";
import { styled } from "../lib/style";

interface Group {
  id: string;
  delay: number;
  closeDelay: number;
  timeout: number;
}

const TooltipGroup = $context<Group | null>(null);
const TooltipContext = $context<{ id: string; disabled: boolean; options: HoverOptions }>({ id: "", disabled: false, options: {} });

export interface TooltipProviderProps {
  delay?: number;
  closeDelay?: number;
  timeout?: number;
  children?: Children;
}

export function TooltipProvider({ delay = 0, closeDelay = 0, timeout = 400, children }: TooltipProviderProps) {
  return <TooltipGroup.Provider value={{ id: $id(), delay, closeDelay, timeout }}>{children}</TooltipGroup.Provider>;
}

export interface TooltipProps extends OpenProps {
  id?: string;
  handle?: string;
  disabled?: boolean;
  disableHoverablePopup?: boolean;
  trackCursorAxis?: "none" | "x" | "y" | "both";
  children?: Children;
}

export function Tooltip({ id: given, handle, disabled = false, open, defaultOpen = false, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, disableHoverablePopup = false, trackCursorAxis = "none", children }: TooltipProps) {
  const own = $id();
  const id = given ?? handle ?? own;
  const group = $use(TooltipGroup);
  return (
    <TooltipContext.Provider
      value={{
        id,
        disabled,
        options: {
          group: group?.id,
          timeout: group && group.timeout !== 400 ? group.timeout : undefined,
          still: disableHoverablePopup || undefined,
          track: trackCursorAxis === "none" ? undefined : trackCursorAxis,
          open: (open === undefined && defaultOpen && !disabled) || undefined,
        },
      }}
    >
      {children}
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open === undefined ? undefined : open && !disabled} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId} />}
    </TooltipContext.Provider>
  );
}

export type TooltipTriggerProps = PartProps & { handle?: string; delay?: number; closeDelay?: number; closeOnClick?: boolean };

export function TooltipTrigger({ handle, delay, closeDelay, closeOnClick = true, disabled = false, style, ...props }: TooltipTriggerProps) {
  const { id: around, disabled: off } = $use(TooltipContext);
  const id = handle ?? around;
  if (!id) throw new Error("A trigger that stands outside its tooltip needs `handle`, the `handle` or `id` of the tooltip.");
  const group = $use(TooltipGroup);
  return (
    <ButtonPart
      data-slot="tooltip-trigger"
      attributes={{
        "data-popup": id,
        "data-delay": delay ?? group?.delay ?? 600,
        "data-close-delay": closeDelay ?? group?.closeDelay ?? 0,
        "data-keep": closeOnClick ? undefined : "",
        "data-off": off || disabled ? "" : undefined,
        style: styled({ "anchor-name": `--${id}` }, style),
      }}
      {...props}
    />
  );
}

export type TooltipContentProps = Omit<Props<"div">, "id"> & Placement & { render?: Render };

function TooltipPopup({ render, options, children, ...props }: Props<"div"> & { render?: Render | undefined; options: HoverOptions }) {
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

export function TooltipContent({ side = "top", align = "center", sideOffset = 4, alignOffset = 0, class: look, style, render, children, ...props }: TooltipContentProps) {
  const { id, options } = $use(TooltipContext);
  return (
    <div class="anchoring">
      <TooltipPopup
        render={render}
        id={id}
        options={options}
        popover="manual"
        data-slot="tooltip-content"
        data-side={side}
        data-align={align}
        class={cn(
          placed(side, align),
          "any-side cn-tooltip-content cn-tooltip-content-logical z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background",
          options.still && "pointer-events-none",
          look,
        )}
        style={styled(offsets(`--${id}`, sideOffset, alignOffset), style)}
        {...props}
      >
        {children}
        <div
          aria-hidden="true"
          data-slot="tooltip-arrow"
          data-side={side}
          class="absolute left-[calc(var(--arrow-x,50%)-0.3125rem)] cn-tooltip-arrow cn-tooltip-arrow-logical z-50 bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=left]:left-auto data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5 data-[side=inline-end]:left-auto data-[side=inline-start]:left-auto"
        />
      </TooltipPopup>
    </div>
  );
}
