import { tabbables } from "../lib/tabbable";
import { leave, triggersOf } from "./popup";

export interface ModalOptions {
  open?: boolean;
  trap?: boolean;
  first?: string | false;
  last?: string | false;
}

export default (dialog: HTMLDialogElement, { open, trap, first, last }: ModalOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  const loose = !!dialog.popover;
  let source: HTMLElement | null = null;
  let placing = false;
  const start = first ? document.getElementById(first) : null;

  dialog.tabIndex = -1;
  if (start) start.autofocus = true;

  for (const name of ["pointerdown", "keydown"] as const)
    document.addEventListener(
      name,
      (event) => {
        const quiet = first === false || ("pointerType" in event && event.pointerType === "touch" && !dialog.querySelector("[autofocus]:not([aria-hidden])"));
        dialog.autofocus = quiet;
        dialog.querySelector(":scope > [aria-hidden]")?.toggleAttribute("autofocus", quiet && !loose);
      },
      { signal, capture: true },
    );
  dialog.addEventListener(
    "mousedown",
    (event) => {
      if (event.target === dialog || (event.target as Element).matches("dialog > [aria-hidden]")) event.preventDefault();
    },
    { signal },
  );
  dialog.addEventListener(
    "command",
    (event) => {
      if (event.target === dialog && !dialog.matches(":is([open],:popover-open)")) source = (event as Event & { source: HTMLElement | null }).source;
    },
    { signal },
  );
  dialog.addEventListener(
    "toggle",
    (event) => {
      const inner = dialog.querySelectorAll("dialog:is([open],:popover-open)").length;
      const content = dialog.querySelector<HTMLElement>(":scope > [data-slot$=content]");
      content?.style.setProperty("--nested-dialogs", `${inner}`);
      content?.toggleAttribute("data-nested-dialog-open", inner > 0);
      if (event.target !== dialog) return;
      const shown = event.newState === "open";
      const triggers = document.querySelectorAll<HTMLElement>(`[aria-haspopup][commandfor="${dialog.id}"]`);
      if (shown) source = document.getElementById(dialog.dataset.trigger ?? "") ?? source ?? (triggers.length === 1 ? triggers[0]! : null);
      for (const trigger of triggers) {
        const on = shown && trigger === source;
        trigger.ariaExpanded = `${on}`;
        trigger.toggleAttribute("data-popup-open", on);
      }
      const active = document.activeElement as HTMLElement;
      if (shown) {
        if (loose && first === false) source?.focus({ preventScroll: true });
        else if (loose) {
          placing = true;
          start?.focus();
          placing = false;
        }
        else if (dialog.autofocus) dialog.focus({ preventScroll: true });
        else if (active?.matches("[type=radio]:not(:checked,[autofocus])")) tabbables(dialog)[0]?.focus();
      } else if (last !== undefined) leave(last, source);
      else if (start && active === start) source?.focus();
      else if (active === document.body && !source?.checkVisibility()) {
        const around = source?.closest<HTMLElement>("[popover]");
        if (around) triggersOf(around)[0]?.focus();
      }
      if (!shown) source = null;
    },
    { signal, capture: true },
  );
  if (dialog.popover === "auto" && !trap) {
    const triggers = document.querySelectorAll<HTMLElement>(`[commandfor="${dialog.id}"]`);
    for (const part of [dialog, ...triggers])
      part.addEventListener(
        "focusout",
        ({ relatedTarget }) => {
          if (placing || !(relatedTarget instanceof Node) || !dialog.matches(":popover-open") || [dialog, ...triggers].some((area) => area.contains(relatedTarget))) return;
          if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.hidePopover();
        },
        { signal },
      );
  }
  if (trap)
    dialog.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Tab") return;
        const all = tabbables(dialog);
        const at = all.indexOf(document.activeElement as HTMLElement);
        const next = event.shiftKey ? (at < 1 ? all.at(-1) : undefined) : at === all.length - 1 ? all[0] : undefined;
        if (!next && all.length) return;
        event.preventDefault();
        next?.focus();
      },
      { signal },
    );
  if (open) loose ? dialog.showPopover() : dialog.showModal();

  return () => stop.abort();
};
