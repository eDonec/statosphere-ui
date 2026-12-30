import { whileOpen } from "./while-open";

export function alone(popup: HTMLElement, signal: AbortSignal, close: () => void, input?: HTMLElement): void {
  const begin = (signal: AbortSignal): void => {
    const exit = (): HTMLElement => {
      const button = document.createElement("span");
      button.role = "button";
      button.ariaLabel = "Dismiss";
      button.style.cssText = "position:fixed;inset:0 auto auto 0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
      button.addEventListener("click", close);
      return button;
    };
    const exits = [exit()];
    popup.after(exits[0]!);
    if (input) input.before((exits[1] = exit()));
    const shown = new Set<Element>([popup, ...(input ? [input] : []), ...exits, ...document.querySelectorAll("[aria-live]:not([popover]:not(:popover-open) *)")]);
    const around = new Set<Element>();
    for (const element of shown) for (let at = element.parentElement; at && !around.has(at); at = at.parentElement) around.add(at);
    const others: Element[] = [];
    const hide = (parent: Element): void => {
      for (const child of parent.children) {
        if (shown.has(child)) continue;
        if (around.has(child)) hide(child);
        else if (child.ariaHidden !== "true") others.push(child);
      }
    };
    hide(document.body);
    for (const other of others) other.ariaHidden = "true";
    signal.addEventListener("abort", () => {
      for (const other of others) other.ariaHidden = null;
      for (const button of exits) button.remove();
    });
  };
  whileOpen(popup, signal, (signal) => requestAnimationFrame(() => setTimeout(() => signal.aborted || begin(signal))));
}
