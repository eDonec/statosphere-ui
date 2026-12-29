export default (_: HTMLElement, { of: id }: { of: string }) => {
  const dialog = document.getElementById(id)!;
  const parts = (): Element[] => [dialog, ...document.querySelectorAll(`[commandfor="${id}"]`)];
  const close = ({ target, relatedTarget }: FocusEvent): void => {
    if (!(relatedTarget instanceof Node) || "placing" in dialog.dataset || !dialog.matches(":popover-open")) return;
    const all = parts();
    if (!all.some((part) => part.contains(target as Node)) || all.some((part) => part.contains(relatedTarget))) return;
    if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.hidePopover();
  };
  document.addEventListener("focusout", close);
  return () => document.removeEventListener("focusout", close);
};
