import { Slot } from "statosphere";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import { lasting, Modal, ModalClose, ModalDescription, type ModalFocus, ModalOverlay, ModalPortal, ModalRoot, type ModalRootProps, ModalTitle, ModalTrigger, type ModalTriggerProps, naming, type OverlayProps } from "../lib/modal";
import type { Props } from "../lib/props";
import type { ButtonPartProps, Render } from "../lib/slot";
import { Button } from "./button";

export type DialogProps<Payload = unknown> = ModalRootProps<Payload>;

export function Dialog<Payload>(props: DialogProps<Payload>) {
  return <ModalRoot {...props} />;
}

export function DialogTrigger(props: ModalTriggerProps) {
  return <ModalTrigger data-slot="dialog-trigger" {...props} />;
}

export function DialogClose(props: ButtonPartProps) {
  return <ModalClose data-slot="dialog-close" {...props} />;
}

export function DialogPortal(props: Props<"dialog"> & ModalFocus) {
  return <ModalPortal data-slot="dialog-portal" {...props} />;
}

export function DialogOverlay({ class: look, ...props }: OverlayProps) {
  return <ModalOverlay data-slot="dialog-overlay" class={cn("cn-dialog-overlay fixed inset-0 isolate z-40", look)} {...props} />;
}

export function DialogContent({
  class: look,
  children,
  showCloseButton = true,
  role,
  "aria-label": label,
  "aria-labelledby": labelledby,
  "aria-describedby": describedby,
  initialFocus,
  finalFocus,
  render,
  ...props
}: Props<"div"> & ModalFocus & { showCloseButton?: boolean } & { render?: Render }) {
  const { id, nested } = $use(Modal);
  return (
    <DialogPortal class={lasting("duration-100", look)} initialFocus={initialFocus} finalFocus={finalFocus} {...naming({ role, "aria-label": label, "aria-labelledby": labelledby, "aria-describedby": describedby }, id)}>
      <Slot
        of={render ?? <div />}
        data-slot="dialog-content"
        data-nested={nested || undefined}
        {...props}
        class={cn("cn-dialog-content fixed top-1/2 start-1/2 z-50 w-full -translate-x-1/2 rtl:translate-x-1/2 -translate-y-1/2 outline-none", look)}
      >
        {children}
        {showCloseButton && (
          <DialogClose render={<Button variant="ghost" class="cn-dialog-close" size="icon-sm" />}>
            <Icon lucide="XIcon" tabler="IconX" hugeicons="Cancel01Icon" phosphor="XIcon" remixicon="RiCloseLine" />
            <span class="sr-only">Close</span>
          </DialogClose>
        )}
      </Slot>
      <DialogOverlay />
    </DialogPortal>
  );
}

export function DialogHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="dialog-header" class={cn("cn-dialog-header flex flex-col", look)} {...props} />;
}

export function DialogFooter({ class: look, showCloseButton = false, children, ...props }: Props<"div"> & { showCloseButton?: boolean }) {
  return (
    <div data-slot="dialog-footer" class={cn("cn-dialog-footer flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", look)} {...props}>
      {children}
      {showCloseButton && <DialogClose render={<Button variant="outline" />}>Close</DialogClose>}
    </div>
  );
}

export function DialogTitle({ class: look, ...props }: Props<"h2"> & { render?: Render }) {
  return <ModalTitle data-slot="dialog-title" class={cn("cn-dialog-title cn-font-heading", look)} {...props} />;
}

export function DialogDescription({ class: look, ...props }: Props<"p"> & { render?: Render }) {
  return <ModalDescription data-slot="dialog-description" class={cn("cn-dialog-description", look)} {...props} />;
}
