import type { Children } from "statosphere";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Box, Part, type Render } from "../lib/slot";
import { type ToastManager, type ToastObject, toast as shared } from "../lib/toast";
import { runToasts } from "../lib/toast-view";
import { Button, type ButtonProps } from "./button";

export type { ToastActionProps, ToastManager, ToastObject, ToastOptions, ToastPromise, ToastUpdate } from "../lib/toast";

const look = [
  "cn-toast group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom border bg-popover text-popover-foreground shadow-lg will-change-transform outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
  "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms] motion-reduce:transition-none",
  "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  "data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
].join(" ");

const Settings = $context<{ name: string; timeout: number; limit: number }>({ name: shared.name, timeout: 5000, limit: 3 });

export interface ToastProviderProps {
  toastManager?: Pick<ToastManager, "name">;
  timeout?: number;
  limit?: number;
  children?: Children;
}

export function ToastProvider({ toastManager, timeout, limit, children }: ToastProviderProps) {
  const above = $use(Settings);
  return (
    <Settings.Provider value={{ name: toastManager?.name ?? above.name, timeout: timeout ?? above.timeout, limit: limit ?? above.limit }}>
      {children}
    </Settings.Provider>
  );
}

export function ToastPortal({ children }: { children?: Children }) {
  return <>{children}</>;
}

export interface ToastViewportProps extends Props<"div"> {
  toastManager?: Pick<ToastManager, "name">;
  limit?: number;
  timeout?: number;
  onToasts?: (toasts: ToastObject[]) => void;
}

export function ToastViewport({ class: extra = "", toastManager, limit, timeout, onToasts, children, ...props }: ToastViewportProps) {
  const settings = $use(Settings);
  const name = toastManager?.name ?? settings.name;
  const viewport = $ref<HTMLDivElement>();
  $effect(() => runToasts(viewport, name, (toasts) => onToasts?.(toasts)));
  return (
    <div
      ref={viewport}
      data-slot="toast-viewport"
      popover="manual"
      role="region"
      tabindex={-1}
      aria-live="polite"
      aria-atomic="false"
      aria-relevant="additions text"
      aria-label="Notifications"
      data-limit={limit ?? settings.limit}
      data-timeout={timeout ?? settings.timeout}
      class={cn(
        "pointer-events-none fixed inset-x-4 top-auto bottom-4 z-50 m-0 mx-auto w-auto max-w-sm overflow-visible border-0 bg-transparent p-0 outline-none sm:start-auto sm:end-4 sm:mx-0 sm:w-full",
        extra,
      )}
      {...props}
    >
      <span data-toast-guard="" aria-hidden="true" class="sr-only" />
      {children}
      <span data-toast-guard="" aria-hidden="true" class="sr-only" />
      <div data-toast-alerts="" class="sr-only" />
    </div>
  );
}

export type SwipeDirection = "up" | "down" | "left" | "right";
export type ToastProps = Props<"div"> & { toast: ToastObject; swipeDirection?: SwipeDirection | readonly SwipeDirection[]; render?: Render };

export function Toast({ class: extra = "", toast, swipeDirection, render, children, ...props }: ToastProps) {
  const swipe = swipeDirection === undefined ? undefined : [swipeDirection].flat().join(" ");
  return render ? (
    <Part render={render} attributes={{ "data-slot": "toast", "data-toast": toast.id, "data-swipe": swipe, role: "dialog", tabindex: 0, "aria-modal": "false", class: cn(look, extra), ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <div data-slot="toast" data-toast={toast.id} data-swipe={swipe} role="dialog" tabindex={0} aria-modal="false" class={cn(look, extra)} {...props}>
      {children}
    </div>
  );
}

export function ToastContent({ class: extra = "", render, ...props }: Props<"div"> & { render?: Render }) {
  return (
    <Box
      render={render}
      data-slot="toast-content"
      class={cn(
        "flex h-full items-center gap-3 overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100",
        extra,
      )}
      {...props}
    />
  );
}

export function ToastTitle({ class: extra = "", render, children, ...props }: Props<"h2"> & { render?: Render }) {
  return render ? (
    <Part render={render} attributes={{ "data-slot": "toast-title", class: cn("text-sm font-medium", extra), ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <h2 data-slot="toast-title" class={cn("text-sm font-medium", extra)} {...props}>
      {children}
    </h2>
  );
}

export function ToastDescription({ class: extra = "", render, children, ...props }: Props<"p"> & { render?: Render }) {
  return render ? (
    <Part render={render} attributes={{ "data-slot": "toast-description", class: cn("text-sm text-muted-foreground", extra), ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <p data-slot="toast-description" class={cn("text-sm text-muted-foreground", extra)} {...props}>
      {children}
    </p>
  );
}

export function ToastAction({ class: extra = "", variant = "outline", size = "sm", ...props }: ButtonProps) {
  return <Button data-slot="toast-action" variant={variant} size={size} class={cn("shrink-0", extra)} {...props} />;
}

export function ToastClose({ class: extra = "", variant = "ghost", size = "icon-sm", children, ...props }: ButtonProps) {
  return (
    <Button
      data-slot="toast-close"
      aria-label="Close toast"
      variant={variant}
      size={size}
      class={cn("relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground", extra)}
      {...props}
    >
      {children ?? (
        <Icon lucide="XIcon" tabler="IconX" hugeicons="Cancel01Icon" phosphor="XIcon" remixicon="RiCloseLine" aria-hidden="true" />
      )}
    </Button>
  );
}

const iconLook = "shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4";

export function ToastIcon({ type }: { type: string }) {
  return (
    <span data-slot="toast-icon" class={iconLook}>
      {type === "success" && (
        <Icon lucide="CircleCheckIcon" tabler="IconCircleCheck" hugeicons="CheckmarkCircle02Icon" phosphor="CheckCircleIcon" remixicon="RiCheckboxCircleLine" aria-hidden="true" />
      )}
      {type === "info" && (
        <Icon lucide="InfoIcon" tabler="IconInfoCircle" hugeicons="InformationCircleIcon" phosphor="InfoIcon" remixicon="RiInformationLine" aria-hidden="true" />
      )}
      {type === "warning" && (
        <Icon lucide="TriangleAlertIcon" tabler="IconAlertTriangle" hugeicons="Alert02Icon" phosphor="WarningIcon" remixicon="RiErrorWarningLine" aria-hidden="true" />
      )}
      {type === "error" && (
        <Icon lucide="OctagonXIcon" tabler="IconAlertOctagon" hugeicons="MultiplicationSignCircleIcon" phosphor="XCircleIcon" remixicon="RiCloseCircleLine" class="text-destructive" aria-hidden="true" />
      )}
      {type === "loading" && (
        <Icon lucide="Loader2Icon" tabler="IconLoader" hugeicons="Loading03Icon" phosphor="SpinnerIcon" remixicon="RiLoaderLine" class="animate-spin" aria-hidden="true" />
      )}
    </span>
  );
}

const pictured = (type: string | undefined): boolean => ["success", "info", "warning", "error", "loading"].includes(type ?? "");

export type ToasterProps = Omit<ToastViewportProps, "children" | "onToasts">;

export function Toaster(props: ToasterProps) {
  let toasts = $state<ToastObject[]>([]);
  return (
    <ToastViewport {...props} onToasts={(next) => (toasts = next)}>
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast}>
          <ToastContent>
            {pictured(toast.type) && <ToastIcon type={toast.type!} />}
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              {toast.title && <ToastTitle>{toast.title}</ToastTitle>}
              {toast.description && <ToastDescription>{toast.description}</ToastDescription>}
            </div>
            {toast.actionProps?.children && (
              <ToastAction
                disabled={toast.actionProps.disabled}
                aria-label={toast.actionProps["aria-label"]}
                onClick={(event) => toast.actionProps?.onClick?.(event)}
              >
                {toast.actionProps.children}
              </ToastAction>
            )}
            <ToastClose />
          </ToastContent>
        </Toast>
      ))}
    </ToastViewport>
  );
}
