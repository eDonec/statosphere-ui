import { type Children, Slot } from "statosphere";
import asButton from "../behaviours/as-button.client";
import closeOnLeave from "../behaviours/close-on-leave.client";
import behaviour from "../behaviours/modal.client";
import openFirst from "../behaviours/open-first.client";
import trapFocus from "../behaviours/trap-focus.client";
import { type ClassValue, cn } from "./cn";
import { FirstTrigger, Opening, type OpenProps } from "./opening";
import { FocusBy, type FocusWish } from "./focus-by";
import { Payload, type PayloadChildren, written } from "./payload";
import type { Props } from "./props";
import type { ButtonPartProps, Render } from "./slot";

interface Root {
  id: string;
  modal: boolean;
  dismissable: boolean;
  nested: boolean;
}

export const Modal = $context<Root>();
const Outside = $context<Pick<Root, "id" | "modal"> | null>(null);
const Inside = $context<boolean>(false);

export interface ModalRootProps<Payload = unknown> extends OpenProps {
  id?: string;
  handle?: string;
  defaultOpen?: boolean;
  modal?: boolean | "trap-focus";
  disablePointerDismissal?: boolean;
  children?: PayloadChildren<Payload>;
}

export function ModalRoot<Given>({ id: given, handle, modal = true, disablePointerDismissal = false, open, defaultOpen, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, children }: ModalRootProps<Given>) {
  const own = $id();
  const id = given ?? handle ?? own;
  const nested = $use(Inside);
  return (
    <Modal.Provider value={{ id, modal: modal === true, dismissable: !disablePointerDismissal, nested }}>
      <Outside.Provider value={{ id, modal: modal === true }}>
        <Inside.Provider value={true}>{typeof children === "function" ? <Payload id={id}>{children}</Payload> : children}</Inside.Provider>
      </Outside.Provider>
      {modal === "trap-focus" && <span hidden use={trapFocus.with({ of: id })} />}
      {modal === false && !disablePointerDismissal && <span hidden use={closeOnLeave.with({ of: id })} />}
      {open === undefined && defaultOpen && <span hidden use={openFirst.with({ of: id })} />}
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId ?? ""} />}
    </Modal.Provider>
  );
}

export type ModalTriggerProps = ButtonPartProps & { payload?: unknown; handle?: string; modal?: boolean };

export function ModalTrigger({ handle, modal, nativeButton = true, payload, disabled, render, children, type, ...props }: ModalTriggerProps) {
  const root = $use(Outside);
  const id = handle ?? root?.id;
  if (!id) throw new Error("A trigger that stands outside its dialog needs `handle`, the `handle` or `id` of the dialog.");
  const command = (modal ?? (handle ? true : root!.modal)) ? "show-modal" : "toggle-popover";
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      aria-haspopup="dialog"
      aria-expanded="false"
      aria-controls={id}
      role={nativeButton ? undefined : "button"}
      use={nativeButton ? undefined : asButton}
      disabled={nativeButton && disabled}
      commandfor={id}
      command={command}
      data-payload={written(payload)}
      aria-disabled={!nativeButton && disabled ? "true" : undefined}
      data-disabled={!nativeButton && disabled ? "" : undefined}
      tabindex={!nativeButton && disabled ? -1 : 0}
      {...props}
    >
      {children}
    </Slot>
  );
}

export function ModalClose({ nativeButton = true, disabled, render, children, type, ...props }: ButtonPartProps) {
  const { id, modal } = $use(Modal);
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      role={nativeButton ? undefined : "button"}
      use={nativeButton ? undefined : asButton}
      disabled={nativeButton && disabled}
      commandfor={id}
      command={modal ? "close" : "hide-popover"}
      aria-disabled={!nativeButton && disabled ? "true" : undefined}
      data-disabled={!nativeButton && disabled ? "" : undefined}
      tabindex={nativeButton ? undefined : disabled ? -1 : 0}
      {...props}
    >
      {children}
    </Slot>
  );
}

export interface ModalFocus {
  initialFocus?: FocusWish;
  finalFocus?: FocusWish;
}

export function ModalPortal({ initialFocus, finalFocus, children, ...props }: Props<"dialog"> & ModalFocus) {
  const { id, modal, dismissable, nested } = $use(Modal);
  return (
    <dialog
      id={id}
      data-nested={nested || undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      popover={modal ? undefined : dismissable ? "auto" : "manual"}
      {...(initialFocus === false ? { autofocus: true } : {})}
      {...props}
      use={behaviour.with({ first: typeof initialFocus === "function" ? undefined : initialFocus, last: typeof finalFocus === "function" ? undefined : finalFocus })}
    >
      {children}
      {(typeof initialFocus === "function" || typeof finalFocus === "function") && <FocusBy id={id} first={typeof initialFocus === "function" ? initialFocus : undefined} last={typeof finalFocus === "function" ? finalFocus : undefined} />}
    </dialog>
  );
}

export type OverlayProps = Props<"button"> & { forceRender?: boolean; render?: Render };

export function ModalOverlay({ class: look, forceRender = false, render, children, type, ...props }: OverlayProps) {
  const { id, modal, dismissable, nested } = $use(Modal);
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (render ? undefined : "button")}
      tabindex={-1}
      aria-hidden="true"
      hidden={!modal}
      commandfor={dismissable ? id : undefined}
      command={dismissable ? "close" : undefined}
      use={render && dismissable ? asButton : undefined}
      {...props}
      class={cn("cursor-auto outline-none", look, nested && !forceRender && "opacity-0")}
    >
      {children}
    </Slot>
  );
}

export const lasting = (...looks: ClassValue[]): string => (cn(...looks).match(/\S*duration-\S+/g) ?? []).join(" ");

export type Naming = Pick<Props<"dialog">, "role" | "aria-label" | "aria-labelledby" | "aria-describedby">;

export function naming({ role, "aria-label": label, "aria-labelledby": labelledby, "aria-describedby": describedby }: Naming, id: string) {
  return {
    ...(role ? { role } : {}),
    ...(label ? { "aria-label": label, "aria-labelledby": undefined } : {}),
    ...(labelledby ? { "aria-labelledby": labelledby } : {}),
    "aria-describedby": describedby ?? `${id}-description`,
  };
}

export function ModalTitle({ render, children, ...props }: Props<"h2"> & { render?: Render }) {
  const { id } = $use(Modal);
  return (
    <Slot of={render ?? <h2 />} id={`${id}-title`} {...props}>
      {children}
    </Slot>
  );
}

export function ModalDescription({ render, children, ...props }: Props<"p"> & { render?: Render }) {
  const { id } = $use(Modal);
  return (
    <Slot of={render ?? <p />} id={`${id}-description`} {...props}>
      {children}
    </Slot>
  );
}
