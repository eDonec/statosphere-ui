export const nameOf = (popup: HTMLElement): string => `--${popup.id}-now`;

export const namedBy = (popup: HTMLElement): string => `[popovertarget="${popup.id}"],[aria-controls="${popup.id}"]`;

export const triggersOf = (popup: HTMLElement): NodeListOf<HTMLElement> => document.querySelectorAll(namedBy(popup));

export const composing = (event: KeyboardEvent): boolean => event.isComposing || event.keyCode === 229;

export const seen = (element: Element): boolean => element.checkVisibility({ visibilityProperty: true });

export function leave(last: string | false, source: Element | null | undefined): void {
  if (last) document.getElementById(last)?.focus();
  else if (source && document.activeElement === source) (source as HTMLElement).blur();
}

export function whileOpen(popup: HTMLElement, signal: AbortSignal, listen: (signal: AbortSignal) => void): void {
  let now: AbortController | undefined;
  const turn = (open: boolean): void => {
    if (open === !!now) return;
    now?.abort();
    now = open ? new AbortController() : undefined;
    if (!now) return gone.disconnect();
    gone.observe(document.body, { childList: true, subtree: true });
    listen(AbortSignal.any([signal, now.signal]));
  };
  const gone = new MutationObserver(() => popup.isConnected || turn(false));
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
