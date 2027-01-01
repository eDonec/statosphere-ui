import { meet } from "./meet";
import { partsOf } from "./parts";
import { flip, inside, isRtl, type Point, resized } from "./place";
import { composing, seen, whileOpen } from "./while-open";

export interface HoverOptions {
  for?: string;
  group?: string;
  timeout?: number;
  still?: boolean;
}

interface Group {
  until: number;
  close?: (() => void) | undefined;
}

const groups = new Map<string, Group>();
const layers = "[data-popup]:not([data-off]),[popover]";

export const startHover = (element: HTMLElement, { for: id, group: name, timeout = 400, still }: HoverOptions, card?: (popup: HTMLElement, trigger: HTMLElement, at: Point | undefined) => void) => {
  const stop = new AbortController();
  const { signal } = stop;
  const popup = id ? document.getElementById(id)! : element;
  const selector = `[data-popup="${popup.id}"]`;
  const triggers = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(selector)];
  const group = name ? (groups.get(name) ?? { until: 0 }) : undefined;
  if (name) groups.set(name, group!);
  let source: HTMLElement | undefined = partsOf("data-popup", popup.id)[0];
  let wait: ReturnType<typeof setTimeout> | undefined;
  let leaving: ReturnType<typeof setTimeout> | undefined;
  let focused = false;
  let blocked = false;
  let fading = false;
  let hovered = 0;
  let apex: Point = [0, 0];

  const off = (trigger: HTMLElement): boolean => trigger.dataset.off !== undefined || popup.dataset.off !== undefined;
  const isOpen = (): boolean => popup.matches(":popover-open");
  const on = <Name extends keyof HTMLElementEventMap>(to: EventTarget, type: Name, run: (event: HTMLElementEventMap[Name]) => void, capture = false): void =>
    to.addEventListener(type, run as EventListener, { signal, capture });
  const layer = (event: Event): Element | null => (event.target as Element).closest?.(layers) ?? null;

  const follow = ({ clientX, clientY }: PointerEvent): void => {
    const { track } = popup.dataset;
    if (!track || !source) return;
    const box = source.getBoundingClientRect();
    const [x, y] = [clientX - box.left - box.width / 2, clientY - box.top - box.height / 2];
    popup.style.translate = `${track === "y" ? 0 : x}px ${track === "x" ? 0 : y}px`;
  };

  const hide = (): void => {
    clearTimeout(wait);
    clearTimeout(leaving);
    wait = leaving = undefined;
    if (isOpen() && popup.dispatchEvent(new Event("cancel", { cancelable: true }))) popup.hidePopover();
  };
  const named = (): HTMLElement | undefined => triggers().find((trigger) => trigger.id && trigger.id === popup.dataset.trigger);
  const attach = (trigger: HTMLElement, at?: Point): void => {
    const all = triggers();
    if (id) popup.dispatchEvent(new CustomEvent("move", { detail: trigger }));
    else if (all.length > 1) for (const other of all) other.style.setProperty("--a-over", other === trigger ? `--${popup.id},` : "");
    if (source !== trigger) source?.removeAttribute("data-popup-open");
    source = trigger;
    trigger.toggleAttribute("data-popup-open", true);
    place(trigger, at);
  };
  const place = (trigger: HTMLElement, at?: Point): void => {
    popup.style.translate = "";
    flip(popup, true, trigger);
    card?.(popup, trigger, at);
    const arrow = popup.querySelector<HTMLElement>("[data-slot=tooltip-arrow]");
    if (!arrow) return;
    arrow.dataset.side = popup.dataset.side;
    const box = trigger.getBoundingClientRect();
    popup.style.setProperty("--arrow-x", `${box.left + box.width / 2 - popup.offsetLeft}px`);
  };
  const show = (trigger: HTMLElement, at?: Point): void => {
    clearTimeout(wait);
    wait = undefined;
    if (!trigger.isConnected || off(trigger) || (isOpen() && source === trigger)) return;
    popup.toggleAttribute("data-instant", warm());
    if (group?.close !== hide) group?.close?.();
    if (group) group.close = hide;
    source?.removeAttribute("data-popup-open");
    source = trigger;
    fading = false;
    if (!isOpen()) popup.showPopover();
    if (isOpen()) return attach(trigger, at);
    if (group?.close === hide) group.close = undefined;
    hovered = 0;
    delete popup.dataset.hovered;
  };
  const warm = (): boolean => !!group && (!!group.close || performance.now() < group.until);

  const gone = new MutationObserver(() => {
    if (!source || (source.isConnected && (id || !off(source)))) return;
    if (!source.isConnected) source = undefined;
    hovered = 0;
    hide();
  });
  signal.addEventListener("abort", () => gone.disconnect());

  on(popup, "toggle", (event) => {
    if (event.target !== popup) return;
    gone.disconnect();
    if (isOpen()) {
      gone.observe(document.body, { childList: true, subtree: true, attributeFilter: ["data-off"] });
      if (!id && source && source.dataset.popupOpen === undefined) attach(named() ?? source);
      return;
    }
    focused = false;
    hovered = 0;
    flip(popup, false, source);
    source?.removeAttribute("data-popup-open");
  });
  popup.addEventListener(
    "follow",
    (event) => {
      event.preventDefault();
      const trigger = named()!;
      if (trigger !== source) attach(trigger);
    },
    { signal },
  );
  on(popup, "beforetoggle", (event) => {
    if (event.target !== popup || (event as ToggleEvent).newState === "open" || group?.close !== hide) return;
    group.close = undefined;
    group.until = performance.now() + timeout;
  });

  const enter = (trigger: HTMLElement, event?: PointerEvent): void => {
    clearTimeout(leaving);
    leaving = undefined;
    if (blocked || wait || (isOpen() && source === trigger)) return;
    const delay = isOpen() || warm() || (fading && seen(popup)) ? 0 : Number(trigger.dataset.delay);
    const run = (): void => {
      if (!isOpen()) hovered = performance.now();
      if (id && hovered) popup.dataset.hovered = "";
      show(trigger, event && [event.clientX, event.clientY]);
      if (event) follow(event);
    };
    if (delay) wait = setTimeout(run, delay);
    else run();
  };
  const leave = (soon = 0): void => {
    if (!isOpen() || focused || !hovered || leaving) return;
    const delay = Math.max(soon, Number(source!.dataset.closeDelay));
    const fade = (): void => {
      hide();
      fading = !isOpen();
    };
    if (delay) leaving = setTimeout(fade, delay);
    else fade();
  };

  const travel = (event: PointerEvent): void => {
    if (!hovered || event.pointerType === "touch") return;
    const at: Point = [event.clientX, event.clientY];
    const over = popup.contains(event.target as Node);
    if ((over && !still) || layer(event) === source) {
      clearTimeout(leaving);
      leaving = undefined;
      apex = at;
      if (!over) follow(event);
      return;
    }
    const { offsetLeft: left, offsetTop: top } = popup;
    const [right, bottom] = [left + popup.offsetWidth, top + popup.offsetHeight];
    const across = apex[1] <= top || apex[1] >= bottom;
    const y = apex[1] <= top ? top : bottom;
    const x = apex[0] <= left ? left : right;
    const toward = !still && !source!.contains(event.target as Node) && inside(at, apex, across ? [left, y] : [x, top], across ? [right, y] : [x, bottom]);
    if (toward) {
      clearTimeout(leaving);
      leaving = undefined;
    }
    leave(toward ? 40 : 0);
  };

  const blur = (event: FocusEvent): void => {
    if (focused && ![popup, ...triggers().filter(({ dataset }) => dataset.off === undefined)].some((area) => area.contains(event.relatedTarget as Node | null))) hide();
  };
  const bind = (trigger: HTMLElement): void => {
    on(trigger, "pointerover", (event) => {
      if (event.pointerType === "touch") return;
      if (layer(event) === trigger) return enter(trigger, event);
      clearTimeout(wait);
      wait = undefined;
    });
    on(trigger, "pointermove", (event) => {
      if (!wait || event.pointerType === "touch" || layer(event) !== trigger || Math.abs(event.movementX) + Math.abs(event.movementY) < 2) return;
      clearTimeout(wait);
      wait = undefined;
      enter(trigger, event);
    });
    on(trigger, "pointerleave", () => {
      clearTimeout(wait);
      wait = undefined;
      blocked = false;
    });
    if (id) {
      on(trigger, "click", (event) => {
        clearTimeout(wait);
        wait = undefined;
        if (!isOpen() || !hovered) return;
        const stays = event.timeStamp - hovered < 500;
        if (stays) event.preventDefault();
        hovered = 0;
        delete popup.dataset.hovered;
        if (stays) popup.dispatchEvent(new Event("stay"));
        trigger.toggleAttribute("data-pressed", isOpen());
      });
      return;
    }
    on(trigger, "pointerdown", (event) => isOpen() || press(event));
    if (!card && trigger.dataset.keep === undefined) on(trigger, "click", () => hide());
    on(trigger, "focusin", (event) => {
      if (blocked || layer(event) !== trigger || !(event.target as Element).matches(":focus-visible")) return;
      show(trigger);
      focused = isOpen();
    });
    on(trigger, "focusout", blur);
  };
  const escape = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || composing(event)) return;
    event.preventDefault();
    event.stopPropagation();
    blocked = !!source?.matches(":hover");
    hide();
  };
  const press = (event: PointerEvent): void => {
    const target = event.target as Element;
    const trigger = target.closest<HTMLElement>(selector);
    if (popup.contains(target) || (trigger && (card || trigger.dataset.keep !== undefined))) return;
    blocked = !!trigger;
    hide();
  };
  const met = meet(popup, signal, bind, ["data-popup"]);
  const under = partsOf("data-popup", popup.id).find((trigger) => trigger.matches(":hover") && !trigger.querySelector(`:is(${layers}):hover`));
  if (under && matchMedia("(hover:hover)").matches) {
    met(under);
    enter(under);
    const first = wait;
    const moved = (event: PointerEvent): void => {
      const next = layer(event);
      if (next === under || !first || wait !== first) return;
      clearTimeout(wait);
      wait = undefined;
      if (next?.matches(selector)) enter(next as HTMLElement, event);
    };
    document.addEventListener("pointermove", moved, { signal, capture: true, once: true });
  }
  whileOpen(popup, signal, (signal) => {
    document.addEventListener("pointermove", travel, { signal });
    document.documentElement.addEventListener("pointerleave", () => leave(), { signal });
    if (id) return;
    document.addEventListener("keydown", escape, { signal, capture: true });
    document.addEventListener("pointerdown", press, { signal });
  });
  if (id) return () => stop.abort();
  on(popup, "focusout", blur);

  if ("begin" in popup.dataset && source) {
    show(source);
    resized(popup, () => source && isOpen() && !hovered && place(source), signal);
  }

  return () => {
    stop.abort();
    hide();
  };
};
