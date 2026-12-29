const locking = new Set<HTMLElement>();

export function lock(popup: HTMLElement, on: boolean): void {
  locking[on ? "add" : "delete"](popup);
  const { documentElement: root } = document;
  if (locking.size) root.dataset.locked ??= innerWidth > root.clientWidth ? "gutter" : "";
  else delete root.dataset.locked;
}
