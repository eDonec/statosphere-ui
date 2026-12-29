export function keepOnTop(element: HTMLElement, busy: () => boolean, moved: () => void, signal: AbortSignal): void {
  if (!element.popover) return;
  const page = element.ownerDocument;
  const home = element.parentNode!;
  const lift = (event?: Event): void => {
    if (event?.target === element) return;
    const top = [...page.querySelectorAll("dialog:modal")].at(-1) ?? home;
    if (element.matches(":popover-open")) {
      if (!busy() && top === element.parentNode) return;
      element.hidePopover();
    }
    const focus = page.activeElement as HTMLElement | null;
    if (top !== element.parentNode) top.append(element);
    element.showPopover();
    if (element.contains(focus)) focus!.focus({ preventScroll: true });
    moved();
  };
  for (const type of ["toggle", "close"]) page.addEventListener(type, lift, { capture: true, signal });
  lift();
}
