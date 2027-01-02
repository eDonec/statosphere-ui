import { hold } from "./hold";
import { flip } from "./place";
import { nameOf, triggersOf, whileOpen } from "./while-open";

export function clickedOutside(popup: HTMLElement, parts: () => Iterable<Element | null | undefined>, signal: AbortSignal, close: () => void): void {
  whileOpen(popup, signal, (signal) =>
    document.addEventListener(
      "click",
      ({ detail, target }) => {
        if (!detail && ![popup, ...parts()].some((part) => part?.contains(target as Node))) close();
      },
      { signal, capture: true },
    ),
  );
}

const follows = (popup: HTMLElement, trigger: HTMLElement): boolean => trigger.style.getPropertyValue("--a-now").includes(nameOf(popup));

export const opener = (popup: HTMLElement): HTMLElement | undefined => {
  const triggers = [...triggersOf(popup)];
  return triggers.find((trigger) => follows(popup, trigger)) ?? triggers[0];
};

function shrink(popup: HTMLElement, open: boolean): void {
  const shrunk = (): boolean => popup.scrollHeight > popup.clientHeight && getComputedStyle(popup).maxHeight.includes("%");
  const before = "shrunk" in popup.dataset;
  if (!popup.toggleAttribute("data-shrunk", open && shrunk()) || before) return;
  const sizes = new ResizeObserver(() => {
    if (!popup.toggleAttribute("data-shrunk", "shrunk" in popup.dataset && shrunk())) sizes.disconnect();
  });
  sizes.observe(popup);
}

export function reflect(popup: HTMLElement, open: boolean, first?: Element): void {
  const triggers = [...triggersOf(popup)];
  const now = triggers.find((trigger) => follows(popup, trigger));
  const placed = open && !("over" in popup.dataset);
  const from = first ?? now ?? triggers[0];
  hold(popup, open, from);
  flip(popup, placed, from);
  shrink(popup, placed);
  for (const trigger of triggers) {
    const on = open && (!now || trigger === now);
    trigger.ariaExpanded = `${on}`;
    if (on) trigger.dataset.popupSide = "over" in popup.dataset ? "none" : popup.dataset.side;
    else delete trigger.dataset.popupSide;
  }
}
