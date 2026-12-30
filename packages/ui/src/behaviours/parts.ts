const names = ["popovertarget", "data-popup", "data-input-of", "data-clear-of", "data-chips-of", "data-value-of"];
const looks = names.map((name) => `[${name}]`).join();
let parts: Map<string, HTMLElement[]> | undefined;
let labels: Map<string, HTMLElement[]> | undefined;

export function partsOf(name: string, id: string): HTMLElement[] {
  if (!parts) {
    parts = new Map();
    for (const part of document.querySelectorAll<HTMLElement>(looks))
      for (const each of names) {
        const key = part.hasAttribute(each) && `${each} ${part.getAttribute(each)}`;
        if (key) parts.set(key, [...(parts.get(key) ?? []), part]);
      }
    queueMicrotask(() => (parts = undefined));
  }
  return parts.get(`${name} ${id}`) ?? [];
}

export function labelsFor(id: string): HTMLElement[] {
  if (!labels) {
    labels = Map.groupBy(document.getElementsByTagName("label"), (label) => label.htmlFor);
    queueMicrotask(() => (labels = undefined));
  }
  return (id && labels.get(id)) || [];
}

export function nearest(from: Element, name: string, id: string): HTMLElement | undefined {
  for (let around = from.parentElement; around; around = around.parentElement) {
    const part = around.querySelector<HTMLElement>(`[${name}="${id}"]`);
    if (part) return part;
  }
}
