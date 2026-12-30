import { alone } from "./alone";
import { type MenuOptions, type Timer, startMenu } from "./menu";
import { reflect } from "./popup";
import { whileOpen } from "./while-open";

const holdFor = 500;

export default (menu: HTMLElement, options: MenuOptions) => {
  const spot = document.createElement("span");
  const stop = startMenu(menu, options, (show, isOpen, itemOf, listen, signal) => {
    const trigger = document.getElementById(`${menu.id}-trigger`)!;
    let back: Element | null = null;
    let hold: Timer;
    let start: readonly [number, number] = [0, 0];
    let opened = 0;
    let turning = false;

    const inMenu = (event: Event): boolean => menu.contains(event.target as Node);
    const mine = (event: Event): boolean => !trigger.contains((event.target as Element).closest("[role=menu]"));
    const near = (x: number, y: number, room: number): boolean => Math.abs(x - start[0]) <= room && Math.abs(y - start[1]) <= room;
    const open = (x: number, y: number, size: number): void => {
      start = [x, y];
      if (!isOpen(menu)) back = document.activeElement;
      menu.dataset.modal = size ? "touch" : "";
      spot.style = `position:fixed;left:0;top:0;width:${size}px;height:${size}px;anchor-name:--${menu.id}`;
      menu.closest("body > *")!.before(spot);
      const from = spot.getBoundingClientRect();
      spot.style.left = `${x - from.left}px`;
      spot.style.top = `${y - from.top}px`;
      menu.style.setProperty("--shift-x", x > innerWidth / 2 ? "left" : "right");
      menu.style.setProperty("--shift-y", y > innerHeight / 2 ? "start" : "end");
      show(menu);
      reflect(menu, true, spot);
      if (menu.offsetWidth >= innerWidth - 20) menu.dataset.modal = "";
    };

    listen(trigger, "contextmenu", (event) => {
      if (event.defaultPrevented || !mine(event)) return;
      event.preventDefault();
      event.stopPropagation();
      turning = true;
      opened = event.timeStamp;
      open(event.clientX, event.clientY, 0);
    });
    listen(menu, "contextmenu", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });

    listen(trigger, "touchstart", (event) => {
      const [touch] = event.touches;
      if (event.touches.length > 1 || !mine(event)) return;
      event.stopPropagation();
      turning = false;
      start = [touch!.clientX, touch!.clientY];
      clearTimeout(hold);
      hold = setTimeout(() => open(...start, 10), holdFor);
    });
    listen(trigger, "touchmove", ({ touches: [touch] }) => near(touch!.clientX, touch!.clientY, 10) || clearTimeout(hold));
    for (const name of ["touchend", "touchcancel"] as const) listen(trigger, name, () => clearTimeout(hold));

    const release = (event: MouseEvent): void => {
      if (!turning) return;
      turning = false;
      if (!inMenu(event)) {
        if (event.timeStamp - opened >= holdFor && !near(event.clientX, event.clientY, 1)) menu.hidePopover();
      } else if (event.button === 2 && /mac/i.test(navigator.platform) && !near(event.clientX, event.clientY, 1)) itemOf(event.target)?.click();
    };
    alone(menu, signal, () => menu.hidePopover());
    whileOpen(menu, signal, (signal) => {
      document.addEventListener("mouseup", release, { signal });
      document.addEventListener("pointerdown", (event) => inMenu(event) || menu.hidePopover(), { signal, capture: true });
    });

    listen(menu, "beforetoggle", (event) => {
      if (event.target !== menu || event.newState === "open") return;
      menu.querySelector<HTMLElement>("[role=menu]:popover-open")?.hidePopover();
      if (menu.contains(document.activeElement)) (back as HTMLElement | null)?.focus({ preventScroll: true });
    });
    listen(menu, "toggle", (event) => {
      if (event.target !== menu) return;
      trigger.toggleAttribute("data-popup-open", isOpen(menu));
      reflect(menu, isOpen(menu), spot);
    });
  });
  return () => {
    stop();
    spot.remove();
  };
};
