import { namedBy } from "./popup";

export function meet(popup: HTMLElement, signal: AbortSignal, bind: (trigger: HTMLElement) => void, selector = (): string => namedBy(popup)): void {
  const met = new WeakSet<Element>();
  const look = ({ target }: Event): void => {
    const trigger = (target as Element).closest?.<HTMLElement>(selector());
    if (!trigger || met.has(trigger)) return;
    met.add(trigger);
    bind(trigger);
  };
  for (const name of ["pointerenter", "pointerover", "pointerdown", "focusin", "keydown", "click"]) document.addEventListener(name, look, { signal, capture: true });
}
