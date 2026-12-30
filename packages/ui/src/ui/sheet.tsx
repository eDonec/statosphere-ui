import { Slot } from "statosphere";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import { lasting, Modal, ModalClose, ModalDescription, type ModalFocus, ModalOverlay, ModalPortal, ModalRoot, type ModalRootProps, ModalTitle, ModalTrigger, type ModalTriggerProps, naming } from "../lib/modal";
import type { Props } from "../lib/props";
import type { ButtonPartProps, Render } from "../lib/slot";
import { Button } from "./button";

export type SheetProps<Payload = unknown> = ModalRootProps<Payload>;

export function Sheet<Payload>(props: SheetProps<Payload>) {
  return <ModalRoot {...props} />;
}

export function SheetTrigger(props: ModalTriggerProps) {
  return <ModalTrigger data-slot="sheet-trigger" {...props} />;
}

export function SheetClose(props: ButtonPartProps) {
  return <ModalClose data-slot="sheet-close" {...props} />;
}

function SheetOverlay({ class: look, ...props }: Props<"button">) {
  return (
    <ModalOverlay
      data-slot="sheet-overlay"
      class={cn(
        "cn-sheet-overlay fixed inset-0 z-40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0",
        look,
      )}
      {...props}
    />
  );
}

export function SheetContent({
  class: look,
  children,
  side = "right",
  showCloseButton = true,
  role,
  "aria-label": label,
  "aria-labelledby": labelledby,
  "aria-describedby": describedby,
  initialFocus,
  finalFocus,
  render,
  ...props
}: Props<"div"> & ModalFocus & { side?: "top" | "right" | "bottom" | "left"; showCloseButton?: boolean } & { render?: Render }) {
  const { id, nested } = $use(Modal);
  return (
    <ModalPortal data-slot="sheet-portal" class={lasting("duration-200", look)} initialFocus={initialFocus} finalFocus={finalFocus} {...naming({ role, "aria-label": label, "aria-labelledby": labelledby, "aria-describedby": describedby }, id)}>
      <Slot
        of={render ?? <div />}
        data-slot="sheet-content"
        data-nested={nested || undefined}
        data-side={side}
        {...props}
        class={cn(
          "cn-sheet-content data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]",
          look,
        )}
      >
        {children}
        {showCloseButton && (
          <SheetClose render={<Button variant="ghost" class="cn-sheet-close" size="icon-sm" />}>
            <Icon lucide="XIcon" tabler="IconX" hugeicons="Cancel01Icon" phosphor="XIcon" remixicon="RiCloseLine" />
            <span class="sr-only">Close</span>
          </SheetClose>
        )}
      </Slot>
      <SheetOverlay />
    </ModalPortal>
  );
}

export function SheetHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="sheet-header" class={cn("cn-sheet-header flex flex-col", look)} {...props} />;
}

export function SheetFooter({ class: look, ...props }: Props<"div">) {
  return <div data-slot="sheet-footer" class={cn("cn-sheet-footer mt-auto flex flex-col", look)} {...props} />;
}

export function SheetTitle({ class: look, ...props }: Props<"h2"> & { render?: Render }) {
  return <ModalTitle data-slot="sheet-title" class={cn("cn-sheet-title cn-font-heading", look)} {...props} />;
}

export function SheetDescription({ class: look, ...props }: Props<"p"> & { render?: Render }) {
  return <ModalDescription data-slot="sheet-description" class={cn("cn-sheet-description", look)} {...props} />;
}
