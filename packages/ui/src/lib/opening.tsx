export type OpenChange = (open: boolean, event: Event) => void;

export interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OpenChange;
  onOpenChangeComplete?: (open: boolean) => void;
  triggerId?: string | null;
}

const isOpen = (popup: HTMLElement): boolean => popup.matches(":popover-open,[open]");

function turn(popup: HTMLElement, open: boolean): void {
  if (isOpen(popup) === open) return;
  if (popup.popover) popup.togglePopover(open);
  else if (open) (popup as HTMLDialogElement).showModal();
  else (popup as HTMLDialogElement).close();
}

export function Opening({ id, open = null, begin = false, triggerId = null, onOpenChange, onOpenChangeComplete }: Omit<OpenProps, "open" | "defaultOpen"> & { id: string; open?: boolean | null; begin?: boolean }) {
  $effect(() => {
    if (begin) turn(document.getElementById(id)!, true);
  });

  $effect(() => {
    const popup = document.getElementById(id)!;
    const stop = new AbortController();
    const options = { signal: stop.signal };
    if (triggerId === null) delete popup.dataset.trigger;
    else popup.dataset.trigger = triggerId;
    if (open !== null) turn(popup, open);
    let asked = false;
    let back = false;
    const ask = (event: Event): void => {
      if (event.target !== popup) return;
      const next = (event as ToggleEvent).newState === "open";
      const told = asked;
      asked = false;
      if (told || next === isOpen(popup)) return;
      const request = event.cancelable ? event : new Event(event.type, { cancelable: true });
      onOpenChange?.(next, request);
      if (open !== null) event.preventDefault();
      asked = event.type === "cancel" && !event.defaultPrevented;
      back = request.defaultPrevented && !event.defaultPrevented;
    };
    popup.addEventListener("beforetoggle", ask, options);
    popup.addEventListener("cancel", ask, options);
    popup.addEventListener(
      "toggle",
      (event) => {
        if (event.target !== popup) return;
        const shown = isOpen(popup);
        if (open !== null) turn(popup, open);
        else if (back) turn(popup, true);
        back = false;
        void Promise.allSettled(popup.getAnimations({ subtree: true }).map((animation) => animation.finished)).then(() => {
          if (shown === isOpen(popup)) onOpenChangeComplete?.(shown);
        });
      },
      options,
    );
    return () => stop.abort();
  });

  return <span hidden />;
}
