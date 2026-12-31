const names = ["popovertarget", "data-popup", "data-input-of", "data-clear-of", "data-chips-of", "data-value-of"];
const looks = names.map((name) => `[${name}]`).join();
const found = new Map<ParentNode, Map<string, HTMLElement[]>>();
let labels: Map<string, HTMLElement[]> | undefined;

export function partsOf(name: string, id: string, around: ParentNode = document): HTMLElement[] {
  let parts = found.get(around);
  if (!parts) {
    if (!found.size) queueMicrotask(() => found.clear());
    found.set(around, (parts = new Map()));
    for (const part of around.querySelectorAll<HTMLElement>(looks))
      for (const each of names) {
        const key = part.hasAttribute(each) && `${each} ${part.getAttribute(each)}`;
        if (key) parts.set(key, [...(parts.get(key) ?? []), part]);
      }
  }
  return parts.get(`${name} ${id}`) ?? [];
}

export const homeOf = (store: HTMLElement, name: string, id: string): ParentNode => (partsOf(name, id, store.parentElement!).length ? store.parentElement! : document);

export function labelsFor(id: string): HTMLElement[] {
  if (!labels) {
    labels = Map.groupBy(document.getElementsByTagName("label"), (label) => label.htmlFor);
    queueMicrotask(() => (labels = undefined));
  }
  return (id && labels.get(id)) || [];
}
