import { type MenuOptions, type Timer, startMenu } from "./menu";
import { follow } from "./follow";
import { meet } from "./meet";
import { triggersOf } from "./popup";

export type { MenuOptions };

const within = (event: MouseEvent, element: Element): boolean => {
  const { clientX: x, clientY: y } = event;
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return element.contains(event.target as Node) || (x >= left && x <= right && y >= top && y <= bottom);
};

export default (menu: HTMLElement, options: MenuOptions) =>
  startMenu(menu, options, (show, isOpen, itemOf, listen, signal) => {
    let wait: Timer;
    let leave: Timer;
    let pressed = 0;
    let refused = false;
    let hovered = 0;
    const from = (trigger: HTMLElement, at?: number): void => {
      follow(menu, trigger);
      show(menu, at);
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
        clearTimeout(wait);
        pressed = event.timeStamp;
        trigger.focus();
        from(trigger);
      });
      listen(trigger, "mousedown", (event) => pressed && event.preventDefault());
      listen(trigger, "click", (event) => {
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (refused && event.detail) return;
        if (!isOpen(menu)) pressed || from(trigger, event.detail ? undefined : 0);
        else if (!pressed && !("hovered" in menu.dataset && performance.now() - hovered < 500)) menu.hidePopover();
        if (menu.dataset.modal && menu.offsetWidth >= innerWidth - 20) menu.dataset.modal = "";
        delete menu.dataset.hovered;
        pressed = 0;
      });
      const { hover, delay = 100, closeDelay = 0 } = trigger.dataset;
      if (hover === undefined) return;
      listen(trigger, "pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(leave);
        wait = setTimeout(() => {
          if (isOpen(menu)) return;
          hovered = performance.now();
          menu.dataset.hovered = "";
          from(trigger);
        }, +delay);
      });
      for (const area of [trigger, menu]) {
        listen(area, "pointerleave", () => {
          clearTimeout(wait);
          clearTimeout(leave);
          leave = setTimeout(() => "hovered" in menu.dataset && menu.hidePopover(), Math.max(+closeDelay, 50));
        });
        listen(area, "pointerenter", () => clearTimeout(leave));
      }
    });
    listen(document, "pointerup", (event) => {
      if (!pressed) return;
      const long = event.timeStamp - pressed > 200;
      const item = menu.contains(event.target as Node) ? itemOf(event.target) : null;
      if (long && item) item.click();
      else if (long && ![menu, ...triggersOf(menu)].some((area) => within(event, area))) menu.hidePopover();
      const ended = pressed;
      setTimeout(() => pressed === ended && (pressed = 0));
    });
  });
