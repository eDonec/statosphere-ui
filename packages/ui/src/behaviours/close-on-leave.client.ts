import { whileOpen } from "./while-open";

export default (_: HTMLElement, { of: id }: { of: string }) => {
  const dialog = document.getElementById(id)!;
  const parts = (): Element[] => [dialog, ...document.querySelectorAll(`[commandfor="${id}"]`)];
  const close = ({ target, relatedTarget }: FocusEvent): void => {
    if (!(relatedTarget instanceof Node) || "placing" in dialog.dataset) return;
    const all = parts();
    if (!all.some((part) => part.contains(target as Node)) || all.some((part) => part.contains(relatedTarget))) return;
    if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.hidePopover();
  };
  const stop = new AbortController();
  whileOpen(dialog, stop.signal, (signal) => document.addEventListener("focusout", close, { signal }));
  return () => stop.abort();
};
