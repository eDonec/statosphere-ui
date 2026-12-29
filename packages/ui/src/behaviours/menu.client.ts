import { type MenuOptions, type Timer, startMenu } from "./menu";
import { triggersOf } from "./popup";

export type { MenuOptions };

const within = ({ clientX: x, clientY: y }: MouseEvent, element: Element): boolean => {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return x >= left && x <= right && y >= top && y <= bottom;
};

export default (menu: HTMLElement, options: MenuOptions) =>
  startMenu(menu, options, (show, isOpen, itemOf, listen) => {
    let wait: Timer;
    let leave: Timer;
    let pressed = 0;
    let hovered = 0;

    for (const trigger of triggersOf(menu)) {
      listen(trigger, "keydown", (event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        show(menu, event.key === "ArrowDown" ? 0 : -1);
      });
      listen(trigger, "pointerdown", (event) => {
        if ("modal" in menu.dataset) menu.dataset.modal = event.pointerType === "touch" ? "touch" : "";
        if (event.pointerType !== "mouse" || event.button || event.ctrlKey || isOpen(menu) || trigger.matches(":disabled")) return;
        clearTimeout(wait);
        pressed = event.timeStamp;
        trigger.focus();
        show(menu);
      });
      listen(trigger, "mousedown", (event) => pressed && event.preventDefault());
      listen(trigger, "click", (event) => {
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (!isOpen(menu)) show(menu, event.detail ? undefined : 0);
        else if (!pressed && !("hovered" in menu.dataset && performance.now() - hovered < 500)) menu.hidePopover();
        if (menu.dataset.modal && menu.offsetWidth >= innerWidth - 20) menu.dataset.modal = "";
        delete menu.dataset.hovered;
        pressed = 0;
      });
      const { hover, delay = 100, closeDelay = 0 } = trigger.dataset;
      if (hover === undefined) continue;
      listen(trigger, "pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(leave);
        wait = setTimeout(() => {
          if (isOpen(menu)) return;
          hovered = performance.now();
          menu.dataset.hovered = "";
          show(menu);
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
    }
    listen(document, "pointerup", (event) => {
      if (!pressed) return;
      const long = event.timeStamp - pressed > 200;
      const item = menu.contains(event.target as Node) ? itemOf(event.target) : null;
      if (long && item) item.click();
      else if (long && ![menu, ...triggersOf(menu)].some((area) => within(event, area))) menu.hidePopover();
      setTimeout(() => (pressed = 0));
    });
  });
