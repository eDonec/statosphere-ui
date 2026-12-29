import { whileOpen } from "./while-open";

const opposite: Record<string, string> = { top: "bottom", bottom: "top", left: "right", right: "left", "inline-start": "inline-end", "inline-end": "inline-start" };

export const namedBy = (popup: HTMLElement): string => `[popovertarget="${popup.id}"],[aria-controls="${popup.id}"]`;

export const triggersOf = (popup: HTMLElement): NodeListOf<HTMLElement> => document.querySelectorAll(namedBy(popup));

export const seen = (element: Element): boolean => element.checkVisibility({ visibilityProperty: true });

export const isRtl = (element: Element): boolean => getComputedStyle(element).direction === "rtl";

export type Point = readonly [number, number];

export const inside = ([x, y]: Point, a: Point, b: Point, c: Point): boolean => {
  const side = (p: Point, q: Point): boolean => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]) < 0;
  return side(a, b) === side(b, c) && side(b, c) === side(c, a);
};

export function leave(last: string | false, source: Element | null | undefined): void {
  if (last) document.getElementById(last)?.focus();
  else if (source && document.activeElement === source) (source as HTMLElement).blur();
}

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

export const nameOf = (popup: HTMLElement): string => `--${popup.id}-now`;
const follows = (popup: HTMLElement, trigger: HTMLElement): boolean => trigger.style.getPropertyValue("anchor-name").includes(nameOf(popup));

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
  flip(popup, placed, first ?? now ?? triggers[0]);
  shrink(popup, placed);
  for (const trigger of triggers) {
    const on = open && (!now || trigger === now);
    trigger.ariaExpanded = `${on}`;
    if (on) trigger.dataset.popupSide = "over" in popup.dataset ? "none" : popup.dataset.side;
    else delete trigger.dataset.popupSide;
  }
}

function sideOf(popup: HTMLElement, side: string, first: Element): string {
  const from = first.getBoundingClientRect();
  const to = popup.getBoundingClientRect();
  const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = popup;
  const beside = left >= from.right - 1 || left + width <= from.left + 1;
  const stacked = top >= from.bottom - 1 || top + height <= from.top + 1;
  const middle = (box: DOMRect, down: boolean): number => (down ? box.top + box.bottom : box.left + box.right);
  const down = side === "top" || side === "bottom";
  if (down ? beside && !stacked : stacked && !beside) return down ? (left < from.left ? "left" : "right") : top < from.top ? "top" : "bottom";
  const wanted = side === "bottom" || side === "right" || side === (isRtl(popup) ? "inline-start" : "inline-end");
  return middle(to, down) > middle(from, down) === wanted ? side : opposite[side]!;
}

export function flip(popup: HTMLElement, open: boolean, first: Element | undefined): void {
  const wanted = (popup.dataset.wanted ??= popup.dataset.side ?? "");
  const side = open && first && wanted ? sideOf(popup, wanted, first) : wanted;
  if (popup.dataset.side !== side) popup.dataset.side = side;
}

export function resized(element: Element, run: () => void, signal: AbortSignal): void {
  const sizes = new ResizeObserver(() => {
    run();
    requestAnimationFrame(() => signal.aborted || run());
  });
  sizes.observe(element);
  signal.addEventListener("abort", () => sizes.disconnect());
}
