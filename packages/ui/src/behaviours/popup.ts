const opposite: Record<string, string> = { top: "bottom", bottom: "top", left: "right", right: "left", "inline-start": "inline-end", "inline-end": "inline-start" };

export const triggersOf = (popup: HTMLElement): NodeListOf<HTMLElement> => document.querySelectorAll(`[popovertarget="${popup.id}"],[aria-controls="${popup.id}"]`);

export const isRtl = (element: Element): boolean => getComputedStyle(element).direction === "rtl";

export type Point = readonly [number, number];

export const inside = ([x, y]: Point, a: Point, b: Point, c: Point): boolean => {
  const side = (p: Point, q: Point): boolean => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]) < 0;
  return side(a, b) === side(b, c) && side(b, c) === side(c, a);
};

export function reflect(popup: HTMLElement, open: boolean, first: Element | undefined = triggersOf(popup)[0]): void {
  for (const trigger of triggersOf(popup)) trigger.ariaExpanded = `${open}`;
  flip(popup, open, first);
}

export function flip(popup: HTMLElement, open: boolean, first: Element | undefined): void {
  const side = (popup.dataset.wanted ??= popup.dataset.side ?? "");
  popup.dataset.side = side;
  if (!open || !first || !side) return;
  const from = first.getBoundingClientRect();
  const to = popup.getBoundingClientRect();
  const middle = (box: DOMRect, down: boolean): number => (down ? box.top + box.bottom : box.left + box.right);
  const down = side === "top" || side === "bottom";
  const after = middle(to, down) > middle(from, down);
  const wanted = side === "bottom" || side === "right" || side === (isRtl(popup) ? "inline-start" : "inline-end");
  if (after !== wanted) popup.dataset.side = opposite[side]!;
}

export type Point = readonly [number, number];

export const inside = ([x, y]: Point, a: Point, b: Point, c: Point): boolean => {
  const side = (p: Point, q: Point): boolean => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]) < 0;
  return side(a, b) === side(b, c) && side(b, c) === side(c, a);
};
