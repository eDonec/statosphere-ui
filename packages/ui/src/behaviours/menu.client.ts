import { isRtl, reflect, triggersOf } from "./popup";

export interface MenuOptions {
  still?: boolean;
  plain?: boolean;
  escapeAll?: boolean;
  horizontal?: boolean;
}

type Timer = ReturnType<typeof setTimeout> | undefined;
type Point = readonly [number, number];

const inside = ([x, y]: Point, a: Point, b: Point, c: Point): boolean => {
  const side = (p: Point, q: Point): boolean => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]) < 0;
  return side(a, b) === side(b, c) && side(b, c) === side(c, a);
};

const within = (event: MouseEvent, element: Element): boolean => {
  const box = element.getBoundingClientRect();
  return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
};

export default (menu: HTMLElement, { still, plain, escapeAll, horizontal }: MenuOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  let typed = "";
  let forget: Timer;
  let wait: Timer;
  let leave: Timer;
  let pressed = 0;
  let hovered = 0;
  let apex: Point = [0, 0];

  const popupOf = (node: EventTarget | null): HTMLElement => (node as Element).closest<HTMLElement>("[role=menu]")!;
  const itemOf = (node: EventTarget | null): HTMLElement | null => (node as Element).closest<HTMLElement>("[role^=menuitem]");
  const itemsOf = (popup: HTMLElement): HTMLElement[] =>
    [...popup.querySelectorAll<HTMLElement>("[role^=menuitem]")].filter((item) => popupOf(item) === popup && item.checkVisibility());
  const subOf = (item: Element | null): HTMLElement | null => (item?.ariaHasPopup ? document.getElementById(item.getAttribute("aria-controls")!) : null);
  const isOpen = (popup: Element | null): boolean => !!popup?.matches(":popover-open");
  const off = (item: Element): boolean => !!item.closest("[aria-disabled=true]");

  const show = (popup: HTMLElement, at?: number): void => {
    clearTimeout(wait);
    if (!isOpen(popup)) popup.showPopover();
    if (!isOpen(popup)) return;
    reflect(popup, true);
    if (at !== undefined) (itemsOf(popup).at(at) ?? popup).focus();
    else if (popup === menu) popup.focus({ preventScroll: true });
  };
  const close = (popup: HTMLElement): void => {
    popup.hidePopover();
    if (popup !== menu) triggersOf(popup)[0]?.focus();
  };
  const closeSubs = (popup: HTMLElement): void => {
    for (const sub of popup.querySelectorAll<HTMLElement>("[role=menu]:popover-open")) if (popupOf(sub.parentElement) === popup) sub.hidePopover();
  };

  const listen = <Name extends keyof HTMLElementEventMap>(to: EventTarget, name: Name, run: (event: HTMLElementEventMap[Name]) => void, capture = false): void =>
    to.addEventListener(name, run as EventListener, { signal, capture });

  listen(
    menu,
    "toggle",
    (event) => {
      const popup = event.target as HTMLElement;
      const open = (event as ToggleEvent).newState === "open";
      if (popup.role !== "menu") return;
      reflect(popup, open);
      if (!open && popup === menu) delete menu.dataset.hovered;
    },
    true,
  );

  for (const name of ["click", "keydown", "keyup"] as const)
    listen(
      menu,
      name,
      (event) => {
        const item = itemOf(event.target);
        if (!item || !off(item) || ("key" in event && event.key !== "Enter" && (event.key !== " " || typed))) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      true,
    );
  listen(menu, "click", (event) => {
    const item = itemOf(event.target);
    const sub = subOf(item);
    if (sub) show(sub, event.detail ? undefined : 0);
    else if (item && !event.defaultPrevented && !("keepOpen" in item.dataset)) menu.hidePopover();
  });

  listen(menu, "keydown", (event) => {
    const popup = popupOf(event.target);
    const item = itemOf(event.target);
    if (event.target !== popup && !item) return;
    const items = itemsOf(popup);
    const at = item ? items.indexOf(item) : -1;
    const move = (to: number): void => items[still ? Math.max(0, Math.min(to, items.length - 1)) : (to + items.length) % items.length]?.focus();
    const forward = isRtl(popup) ? "ArrowLeft" : "ArrowRight";
    const back = isRtl(popup) ? "ArrowRight" : "ArrowLeft";
    const lying = horizontal && popup === menu;
    const { key } = event;

    if (key === (lying ? forward : "ArrowDown")) move(at + 1);
    else if (key === (lying ? back : "ArrowUp")) move(at < 0 ? items.length - 1 : at - 1);
    else if (key === "Home") items[0]?.focus();
    else if (key === "End") items.at(-1)?.focus();
    else if (key === "Enter" || (key === " " && !typed)) item?.click();
    else if (key === (lying ? "ArrowDown" : forward) && subOf(item) && !off(item!)) show(subOf(item)!, 0);
    else if (key === back && popup !== menu) close(popup);
    else if (key === "Escape") close(escapeAll ? menu : popup);
    else if (key === "Tab") {
      menu.hidePopover();
      if (!event.shiftKey) return;
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      clearTimeout(forget);
      typed += key.toLowerCase();
      forget = setTimeout(() => (typed = ""), 500);
      const same = [...typed].every((letter) => letter === typed[0]);
      const names = items.map((other) => (other.dataset.label ?? other.textContent).trim().toLowerCase());
      const start = Math.max(at, 0) + (typed.length === 1 && at >= 0 ? 1 : 0);
      const seek = (text: string, from: number): HTMLElement | undefined => {
        const turned = [...items.keys()].map((step) => (from + step) % items.length);
        return items[turned.find((index) => names[index]!.startsWith(text)) ?? -1];
      };
      (seek(typed, start) ?? (same ? seek(typed[0]!, at + 1) : undefined))?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  });

  const enter = (item: HTMLElement): void => {
    const popup = popupOf(item);
    const sub = subOf(item);
    item.focus({ preventScroll: true });
    clearTimeout(wait);
    if (sub && isOpen(sub)) return;
    wait = setTimeout(() => {
      closeSubs(popup);
      if (sub && item.dataset.hover !== "false" && !off(item)) show(sub);
    }, Number((sub ? item.dataset.delay : popup.querySelector<HTMLElement>("[aria-expanded=true]")?.dataset.closeDelay) ?? (sub ? 100 : 0)));
  };

  listen(menu, "pointermove", (event) => {
    if (event.pointerType === "touch" || plain) return;
    const item = itemOf(event.target);
    if (!item || item === document.activeElement) {
      apex = [event.clientX, event.clientY];
      return;
    }
    const open = [...popupOf(item).querySelectorAll<HTMLElement>("[role=menu]:popover-open")][0];
    if (open) {
      const box = open.getBoundingClientRect();
      const near = box.left >= apex[0] ? box.left : box.right;
      if (inside([event.clientX, event.clientY], apex, [near, box.top], [near, box.bottom])) {
        clearTimeout(wait);
        wait = setTimeout(() => item.matches(":hover") && enter(item), 100);
        return;
      }
    }
    apex = [event.clientX, event.clientY];
    enter(item);
  });
  listen(menu, "pointerout", (event) => {
    if (event.pointerType === "touch" || plain) return;
    const item = itemOf(event.target);
    const to = event.relatedTarget as Element | null;
    if (!item || item !== document.activeElement || (to && item.contains(to)) || isOpen(subOf(item))) return;
    clearTimeout(wait);
    if (isOpen(popupOf(item))) popupOf(item).focus({ preventScroll: true });
  });

  for (const trigger of triggersOf(menu)) {
    listen(trigger, "keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      show(menu, event.key === "ArrowDown" ? 0 : -1);
    });
    listen(trigger, "pointerdown", (event) => {
      if ("modal" in menu.dataset) menu.dataset.modal = event.pointerType === "touch" ? "touch" : "";
      if (event.pointerType !== "mouse" || event.button || event.ctrlKey || isOpen(menu) || trigger.matches(":disabled")) return;
      pressed = event.timeStamp;
      trigger.focus();
      show(menu);
    });
    listen(trigger, "mousedown", (event) => pressed && event.preventDefault());
    listen(trigger, "click", (event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      if (!isOpen(menu)) show(menu, event.detail ? undefined : 0);
      else if (!pressed && !("hovered" in menu.dataset && event.timeStamp - hovered < 500)) menu.hidePopover();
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
  reflect(menu, isOpen(menu));

  return () => stop.abort();
};
