import { command } from "./command";
import refusePress from "./refuse-press.client";

export default (element: HTMLElement) => {
  if (element.localName === "button") return;
  const stop = new AbortController();
  const on = <Name extends "click" | "keydown" | "keyup" | "pointerdown">(type: Name, run: (event: HTMLElementEventMap[Name]) => void): void =>
    element.addEventListener(type, run, { signal: stop.signal });
  const free = refusePress(element);
  const popup = (): HTMLElement | null => document.getElementById(element.getAttribute("popovertarget") ?? "");
  const isLink = (): boolean => element.matches("a[href]");
  let shown: boolean | undefined;

  on("pointerdown", () => {
    shown = popup()?.matches(":popover-open") && element.ariaExpanded === "true";
  });
  const act = (event: MouseEvent): void => {
    const open = shown;
    shown = undefined;
    if (event.defaultPrevented) return;
    if (element.hasAttribute("commandfor")) return command(element);
    const target = popup();
    if (open ?? target?.matches(":popover-open")) target!.hidePopover();
    else target?.showPopover();
  };
  element.addEventListener("click", () => element.addEventListener("click", act, { once: true }), { capture: true, signal: stop.signal });
  on("keydown", (event) => {
    if (event.target !== element || event.defaultPrevented || (event.key !== " " && (event.key !== "Enter" || isLink()))) return;
    event.preventDefault();
    if (event.key === "Enter") element.click();
  });
  on("keyup", (event) => {
    if (event.target !== element || event.key !== " ") return;
    const stay = (click: Event): void => click.preventDefault();
    if (isLink()) addEventListener("click", stay);
    element.click();
    removeEventListener("click", stay);
  });
  return () => {
    stop.abort();
    free();
  };
};
