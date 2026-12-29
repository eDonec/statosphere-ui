const opposite: Record<string, string> = { top: "bottom", bottom: "top", left: "right", right: "left", "inline-start": "inline-end", "inline-end": "inline-start" };

const namedBy = (popup: HTMLElement): string => `[popovertarget="${popup.id}"],[aria-controls="${popup.id}"]`;

export const triggersOf = (popup: HTMLElement): NodeListOf<HTMLElement> => document.querySelectorAll(namedBy(popup));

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
  document.addEventListener(
    "click",
    ({ detail, target }) => {
      if (!detail && popup.matches(":popover-open") && ![popup, ...parts()].some((part) => part?.contains(target as Node))) close();
    },
    { signal, capture: true },
  );
}

export function shield(popup: HTMLElement, signal: AbortSignal): void {
  let held = false;
  document.addEventListener(
    "pointerdown",
    ({ target }) => {
      held = "modal" in popup.dataset && !("hovered" in popup.dataset) && popup.matches(":popover-open") && !popup.contains(target as Node) && !(target as Element).closest("[popovertarget],input");
    },
    { signal, capture: true },
  );
  document.addEventListener(
    "click",
    (event) => {
      if (!held || !event.detail) return;
      held = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { signal, capture: true },
  );
}

const nameOf = (popup: HTMLElement): string => `--${popup.id}-now`;
const follows = (popup: HTMLElement, trigger: HTMLElement): boolean => trigger.style.getPropertyValue("anchor-name").includes(nameOf(popup));

export const opener = (popup: HTMLElement): HTMLElement | undefined => {
  const triggers = [...triggersOf(popup)];
  return triggers.find((trigger) => follows(popup, trigger)) ?? triggers[0];
};

export function follow(popup: HTMLElement, trigger: HTMLElement, names = true): void {
  const name = nameOf(popup);
  const triggers = triggersOf(popup);
  if (triggers.length < 2 && (trigger.id || !names)) return;
  for (const { style } of triggers) style.setProperty("anchor-name", style.getPropertyValue("anchor-name").replace(`, ${name}`, ""));
  trigger.style.setProperty("anchor-name", `${trigger.style.getPropertyValue("anchor-name")}, ${name}`);
  popup.style.setProperty("position-anchor", name);
  if (!names) return;
  if (document.getElementById(trigger.id) !== trigger) trigger.id = `${popup.id}-trigger-${[...triggers].indexOf(trigger)}`;
  popup.setAttribute("aria-labelledby", trigger.id);
}

export function reflect(popup: HTMLElement, open: boolean, first?: Element): void {
  const triggers = [...triggersOf(popup)];
  const now = triggers.find((trigger) => follows(popup, trigger));
  flip(popup, open, first ?? now ?? triggers[0]);
  for (const trigger of triggers) {
    const on = open && (!now || trigger === now);
    trigger.ariaExpanded = `${on}`;
    if (on) trigger.dataset.popupSide = "over" in popup.dataset ? "none" : popup.dataset.side;
    else delete trigger.dataset.popupSide;
  }
}

export function flip(popup: HTMLElement, open: boolean, first: Element | undefined): void {
  const side = (popup.dataset.wanted ??= popup.dataset.side ?? "");
  popup.dataset.side = side;
  if (!open || !first || !side) return;
  const from = first.getBoundingClientRect();
  const to = popup.getBoundingClientRect();
  const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = popup;
  const beside = left >= from.right - 1 || left + width <= from.left + 1;
  const stacked = top >= from.bottom - 1 || top + height <= from.top + 1;
  const middle = (box: DOMRect, down: boolean): number => (down ? box.top + box.bottom : box.left + box.right);
  const down = side === "top" || side === "bottom";
  const after = middle(to, down) > middle(from, down);
  if (down ? beside && !stacked : stacked && !beside) {
    popup.dataset.side = down ? (left < from.left ? "left" : "right") : top < from.top ? "top" : "bottom";
    return;
  }
  const wanted = side === "bottom" || side === "right" || side === (isRtl(popup) ? "inline-start" : "inline-end");
  if (after !== wanted) popup.dataset.side = opposite[side]!;
}

export function resized(element: Element, run: () => void, signal: AbortSignal): void {
  const sizes = new ResizeObserver(() => {
    run();
    requestAnimationFrame(() => signal.aborted || run());
  });
  sizes.observe(element);
  signal.addEventListener("abort", () => sizes.disconnect());
}

export async function ended(popup: HTMLElement, lasts: () => boolean): Promise<boolean> {
  while (lasts()) {
    const running = popup.getAnimations({ subtree: true }).filter(({ playState, effect }) => playState !== "finished" && effect?.getComputedTiming().endTime !== Infinity);
    if (!running.length) return true;
    await Promise.allSettled(running.map(({ finished }) => finished));
  }
  return false;
}
