const locking = new Set<HTMLElement>();

export function lock(popup: HTMLElement, on: boolean): void {
  locking[on ? "add" : "delete"](popup);
  document.documentElement.toggleAttribute("data-locked", locking.size > 0);
}

export function whileOpen(popup: HTMLElement, signal: AbortSignal, listen: (signal: AbortSignal) => void): void {
  let now: AbortController | undefined;
  const turn = (open: boolean): void => {
    if (open === !!now) return;
    now?.abort();
    now = open ? new AbortController() : undefined;
    if (now) listen(AbortSignal.any([signal, now.signal]));
  };
  const check = (): void => turn(!signal.aborted && popup.matches(":popover-open,dialog:modal"));
  popup.addEventListener(
    "beforetoggle",
    ({ target, newState }) => {
      if (target !== popup) return;
      turn(newState === "open");
      if (now) setTimeout(check);
    },
    { signal },
  );
  check();
}
