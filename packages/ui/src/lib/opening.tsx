import { ended } from "../behaviours/ended";
import { refer } from "../behaviours/refer";

export type OpenChange = (open: boolean, event: Event) => void;

export interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OpenChange;
  onOpenChangeComplete?: (open: boolean) => void;
  triggerId?: string | null;
  defaultTriggerId?: string | null;
}

const isOpen = (popup: HTMLElement): boolean => popup.matches(":popover-open,[open]");

function turn(popup: HTMLElement, open: boolean): void {
  if (isOpen(popup) === open) return;
  if (popup.popover) popup.togglePopover(open);
  else if (open) (popup as HTMLDialogElement).showModal();
  else (popup as HTMLDialogElement).close();
}

export function Opening({ id, open = null, triggerId = null, onOpenChange, onOpenChangeComplete }: Omit<OpenProps, "open" | "defaultOpen"> & { id: string; open?: boolean | null }) {
  $effect(() => {
    const popup = document.getElementById(id)!;
    const stop = new AbortController();
    const options = { signal: stop.signal };
    let asked = false;
    let back = false;
    let returned = false;
    const ask = (event: Event): void => {
      if (event.target !== popup) return;
      const next = (event as ToggleEvent).newState === "open";
      const told = asked;
      asked = false;
      const { dataset } = popup;
      if (told || (next === isOpen(popup) && (event.isTrusted || event.type === "cancel")) || dataset.held === `${next}`) return;
      const request = event.cancelable ? event : new Event(event.type, { cancelable: true });
      dataset.asking = "";
      onOpenChange?.(next, request);
      delete dataset.asking;
      const refused = request.defaultPrevented || (dataset.held !== undefined && dataset.held !== `${next}`);
      if (refused) event.preventDefault();
      asked = event.type === "cancel" && !refused;
      back = refused && !event.defaultPrevented;
    };
    popup.addEventListener("beforetoggle", ask, options);
    popup.addEventListener("cancel", ask, options);
    popup.addEventListener(
      "command",
      (event) => {
        if (event.target !== popup || (event as Event & { command: string }).command !== "close") return;
        event.preventDefault();
        if (popup.dispatchEvent(new Event("cancel", { cancelable: true }))) (popup as HTMLDialogElement).close();
      },
      options,
    );
    popup.addEventListener(
      "toggle",
      (event) => {
        if (event.target !== popup) return;
        const again = returned;
        returned = back;
        if (back) {
          back = false;
          asked = true;
          turn(popup, true);
          asked = false;
        }
        if (again || returned) return;
        const shown = isOpen(popup);
        void ended(popup, () => shown === isOpen(popup)).then((done) => {
          if (done) onOpenChangeComplete?.(shown);
        });
      },
      options,
    );
    return () => stop.abort();
  });

  $effect(() => {
    const popup = document.getElementById(id)!;
    if (triggerId === null) delete popup.dataset.trigger;
    else if (popup.dataset.trigger !== triggerId || !isOpen(popup)) {
      popup.dataset.trigger = triggerId;
      refer(popup);
    }
    if (open === null) delete popup.dataset.held;
    else {
      popup.dataset.held = `${open}`;
      if (popup.dataset.asking === undefined) turn(popup, open);
    }
  });

  return <span hidden />;
}

export function FirstTrigger({ id, triggerId }: { id: string; triggerId: string }) {
  $effect(() => {
    const popup = document.getElementById(id)!;
    const stop = new AbortController();
    popup.dataset.trigger = triggerId;
    refer(popup);
    popup.addEventListener(
      "toggle",
      ({ target, newState }) => {
        if (target !== popup || newState === "open") return;
        delete popup.dataset.trigger;
        stop.abort();
      },
      { signal: stop.signal },
    );
    return () => stop.abort();
  });

  return <span hidden />;
}
