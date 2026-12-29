const opposite: Record<string, string> = { top: "bottom", bottom: "top", left: "right", right: "left", "inline-start": "inline-end", "inline-end": "inline-start" };

export const isRtl = (element: Element): boolean => getComputedStyle(element).direction === "rtl";

export type Point = readonly [number, number];

export const inside = ([x, y]: Point, a: Point, b: Point, c: Point): boolean => {
  const side = (p: Point, q: Point): boolean => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]) < 0;
  return side(a, b) === side(b, c) && side(b, c) === side(c, a);
};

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
