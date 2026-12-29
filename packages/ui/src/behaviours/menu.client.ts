import { follow } from "./follow";
import { meet } from "./meet";
import { type MenuOptions, startMenu } from "./menu";
import { triggersOf } from "./while-open";

export type { MenuOptions };

const within = (event: MouseEvent, element: Element): boolean => {
  const { clientX: x, clientY: y } = event;
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return element.contains(event.target as Node) || (x >= left && x <= right && y >= top && y <= bottom);
};

export default (menu: HTMLElement, options: MenuOptions) =>
  startMenu(menu, options, (show, isOpen, itemOf, listen, signal) => {
    let pressed = 0;
    let refused = false;
    const from = (trigger: HTMLElement, at?: number): void => {
      if (trigger.ariaDisabled === "true") return;
      follow(menu, trigger);
      show(menu, at);
    };

    const release = (event: PointerEvent): void => {
      if (!pressed) return;
      const long = event.timeStamp - pressed > 200;
      const item = menu.contains(event.target as Node) ? itemOf(event.target) : null;
      if (long && item) item.click();
      else if (long && ![menu, ...triggersOf(menu)].some((area) => within(event, area))) menu.hidePopover();
      const ended = pressed;
      setTimeout(() => pressed === ended && (pressed = 0));
    };

    meet(menu, signal, (trigger) => {
      listen(trigger, "keydown", (event) => {
        const presses = trigger.localName !== "button" && (event.key === "Enter" || event.key === " ");
        if (event.key !== "Enter" && trigger.closest("[role=menubar][aria-orientation=vertical]")) return;
        if (event.defaultPrevented || (!presses && event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
        event.preventDefault();
        from(trigger, event.key === "ArrowUp" ? -1 : 0);
      });
      listen(trigger, "pointerdown", (event) => {
        if ("modal" in menu.dataset) menu.dataset.modal = event.pointerType === "touch" ? "touch" : "";
        refused = event.defaultPrevented;
        if (event.pointerType !== "mouse" || trigger.localName !== "button" || event.button || event.ctrlKey || refused || isOpen(menu) || trigger.matches(":disabled")) return;
        pressed = event.timeStamp;
        document.addEventListener("pointerup", release, { signal, once: true });
        trigger.focus();
        from(trigger);
      });
      listen(trigger, "mousedown", (event) => pressed && event.preventDefault());
      listen(trigger, "click", (event) => {
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (refused && event.detail) return;
        if (!isOpen(menu)) pressed || from(trigger, event.detail ? undefined : 0);
        else if (!pressed && !("hovered" in menu.dataset && event.timeStamp - Number(menu.dataset.hovered) < 500)) menu.hidePopover();
        if (menu.dataset.modal && menu.offsetWidth >= innerWidth - 20) menu.dataset.modal = "";
        delete menu.dataset.hovered;
        pressed = 0;
      });
      listen(trigger, "show" as "toggle", () => from(trigger));
    });
  });
