import { clickedOutside, follow, inside, isRtl, leave, opener, type Point, reflect, resized, seen, shield, triggersOf } from "./popup";

export interface MenuOptions {
  open?: boolean;
  last?: string | false;
}

export type Listen = <Name extends keyof HTMLElementEventMap>(to: EventTarget, name: Name, run: (event: HTMLElementEventMap[Name]) => void, capture?: boolean) => void;

export type Openers = (
  show: (popup: HTMLElement, at?: number) => void,
  isOpen: (popup: Element | null) => boolean,
  itemOf: (node: EventTarget | null) => HTMLElement | null,
  listen: Listen,
  signal: AbortSignal,
) => void;

export type Timer = ReturnType<typeof setTimeout> | undefined;

export function startMenu(menu: HTMLElement, { open, last }: MenuOptions, openers: Openers): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  let typed = "";
  let forget: Timer;
  let wait: Timer;
  let apex: Point = [0, 0];
  let own = false;
  let over: HTMLElement | null = null;
  let kind = "";
  let before: Element | null = null;

  const popupOf = (node: EventTarget | null): HTMLElement => (node as Element).closest<HTMLElement>("[role=menu]")!;
  const itemOf = (node: EventTarget | null): HTMLElement | null => (node as Element).closest<HTMLElement>("[role^=menuitem]");
  const itemsOf = (popup: HTMLElement): HTMLElement[] =>
    [...popup.querySelectorAll<HTMLElement>("[role^=menuitem]")].filter((item) => popupOf(item) === popup && seen(item));
  const subOf = (item: Element | null): HTMLElement | null => (item?.ariaHasPopup === "menu" ? document.getElementById(item.getAttribute("aria-controls")!) : null);
  const isOpen = (popup: Element | null): boolean => !!popup?.matches(":popover-open");
  const off = (item: Element): boolean => !!item.closest("[aria-disabled=true]");

  const show = (popup: HTMLElement, at?: number): void => {
    clearTimeout(wait);
    own = true;
    if (!isOpen(popup)) popup.showPopover();
    own = false;
    if (!isOpen(popup)) return;
    reflect(popup, true);
    if (at !== undefined) (itemsOf(popup).at(at) ?? popup).focus();
    else if (popup === menu) popup.focus({ preventScroll: true });
  };
  const close = (popup: HTMLElement): void => {
    popup.hidePopover();
    if (popup !== menu) opener(popup)?.focus();
  };
  const openSub = (popup: HTMLElement): HTMLElement | null => popup.querySelector<HTMLElement>("[role=menu]:popover-open");

  const listen: Listen = (to, name, run, capture = false) => to.addEventListener(name, run as EventListener, { signal, capture });

  listen(
    menu,
    "toggle",
    (event) => {
      const popup = event.target as HTMLElement;
      const open = (event as ToggleEvent).newState === "open";
      if (popup.role !== "menu") return;
      reflect(popup, open);
      if (open) {
        if (popup === menu && !("hovered" in menu.dataset) && !menu.contains(document.activeElement)) menu.focus({ preventScroll: true });
        return;
      }
      delete popup.dataset.hovered;
      if (popup === menu && last !== undefined) leave(last, [...triggersOf(menu)].find((trigger) => trigger === document.activeElement));
    },
    true,
  );

  listen(
    menu,
    "beforetoggle",
    (event) => {
      if (event.target !== menu) return;
      if ((event as ToggleEvent).newState === "closed") {
        if (menu.contains(document.activeElement) || (document.activeElement === document.body && !("hovered" in menu.dataset))) ((before as HTMLElement | null) ?? opener(menu))?.focus({ preventScroll: true });
        return;
      }
      const named = document.getElementById(menu.dataset.trigger ?? "");
      before = own || document.activeElement === document.body ? null : document.activeElement;
      if (!own && named) follow(menu, named);
    },
    true,
  );

  clickedOutside(menu, () => triggersOf(menu), signal, () => menu.hidePopover());

  menu.addEventListener(
    "follow",
    () => {
      const named = document.getElementById(menu.dataset.trigger ?? "");
      if (!named) return;
      follow(menu, named);
      reflect(menu, true);
    },
    { signal },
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
  listen(menu, "pointerdown", ({ pointerType }) => (kind = pointerType));
  listen(menu, "click", (event) => {
    const item = itemOf(event.target);
    const sub = subOf(item);
    if (sub) {
      const hovers = item!.dataset.hover !== "false";
      if (event.defaultPrevented || (hovers && event.detail && kind === "mouse")) return;
      if (!hovers && isOpen(sub)) close(sub);
      else show(sub, event.detail ? undefined : 0);
    }
    else if (item && !event.defaultPrevented && !("keepOpen" in item.dataset)) menu.hidePopover();
  });

  listen(menu, "keydown", (event) => {
    const popup = popupOf(event.target);
    const item = itemOf(event.target);
    if (event.defaultPrevented || (event.target !== popup && !item)) return;
    if (off(menu) && event.key !== "Escape" && event.key !== "Tab") return;
    const items = itemsOf(popup);
    const at = item ? items.indexOf(item) : -1;
    const move = (to: number): void => items["still" in popup.dataset ? Math.max(0, Math.min(to, items.length - 1)) : (to + items.length) % items.length]?.focus();
    const rtl = isRtl(popup);
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const lying = "lying" in popup.dataset;
    const { key } = event;

    if (key === (lying ? forward : "ArrowDown")) move(at + 1);
    else if (key === (lying ? back : "ArrowUp")) move(at < 0 ? items.length - 1 : at - 1);
    else if (key === "Home") items[0]?.focus();
    else if (key === "End") items.at(-1)?.focus();
    else if (key === "Enter" || (key === " " && !typed)) item?.click();
    else if (key === (lying ? "ArrowDown" : forward) && subOf(item) && !off(item!)) show(subOf(item)!, 0);
    else if (key === (lying ? "ArrowUp" : back) && popup !== menu) {
      close(popup);
      const outer = popupOf(popup.parentElement);
      const others = itemsOf(outer);
      if (!lying && "lying" in outer.dataset) others.at(others.indexOf(document.activeElement as HTMLElement) - 1)?.focus();
    }
    else if (key === "Escape") {
      let outermost = popup;
      while (outermost !== menu && "escapeAll" in outermost.dataset) outermost = popupOf(outermost.parentElement);
      close(outermost);
    }
    else if (key === "Tab" && event.shiftKey && popup !== menu) close(popup);
    else if (key === "Tab") {
      menu.hidePopover();
      if (!event.shiftKey) return;
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      clearTimeout(forget);
      typed += key.toLowerCase();
      forget = setTimeout(() => (typed = ""), 500);
      const same = [...typed].every((letter) => letter === typed[0]);
      const seek = (text: string, from: number): HTMLElement | undefined =>
        [...items.slice(from), ...items.slice(0, from)].find((other) => (other.dataset.label ?? other.textContent).trim().toLowerCase().startsWith(text));
      const start = Math.max(at, 0) + (typed.length === 1 && at >= 0 ? 1 : 0);
      (seek(typed, start) ?? (same ? seek(typed[0]!, at + 1) : undefined))?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  });

  const enter = (item: HTMLElement): void => {
    const popup = popupOf(item);
    const sub = subOf(item);
    over = item;
    if (!("plain" in popup.dataset)) item.focus({ preventScroll: true });
    clearTimeout(wait);
    if (sub && isOpen(sub)) return;
    wait = setTimeout(() => {
      openSub(popup)?.hidePopover();
      if (sub && item.dataset.hover !== "false" && !off(item)) show(sub);
    }, Number((sub ? item.dataset.delay : popup.querySelector<HTMLElement>("[aria-expanded=true]")?.dataset.closeDelay) ?? (sub ? 100 : 0)));
  };

  listen(menu, "pointermove", (event) => {
    if (event.pointerType === "touch" || off(menu)) return;
    const item = itemOf(event.target);
    const from = apex;
    apex = [event.clientX, event.clientY];
    if (!item || (item === over && ("plain" in popupOf(item).dataset || item === document.activeElement))) return;
    const open = openSub(popupOf(item));
    if (open) {
      const box = open.getBoundingClientRect();
      const near = box.left >= from[0] ? box.left : box.right;
      if (inside(apex, from, [near, box.top], [near, box.bottom])) {
        apex = from;
        clearTimeout(wait);
        wait = setTimeout(() => item.matches(":hover") && enter(item), 100);
        return;
      }
    }
    enter(item);
  });
  listen(menu, "pointerout", (event) => {
    if (event.pointerType === "touch") return;
    const item = itemOf(event.target);
    const to = event.relatedTarget as Element | null;
    if (!item || (to && item.contains(to)) || isOpen(subOf(item))) return;
    if (item === over) {
      over = null;
      clearTimeout(wait);
    }
    if (item !== document.activeElement || "plain" in popupOf(item).dataset) return;
    if (isOpen(popupOf(item))) popupOf(item).focus({ preventScroll: true });
  });

  shield(menu, signal);
  openers(show, isOpen, itemOf, listen, signal);
  const settle = (): void => reflect(menu, isOpen(menu));
  if (open) {
    show(menu);
    resized(menu, settle, signal);
  }
  settle();

  return () => stop.abort();
}
