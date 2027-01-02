const names = ["position-area", "margin", "align-self", "justify-self", "min-height", "max-height"];

const held = new WeakMap<HTMLElement, { inner: Set<HTMLElement>; names: string[] }>();

const choosesAgain = (): boolean => CSS.supports("position-try-fallbacks:flip-x") && !CSS.supports("overlay:auto") && !CSS.supports("-moz-appearance:none");

export function hold(popup: HTMLElement, open: boolean, trigger: Element | undefined): void {
  const outer = trigger?.closest<HTMLElement>("[popover]:popover-open");
  if (!outer || outer === popup || !choosesAgain()) return;
  const now = held.get(outer);
  if (!open) {
    if (!now?.inner.delete(popup) || now.inner.size) return;
    for (const name of now.names) outer.style.removeProperty(name);
    held.delete(outer);
  } else if (now) now.inner.add(popup);
  else {
    const style = getComputedStyle(outer);
    const free = [...names, "position-try-fallbacks"].filter((name) => !outer.style.getPropertyValue(name));
    const values = free.map((name) => (name === "position-try-fallbacks" ? "none" : style.getPropertyValue(name)));
    if (style.getPropertyValue("position-area") === "none") return;
    free.forEach((name, index) => outer.style.setProperty(name, values[index]!));
    held.set(outer, { inner: new Set([popup]), names: free });
  }
}
