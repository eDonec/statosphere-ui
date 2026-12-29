export function whileOpen(popup: HTMLElement, signal: AbortSignal, listen: (signal: AbortSignal) => void): void {
  let now: AbortController | undefined;
  const turn = (open: boolean): void => {
    if (open === !!now) return;
    now?.abort();
    now = open ? new AbortController() : undefined;
    if (now) listen(AbortSignal.any([signal, now.signal]));
  };
  const check = (): void => turn(!signal.aborted && popup.matches(":popover-open"));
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
