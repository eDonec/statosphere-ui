const reached = "a[href],button,input,select,textarea,summary,iframe,[contenteditable],[tabindex]";
const skipped = ":disabled,summary:not(details>summary:first-of-type)";

const inert = (element: Element | null): boolean => !!element && ((element as HTMLElement).inert || inert(element.assignedSlot ?? element.parentElement ?? ((element.getRootNode() as ShadowRoot).host || null)));

export const tabbables = (popup: HTMLElement): HTMLElement[] => {
  const radio = (element: Element): element is HTMLInputElement => element instanceof HTMLInputElement && element.type === "radio" && !!element.name;
  const all = [...popup.querySelectorAll<HTMLElement>(reached)].filter((element) => element.tabIndex >= 0 && !element.matches(skipped) && element.checkVisibility({ visibilityProperty: true }) && !inert(element));
  return all.filter((element) => {
    if (!radio(element) || element.checked) return true;
    const group = all.filter((other) => radio(other) && other.name === element.name && other.form === element.form) as HTMLInputElement[];
    return group[0] === element && !group.some((other) => other.checked);
  });
};
