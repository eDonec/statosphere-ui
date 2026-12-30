import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import { lasting, Modal, ModalClose, ModalDescription, type ModalFocus, ModalPortal, ModalRoot, type ModalRootProps, ModalTitle, ModalTrigger, type ModalTriggerProps, naming } from "../lib/modal";
import type { Props } from "../lib/props";
import type { ButtonPartProps, Render } from "../lib/slot";
import { Button, type ButtonProps, buttonVariants } from "./button";

export type AlertDialogProps<Payload = unknown> = Omit<ModalRootProps<Payload>, "modal" | "disablePointerDismissal">;

export function AlertDialog<Payload>(props: AlertDialogProps<Payload>) {
  return <ModalRoot disablePointerDismissal {...props} />;
}

export function AlertDialogTrigger(props: ModalTriggerProps) {
  return <ModalTrigger data-slot="alert-dialog-trigger" {...props} />;
}

export function AlertDialogPortal(props: Props<"dialog"> & ModalFocus) {
  return <ModalPortal data-slot="alert-dialog-portal" role="alertdialog" {...props} />;
}

export function AlertDialogOverlay({ class: look, forceRender = false, children, render, ...props }: Props<"div"> & { forceRender?: boolean } & { render?: Render }) {
  const { nested } = $use(Modal);
  return (
    <Slot
      of={render ?? <div />}
      role="presentation"
      data-slot="alert-dialog-overlay"
      {...props}
      class={cn("cn-alert-dialog-overlay fixed inset-0 isolate z-40", look, nested && !forceRender && "opacity-0")}
    >
      {children}
    </Slot>
  );
}

export function AlertDialogContent({
  class: look,
  size = "default",
  role = "alertdialog",
  "aria-label": label,
  "aria-labelledby": labelledby,
  "aria-describedby": describedby,
  initialFocus,
  finalFocus,
  children,
  render,
  ...props
}: Props<"div"> & ModalFocus & { size?: "default" | "sm" } & { render?: Render }) {
  const { id, nested } = $use(Modal);
  return (
    <AlertDialogPortal class={lasting("duration-100", look)} initialFocus={initialFocus} finalFocus={finalFocus} {...naming({ role, "aria-label": label, "aria-labelledby": labelledby, "aria-describedby": describedby }, id)}>
      <AlertDialogOverlay />
      <Slot
        of={render ?? <div />}
        data-slot="alert-dialog-content"
        data-nested={nested || undefined}
        data-size={size}
        {...props}
        class={cn(
          "cn-alert-dialog-content group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none",
          look,
        )}
      >
        {children}
      </Slot>
    </AlertDialogPortal>
  );
}

export function AlertDialogHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="alert-dialog-header" class={cn("cn-alert-dialog-header", look)} {...props} />;
}

export function AlertDialogFooter({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      class={cn(
        "cn-alert-dialog-footer flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end",
        look,
      )}
      {...props}
    />
  );
}

export function AlertDialogMedia({ class: look, ...props }: Props<"div">) {
  return <div data-slot="alert-dialog-media" class={cn("cn-alert-dialog-media", look)} {...props} />;
}

export function AlertDialogTitle({ class: look, ...props }: Props<"h2"> & { render?: Render }) {
  return <ModalTitle data-slot="alert-dialog-title" class={cn("cn-alert-dialog-title cn-font-heading", look)} {...props} />;
}

export function AlertDialogDescription({ class: look, ...props }: Props<"p"> & { render?: Render }) {
  return <ModalDescription data-slot="alert-dialog-description" class={cn("cn-alert-dialog-description", look)} {...props} />;
}

export function AlertDialogAction({ class: look, ...props }: ButtonProps) {
  return <Button data-slot="alert-dialog-action" class={cn("cn-alert-dialog-action", look)} {...props} />;
}

export function AlertDialogCancel({ class: look, variant = "outline", size = "default", render, ...props }: ButtonPartProps & Pick<ButtonProps, "variant" | "size">) {
  return <ModalClose data-slot="alert-dialog-cancel" class={cn(!render && buttonVariants({ variant, size }), "cn-alert-dialog-cancel", look)} render={render} {...props} />;
}
