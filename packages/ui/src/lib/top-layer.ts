export function keepOnTop(element: HTMLElement, busy: () => boolean, moved: () => void, signal: AbortSignal): () => boolean {
  if (!element.popover) return () => false;
  const page = element.ownerDocument;
  const home = element.parentNode!;
  let under = false;
  const lift = (event?: Event): void => {
    const leaving = event?.type === "beforetoggle" && event.target;
    if (event?.target === element || (leaving && (leaving !== element.parentNode || (event as ToggleEvent).newState === "open"))) return;
    const used = busy();
    under = !used;
    const open = element.matches(":popover-open");
    if (!used && open && element.parentNode === home) return;
    const top = (used && [...page.querySelectorAll("dialog:modal")].filter((dialog) => dialog !== leaving).at(-1)) || home;
    if (open) element.hidePopover();
    const focus = page.activeElement as HTMLElement | null;
    if (top !== element.parentNode) top.append(element);
    element.showPopover();
    if (element.contains(focus)) ((leaving as HTMLElement) || focus!).focus({ preventScroll: true });
    moved();
  };
  for (const type of ["beforetoggle", "toggle", "close"]) page.addEventListener(type, lift, { capture: true, signal });
  lift();
  under = false;
  return () => {
    if (!under) return false;
    lift();
    return true;
  };
}
