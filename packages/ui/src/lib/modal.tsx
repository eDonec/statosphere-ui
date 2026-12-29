import type { Children } from "statosphere";
import { cn } from "./cn";
import type { Props } from "./props";
import { ButtonPart, type PartProps } from "./slot";

interface Root {
  id: string;
  modal: boolean;
  dismissable: boolean;
  nested: boolean;
}

export const Modal = $context<Root>();
const Inside = $context<boolean>(false);

export interface ModalRootProps {
  id?: string;
  modal?: boolean;
  disablePointerDismissal?: boolean;
  children?: Children;
}

export function ModalRoot({ id: given, modal = true, disablePointerDismissal = false, children }: ModalRootProps) {
  const own = $id();
  const id = given ?? own;
  const nested = $use(Inside);
  return (
    <Modal.Provider value={{ id, modal, dismissable: !disablePointerDismissal, nested }}>
      <Inside.Provider value={true}>{children}</Inside.Provider>
    </Modal.Provider>
  );
}

export function ModalTrigger(props: PartProps) {
  const { id, modal } = $use(Modal);
  return <ButtonPart attributes={{ "aria-haspopup": "dialog", tabindex: 0, commandfor: id, command: modal ? "show-modal" : "toggle-popover" }} {...props} />;
}

export function ModalClose(props: PartProps) {
  const { id, modal } = $use(Modal);
  return <ButtonPart attributes={{ commandfor: id, command: modal ? "close" : "hide-popover" }} {...props} />;
}

export function ModalPortal({ children, ...props }: Props<"dialog">) {
  const { id, modal, dismissable, nested } = $use(Modal);
  return (
    <dialog
      id={id}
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

export function ModalOverlay({ class: look, ...props }: Props<"button">) {
  const { id, modal, dismissable, nested } = $use(Modal);
  return (
    <button
      type="button"
      tabindex={-1}
      aria-hidden="true"
      hidden={!modal}
      {...(dismissable ? { commandfor: id, command: "close" } : {})}
      class={cn("cursor-auto outline-none", look, nested && "opacity-0")}
      {...props}
    />
  );
}

export type Naming = Pick<Props<"dialog">, "role" | "aria-label" | "aria-labelledby" | "aria-describedby">;

export function naming({ role, "aria-label": label, "aria-labelledby": labelledby, "aria-describedby": describedby }: Naming, id: string) {
  return {
    ...(role ? { role } : {}),
    ...(label ? { "aria-label": label, "aria-labelledby": undefined } : {}),
    ...(labelledby ? { "aria-labelledby": labelledby } : {}),
    "aria-describedby": describedby ?? `${id}-description`,
  };
}

export function ModalTitle(props: Props<"h2">) {
  const { id } = $use(Modal);
  return <h2 id={`${id}-title`} {...props} />;
}

export function ModalDescription(props: Props<"p">) {
  const { id } = $use(Modal);
  return <p id={`${id}-description`} {...props} />;
}
