import type { Children } from "statosphere";
import drawer from "../behaviours/drawer.client";
import { cn } from "../lib/cn";
import { Modal, ModalClose, ModalDescription, ModalOverlay, ModalPortal, ModalRoot, type ModalFocus, type ModalRootProps, ModalTitle, ModalTrigger, type ModalTriggerProps, naming, type OverlayProps } from "../lib/modal";
import type { Props } from "../lib/props";
import { type Attributes, Part, type PartProps, type Render } from "../lib/slot";

export type DrawerDirection = "up" | "down" | "left" | "right";
export type DrawerSnapPoint = number | string;

interface Swiping {
  direction: DrawerDirection;
  handle: boolean;
  scale: boolean;
  points: readonly DrawerSnapPoint[];
  start: DrawerSnapPoint | null | undefined;
  step: boolean;
}

const Swiping = $context<Swiping>();

type SnapPointChange = (point: DrawerSnapPoint | null, event: Event) => void;

function Snapping({ id, point, onChange }: { id: string; point?: string | undefined; onChange?: SnapPointChange | undefined }) {
  const popup = (): HTMLElement => document.getElementById(id)!.querySelector<HTMLElement>("[data-slot=drawer-popup]")!;

  $effect(() => {
    const stop = new AbortController();
    popup().addEventListener("snap", (event) => onChange?.((event as CustomEvent<DrawerSnapPoint | null>).detail, event), { signal: stop.signal });
    return () => stop.abort();
  });

  $effect(() => {
    if (point === undefined) return;
    const element = popup();
    element.dataset.snap = point;
    element.dispatchEvent(new Event("follow"));
  });

  return <span hidden />;
}

export interface DrawerProps extends ModalRootProps {
  showSwipeHandle?: boolean;
  swipeDirection?: DrawerDirection;
  snapPoints?: readonly DrawerSnapPoint[];
  snapPoint?: DrawerSnapPoint | null;
  defaultSnapPoint?: DrawerSnapPoint | null;
  onSnapPointChange?: SnapPointChange;
  snapToSequentialPoints?: boolean;
  shouldScaleBackground?: boolean;
}

export function Drawer({
  id,
  handle,
  showSwipeHandle = false,
  swipeDirection = "down",
  snapPoints = [],
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
  snapToSequentialPoints = false,
  shouldScaleBackground = false,
  ...props
}: DrawerProps) {
  const own = $id();
  return (
    <Swiping.Provider
      value={{ direction: swipeDirection, handle: showSwipeHandle, scale: shouldScaleBackground, points: snapPoints, start: defaultSnapPoint, step: snapToSequentialPoints }}
    >
      <ModalRoot id={id ?? handle ?? own} {...props} />
      {(snapPoint !== undefined || onSnapPointChange) && <Snapping id={id ?? handle ?? own} point={snapPoint === undefined ? undefined : JSON.stringify(snapPoint)} onChange={onSnapPointChange} />}
    </Swiping.Provider>
  );
}

export function DrawerTrigger(props: ModalTriggerProps) {
  return <ModalTrigger data-slot="drawer-trigger" {...props} />;
}

export function DrawerClose(props: PartProps) {
  return <ModalClose data-slot="drawer-close" {...props} />;
}

export function DrawerPortal({ class: look, ...props }: Props<"dialog"> & ModalFocus) {
  const { scale } = $use(Swiping);
  return <ModalPortal data-slot="drawer-portal" data-scale-background={scale || undefined} class={cn("duration-400", look)} {...props} />;
}

export function DrawerOverlay({ class: look, ...props }: OverlayProps) {
  return (
    <ModalOverlay
      data-slot="drawer-overlay"
      class={cn(
        "cn-drawer-overlay fixed inset-0 z-40 min-h-dvh opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] select-none data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-snap-points:[--drawer-overlay-min-opacity:0.5] data-starting-style:opacity-0 data-swiping:duration-0 supports-[-webkit-touch-callout:none]:absolute",
        look,
      )}
      {...props}
    />
  );
}

export function DrawerSwipeHandle({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="drawer-swipe-handle"
      aria-hidden="true"
      class={cn(
        "cn-drawer-swipe-handle relative z-10 flex shrink-0 cursor-grab transition-opacity duration-200 [[data-nested-drawer-open]>&]:opacity-0 [[data-nested-drawer-swiping]>&]:opacity-100 [[data-swipe-direction=left]>&]:order-last [[data-swipe-direction=up]>&]:order-last active:cursor-grabbing",
        look,
      )}
      {...props}
    />
  );
}

function DrawerPopup({ render, children, points, start, step, ...props }: Props<"div"> & Pick<Swiping, "points" | "start" | "step"> & { render?: Render | undefined; children?: Children }) {
  return render ? (
    <Part render={render} attributes={{ "data-slot": "drawer-popup", tabindex: -1, ...props, use: drawer.with({ points, start, step }) } as Attributes}>
      {children}
    </Part>
  ) : (
    <div data-slot="drawer-popup" tabindex={-1} {...props} use={drawer.with({ points, start, step })}>
      {children}
    </div>
  );
}

export function DrawerContent({
  class: look,
  children,
  role,
  "aria-label": label,
  "aria-labelledby": labelledby,
  "aria-describedby": describedby,
  initialFocus,
  finalFocus,
  render,
  ...props
}: Props<"div"> & ModalFocus & { render?: Render }) {
  const { id, modal } = $use(Modal);
  const { direction, handle, points, start, step } = $use(Swiping);
  const snaps = points.length > 0 || undefined;
  return (
    <DrawerPortal initialFocus={initialFocus} finalFocus={finalFocus} {...naming({ role, "aria-label": label, "aria-labelledby": labelledby, "aria-describedby": describedby }, id)}>
      <div data-slot="drawer-viewport" data-modal={`${modal}`} class="pointer-events-none fixed inset-0 z-50 select-none">
        <DrawerPopup
          autofocus={!initialFocus}
          render={render}
          points={points}
          start={start}
          step={step}
          data-swipe-direction={direction}
          data-swipe-axis={direction === "down" || direction === "up" ? "y" : "x"}
          data-snap-points={snaps}
          class={cn(
          "cn-drawer-popup group/drawer-popup pointer-events-auto fixed z-50 m-(--drawer-inset,0px) flex h-(--drawer-content-height) max-h-(--drawer-content-max-height,none) min-h-0 w-(--drawer-content-width,auto) transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] flex-col transition-[transform,height,opacity,filter] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform outline-none select-none [interpolate-size:allow-keywords]",
          "data-nested-drawer-open:overflow-hidden data-nested-drawer-open:brightness-95",
          "after:pointer-events-none after:absolute after:bg-(--drawer-bleed-background,var(--color-popover)) data-[swipe-axis=x]:after:inset-y-0 data-[swipe-axis=x]:after:w-(--bleed) data-[swipe-axis=y]:after:inset-x-0 data-[swipe-axis=y]:after:h-(--bleed) data-[swipe-direction=down]:after:top-full data-[swipe-direction=left]:after:right-full data-[swipe-direction=right]:after:left-full data-[swipe-direction=up]:after:bottom-full",
          "[--drawer-content-height:var(--drawer-height,auto)] data-[swipe-axis=x]:[--drawer-content-width:75%] data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-6rem)] data-[swipe-axis=y]:data-snap-points:[--drawer-content-height:100dvh] data-[swipe-axis=x]:sm:[--drawer-content-width:24rem]",
          "[--bleed:3rem] [--peek:1rem] [--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))] [--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--stack-shrink:calc(1-var(--stack-scale))] [--stack-step:0.05]",
          "data-ending-style:transform-(--closed-transform) data-ending-style:opacity-[0.9999] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-nested-drawer-swiping:duration-0 data-ending-style:data-nested-drawer-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:transform-(--closed-transform) data-swiping:duration-0 data-ending-style:data-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)]",
          "data-[swipe-axis=y]:inset-x-0 data-[swipe-axis=y]:data-nested-drawer-open:h-(--stack-height)",
          "data-[swipe-axis=x]:inset-y-0 data-[swipe-axis=x]:flex-row",
          "data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:origin-bottom data-[swipe-direction=down]:[--closed-transform:translate3d(0,calc(100%+var(--drawer-inset,0px)+2px),0)] data-[swipe-direction=down]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--stack-shrink)*var(--stack-height)))]",
          "data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:origin-top data-[swipe-direction=up]:[--closed-transform:translate3d(0,calc(-100%-var(--drawer-inset,0px)-2px),0)] data-[swipe-direction=up]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--stack-shrink)*var(--stack-height)))]",
          "data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:origin-left data-[swipe-direction=left]:[--closed-transform:translate3d(calc(-100%-var(--drawer-inset,0px)-2px),0,0)] data-[swipe-direction=left]:[--translate-x:calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)+(var(--stack-shrink)*100%))]",
          "data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:origin-right data-[swipe-direction=right]:[--closed-transform:translate3d(calc(100%+var(--drawer-inset,0px)+2px),0,0)] data-[swipe-direction=right]:[--translate-x:calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)-(var(--stack-shrink)*100%))]",
          look,
          )}
          {...props}
        >
          {handle && <DrawerSwipeHandle />}
          <div
            data-slot="drawer-content"
            class="cn-drawer-content-base flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain rounded-[inherit] transition-opacity duration-300 ease-[cubic-bezier(0.45,1.005,0,1.005)] select-text [[data-nested-drawer-open]>&]:opacity-0 [[data-nested-drawer-swiping]>&]:opacity-100 [[data-swiping]>&]:select-none"
          >
            {children}
          </div>
        </DrawerPopup>
      </div>
      {modal && <DrawerOverlay data-snap-points={snaps} />}
    </DrawerPortal>
  );
}

export function DrawerHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="drawer-header" class={cn("cn-drawer-header-base flex shrink-0 flex-col group-data-[swipe-axis=y]/drawer-popup:text-center", look)} {...props} />;
}

export function DrawerFooter({ class: look, ...props }: Props<"div">) {
  return <div data-slot="drawer-footer" class={cn("cn-drawer-footer-base mt-auto flex shrink-0 flex-col", look)} {...props} />;
}

export function DrawerTitle({ class: look, ...props }: Props<"h2"> & { render?: Render }) {
  return <ModalTitle data-slot="drawer-title" class={cn("cn-drawer-title cn-font-heading", look)} {...props} />;
}

export function DrawerDescription({ class: look, ...props }: Props<"p"> & { render?: Render }) {
  return <ModalDescription data-slot="drawer-description" class={cn("cn-drawer-description text-balance", look)} {...props} />;
}
