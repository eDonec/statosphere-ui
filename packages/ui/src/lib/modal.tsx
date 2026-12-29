import type { Children } from "statosphere";
import closeOnLeave from "../behaviours/close-on-leave.client";
import behaviour, { type ModalOptions } from "../behaviours/modal.client";
import trapFocus from "../behaviours/trap-focus.client";
import { type ClassValue, cn } from "./cn";
import { FirstTrigger, Opening, type OpenProps } from "./opening";
import type { Props } from "./props";
import { type Attributes, ButtonPart, Part, type PartProps, type Render } from "./slot";

interface Root {
  id: string;
  modal: boolean;
  dismissable: boolean;
  nested: boolean;
  options: ModalOptions;
}

export const Modal = $context<Root>();
const Outside = $context<Root | null>(null);
const Inside = $context<boolean>(false);

export interface ModalRootProps extends OpenProps {
  id?: string;
  handle?: string;
  defaultOpen?: boolean;
  modal?: boolean | "trap-focus";
  disablePointerDismissal?: boolean;
  children?: Children;
}

export function ModalRoot({ id: given, handle, modal = true, disablePointerDismissal = false, open, defaultOpen, triggerId, defaultTriggerId, onOpenChange, onOpenChangeComplete, children }: ModalRootProps) {
  const own = $id();
  const id = given ?? handle ?? own;
  const nested = $use(Inside);
  const root = {
    id,
    modal: modal === true,
    dismissable: !disablePointerDismissal,
    nested,
    options: { open: (open === undefined && defaultOpen) || undefined },
  };
  return (
    <Modal.Provider value={root}>
      <Outside.Provider value={root}>
        <Inside.Provider value={true}>{children}</Inside.Provider>
      </Outside.Provider>
      {modal === "trap-focus" && <span hidden use={trapFocus.with({ of: id })} />}
      {modal === false && !disablePointerDismissal && <span hidden use={closeOnLeave.with({ of: id })} />}
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId} />}
    </Modal.Provider>
  );
}

export type ModalTriggerProps = PartProps & { handle?: string; modal?: boolean };

export function ModalTrigger({ handle, modal, ...props }: ModalTriggerProps) {
  const root = $use(Outside);
  const id = handle ?? root?.id;
  if (!id) throw new Error("A trigger that stands outside its dialog needs `handle`, the `handle` or `id` of the dialog.");
  const command = (modal ?? (handle ? true : root!.modal)) ? "show-modal" : "toggle-popover";
  return <ButtonPart attributes={{ "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": id, tabindex: 0, commandfor: id, command }} {...props} />;
}

export function ModalClose(props: PartProps) {
  const { id, modal } = $use(Modal);
  return <ButtonPart attributes={{ commandfor: id, command: modal ? "close" : "hide-popover" }} {...props} />;
}

export interface ModalFocus {
  initialFocus?: string | false;
  finalFocus?: string | false;
}

export function ModalPortal({ initialFocus, finalFocus, children, ...props }: Props<"dialog"> & ModalFocus) {
  const { id, modal, dismissable, nested, options } = $use(Modal);
  return (
    <dialog
      id={id}
      data-nested={nested || undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      {...(modal ? {} : { popover: dismissable ? "auto" : "manual" })}
      {...(initialFocus === false ? { autofocus: true } : {})}
      {...props}
      use={behaviour.with({ ...options, first: initialFocus, last: finalFocus })}
    >
      {children}
    </dialog>
  );
}

export type OverlayProps = Props<"button"> & { forceRender?: boolean };

export function ModalOverlay({ class: look, forceRender = false, ...props }: OverlayProps) {
  const { id, modal, dismissable, nested } = $use(Modal);
  return (
    <button
      type="button"
      tabindex={-1}
      aria-hidden="true"
      hidden={!modal}
      {...(dismissable ? { commandfor: id, command: "close" } : {})}
      class={cn("cursor-auto outline-none", look, nested && !forceRender && "opacity-0")}
      {...props}
    />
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
  const attributes = { id: `${id}-title` } as const;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <h2 {...attributes} {...props}>
      {children}
    </h2>
  );
}

export function ModalDescription({ render, children, ...props }: Props<"p"> & { render?: Render }) {
  const { id } = $use(Modal);
  const attributes = { id: `${id}-description` } as const;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <p {...attributes} {...props}>
      {children}
    </p>
  );
}
