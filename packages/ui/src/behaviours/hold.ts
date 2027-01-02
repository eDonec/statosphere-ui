const names = ["position-area", "margin", "align-self", "justify-self", "min-height", "max-height", "position-try-fallbacks"];

const held = new WeakMap<HTMLElement, { inner: Set<HTMLElement>; names: string[] }>();
const holders = new WeakMap<HTMLElement, HTMLElement>();

const choosesAgain = (): boolean => CSS.supports("position-try-fallbacks:flip-x") && !CSS.supports("overlay:auto") && !CSS.supports("-moz-appearance:none");

function release(popup: HTMLElement): void {
  const outer = holders.get(popup);
  const now = outer && held.get(outer);
  holders.delete(popup);
  if (!now?.inner.delete(popup) || now.inner.size) return;
  for (const name of now.names) outer!.style.removeProperty(name);
  held.delete(outer!);
}

export function hold(popup: HTMLElement, open: boolean, trigger: Element | undefined): void {
  if (!open) return release(popup);
  const outer = trigger?.closest<HTMLElement>("[popover]:popover-open");
  if (outer === holders.get(popup)) return;
  release(popup);
  if (!outer || outer === popup || !choosesAgain()) return;
  const style = getComputedStyle(outer);
  if (style.getPropertyValue("position-area") === "none") return;
  let now = held.get(outer);
  if (!now) {
    const free = names.filter((name) => !outer.style.getPropertyValue(name));
    const values = free.map((name) => (name === "position-try-fallbacks" ? "none" : style.getPropertyValue(name)));
    free.forEach((name, index) => outer.style.setProperty(name, values[index]!));
    held.set(outer, (now = { inner: new Set(), names: free }));
  }
  now.inner.add(popup);
  holders.set(popup, outer);
}
