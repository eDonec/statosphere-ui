const actions: Record<string, (target: HTMLElement) => void> = {
  "show-modal": (target) => (target as HTMLDialogElement).open || (target as HTMLDialogElement).showModal(),
  close: (target) => (target as HTMLDialogElement).close(),
  "toggle-popover": (target) => target.togglePopover(),
  "show-popover": (target) => target.matches(":popover-open") || target.showPopover(),
  "hide-popover": (target) => target.hidePopover(),
};

export function command(source: HTMLElement): void {
  const target = document.getElementById(source.getAttribute("commandfor")!);
  const name = source.getAttribute("command")!;
  if (target?.dispatchEvent(Object.assign(new Event("command", { cancelable: true }), { source, command: name }))) actions[name]?.(target);
}
