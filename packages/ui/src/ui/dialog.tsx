import type { Children } from "statosphere";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { ButtonPart, type PartProps } from "../lib/slot";
import { Button } from "./button";

interface Root {
  id: string;
  modal: boolean;
  dismissable: boolean;
  nested: boolean;
}

const DialogRoot = $context<Root>();
const Inside = $context<boolean>(false);

export interface DialogProps {
  modal?: boolean;
  disablePointerDismissal?: boolean;
  children?: Children;
}

export function Dialog({ modal = true, disablePointerDismissal = false, children }: DialogProps) {
  const id = $id();
  const nested = $use(Inside);
  return (
    <DialogRoot.Provider value={{ id, modal, dismissable: !disablePointerDismissal, nested }}>
      <Inside.Provider value={true}>{children}</Inside.Provider>
    </DialogRoot.Provider>
  );
}

export function DialogTrigger(props: PartProps) {
  const { id, modal } = $use(DialogRoot);
  return (
    <ButtonPart
      attributes={{ "data-slot": "dialog-trigger", "aria-haspopup": "dialog", tabindex: 0, commandfor: id, command: modal ? "show-modal" : "toggle-popover" }}
      {...props}
    />
  );
}

export function DialogClose(props: PartProps) {
  const { id, modal } = $use(DialogRoot);
  return <ButtonPart attributes={{ "data-slot": "dialog-close", commandfor: id, command: modal ? "close" : "hide-popover" }} {...props} />;
}

export function DialogPortal({ children, ...props }: Props<"dialog">) {
  const { id, modal, dismissable, nested } = $use(DialogRoot);
  return (
    <dialog
      id={id}
      data-slot="dialog-portal"
      data-nested={nested || undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      {...(modal ? {} : { popover: dismissable ? "auto" : "manual" })}
      {...props}
    >
      {children}
    </dialog>
  );
}

export function DialogOverlay({ class: look, ...props }: Props<"button">) {
  const { id, modal, dismissable, nested } = $use(DialogRoot);
  return (
    <button
      type="button"
      data-slot="dialog-overlay"
      tabindex={-1}
      aria-hidden="true"
      hidden={!modal}
      {...(dismissable ? { commandfor: id, command: "close" } : {})}
      class={cn("cn-dialog-overlay fixed inset-0 isolate z-40 cursor-auto outline-none", nested && "opacity-0", look)}
      {...props}
    />
  );
}

export function DialogContent({
  class: look,
  children,
  showCloseButton = true,
  role,
  "aria-label": label,
  "aria-labelledby": labelledby,
  "aria-describedby": describedby,
  ...props
}: Props<"div"> & { showCloseButton?: boolean }) {
  const { id } = $use(DialogRoot);
  const naming = {
    ...(role ? { role } : {}),
    ...(label ? { "aria-label": label, "aria-labelledby": undefined } : {}),
    ...(labelledby ? { "aria-labelledby": labelledby } : {}),
    "aria-describedby": describedby ?? `${id}-description`,
  };
  return (
    <DialogPortal {...naming}>
      <div
        data-slot="dialog-content"
        class={cn("cn-dialog-content fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", look)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogClose render={<Button variant="ghost" class="cn-dialog-close" size="icon-sm" />}>
            <Icon lucide="XIcon" tabler="IconX" hugeicons="Cancel01Icon" phosphor="XIcon" remixicon="RiCloseLine" />
            <span class="sr-only">Close</span>
          </DialogClose>
        )}
      </div>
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

export function DialogTitle({ class: look, ...props }: Props<"h2">) {
  const { id } = $use(DialogRoot);
  return <h2 id={`${id}-title`} data-slot="dialog-title" class={cn("cn-dialog-title cn-font-heading", look)} {...props} />;
}

export function DialogDescription({ class: look, ...props }: Props<"p">) {
  const { id } = $use(DialogRoot);
  return <p id={`${id}-description`} data-slot="dialog-description" class={cn("cn-dialog-description", look)} {...props} />;
}
