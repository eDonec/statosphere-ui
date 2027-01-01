import { lock } from "./lock";
import { leave, seen, whileOpen } from "./while-open";

export interface ModalOptions {
  first?: string | false;
  last?: string | false;
}

const presses = ["pointerdown", "keydown"] as const;
const modals = new Set<() => void>();
let touched = false;

function note(event: PointerEvent | KeyboardEvent): void {
  const before = touched;
  touched = "pointerType" in event && event.pointerType === "touch";
  if (touched || before) for (const quieten of modals) quieten();
}

function count(dialog: HTMLElement): void {
  const inner = dialog.querySelectorAll("dialog:is([open],:popover-open)").length;
  const content = dialog.querySelector<HTMLElement>(":scope > [data-slot$=content]");
  content?.style.setProperty("--nested-dialogs", `${inner}`);
  content?.toggleAttribute("data-nested-dialog-open", inner > 0);
}

function mark(trigger: HTMLElement, on: boolean): void {
  trigger.ariaExpanded = `${on}`;
  trigger.toggleAttribute("data-popup-open", on);
}

export default (dialog: HTMLDialogElement, { first, last }: ModalOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  const loose = !!dialog.popover;
  let source: HTMLElement | null = null;
  let before: HTMLElement | null = null;
  const start = first ? document.getElementById(first) : null;

  dialog.tabIndex = -1;
  if (start) start.autofocus = true;

  const quieten = (): void => {
    const quiet = first === false || (touched && !dialog.querySelector("[autofocus]:not([aria-hidden])"));
    dialog.autofocus = quiet;
    dialog.querySelector(":scope > [aria-hidden]")?.toggleAttribute("autofocus", quiet && !loose);
  };
  if (!modals.size) for (const name of presses) document.addEventListener(name, note, true);
  modals.add(quieten);
  signal.addEventListener("abort", () => {
    modals.delete(quieten);
    if (!modals.size) for (const name of presses) document.removeEventListener(name, note, true);
  });
  quieten();
  whileOpen(dialog, signal, (signal) => {
    let outer = dialog.parentElement?.closest("dialog");
    if (!loose) lock(dialog, true);
    signal.addEventListener("abort", () => {
      lock(dialog, false);
      if (dialog.isConnected) return;
      dialog.removeAttribute("open");
      if (source) mark(source, false);
      source = null;
      for (; outer; outer = outer.parentElement?.closest("dialog")) count(outer);
    });
  });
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
    "beforetoggle",
    ({ target, newState }) => {
      if (target === dialog && newState === "open") dialog.addEventListener("beforetoggle", () => (before = document.activeElement as HTMLElement | null), { once: true, signal });
    },
    { signal, capture: true },
  );
  dialog.addEventListener(
    "toggle",
    (event) => {
      count(dialog);
      if (event.target !== dialog) return;
      const shown = event.newState === "open";
      const triggers = document.querySelectorAll<HTMLElement>(`[aria-haspopup][commandfor="${dialog.id}"]`);
      if (shown) source = document.getElementById(dialog.dataset.trigger ?? "") ?? source ?? (triggers.length === 1 ? triggers[0]! : null);
      for (const trigger of triggers) mark(trigger, shown && trigger === source);
      const active = document.activeElement as HTMLElement;
      if (shown) {
        if (loose && first === false) source?.focus({ preventScroll: true });
        else if (loose) {
          dialog.dataset.placing = "";
          start?.focus();
          delete dialog.dataset.placing;
        } else if (dialog.autofocus) dialog.focus({ preventScroll: true });
        else if (active?.matches("[type=radio]:not(:checked,[autofocus])")) dialog.querySelector<HTMLElement>(`[type=radio][name="${CSS.escape((active as HTMLInputElement).name)}"]:checked`)?.focus();
      } else if (last !== undefined) leave(last, source);
      else if (start && active === start) source?.focus();
      else if ((active === document.body || dialog.contains(active)) && !loose && source && seen(source)) source.focus({ preventScroll: true });
      else if (active === document.body) before?.focus({ preventScroll: true });
      if (!shown) source = null;
    },
    { signal, capture: true },
  );

  return () => stop.abort();
};
