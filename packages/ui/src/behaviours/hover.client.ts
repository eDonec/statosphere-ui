import { flip, inside, isRtl, meet, type Point, resized } from "./popup";

export interface HoverOptions {
  for?: string;
  card?: boolean;
  group?: string;
  timeout?: number;
  still?: boolean;
  track?: "x" | "y" | "both";
  open?: boolean;
}

interface Group {
  until: number;
  close?: (() => void) | undefined;
}

const groups = new Map<string, Group>();
const shift = (from: number, to: number, start: number, end: number, at: number): number => (from - start) * (1 - at) + (to - end) * at;

function reachLine(popup: HTMLElement, trigger: HTMLElement, at: Point | undefined): void {
  const lines = [...trigger.getClientRects()];
  const { side = "", align = "" } = popup.dataset;
  const before = ["top", "left"].includes(side);
  const box = trigger.getBoundingClientRect();
  const along = { start: 0, end: 1 }[align] ?? 0.5;
  const rtl = isRtl(popup);
  const down = side === "top" || side === "bottom";
  const west = side === "left" || side === (rtl ? "inline-end" : "inline-start");
  const outermost = lines.filter((line) => (west ? line.left === box.left : line.right === box.right));
  const line =
    lines.find(({ left, right, top, bottom }) => at && at[0] > left - 2 && at[0] < right + 2 && at[1] > top - 2 && at[1] < bottom + 2) ??
    (at && lines.length === 2 && lines[0]!.left > lines[1]!.right
      ? box
      : down || !outermost[0]
        ? lines.at(before ? 0 : -1)!
        : { left: box.left, right: box.right, top: outermost[0].top, bottom: outermost.at(-1)!.bottom });
  const x = down ? (rtl ? 1 - along : along) : west ? 0 : 1;
  const y = down ? (before ? 0 : 1) : along;
  popup.style.translate = lines[1] ? `${shift(line.left, line.right, box.left, box.right, x)}px ${shift(line.top, line.bottom, box.top, box.bottom, y)}px` : "";
}

const layers = "[data-popup]:not([data-off]),[popover]";

export default (element: HTMLElement, { for: id, card, group: name, timeout = 400, still, track, open }: HoverOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  const popup = id ? document.getElementById(id)! : element;
  const selector = `[data-popup="${popup.id}"]`;
  const triggers = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(selector)];
  const group = name ? (groups.get(name) ?? { until: 0 }) : undefined;
  if (name) groups.set(name, group!);
  let source: HTMLElement | undefined = triggers()[0];
  let wait: ReturnType<typeof setTimeout> | undefined;
  let leaving: ReturnType<typeof setTimeout> | undefined;
  let focused = false;
  let blocked = false;
  let hovered = 0;
  let apex: Point = [0, 0];

  const isOpen = (): boolean => popup.matches(":popover-open");
  const on = <Name extends keyof HTMLElementEventMap>(to: EventTarget, type: Name, run: (event: HTMLElementEventMap[Name]) => void, capture = false): void =>
    to.addEventListener(type, run as EventListener, { signal, capture });
  const layer = (event: Event): Element | null => (event.target as Element).closest?.(layers) ?? null;

  const follow = ({ clientX, clientY }: PointerEvent): void => {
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
    if (all.length > 1) for (const other of all) other.style.setProperty("anchor-name", other === trigger ? `--${popup.id}` : "none");
    if (source !== trigger) source?.removeAttribute("data-popup-open");
    source = trigger;
    trigger.toggleAttribute("data-popup-open", true);
    place(trigger, at);
  };
  const place = (trigger: HTMLElement, at?: Point): void => {
    popup.style.translate = "";
    flip(popup, true, trigger);
    if (card) reachLine(popup, trigger, at);
    const arrow = popup.querySelector<HTMLElement>("[data-slot=tooltip-arrow]");
    if (!arrow) return;
    arrow.dataset.side = popup.dataset.side;
    const box = trigger.getBoundingClientRect();
    popup.style.setProperty("--arrow-x", `${box.left + box.width / 2 - popup.offsetLeft}px`);
  };
  const show = (trigger: HTMLElement, at?: Point): void => {
    clearTimeout(wait);
    wait = undefined;
    if (!trigger.isConnected || trigger.dataset.off !== undefined || (isOpen() && source === trigger)) return;
    popup.toggleAttribute("data-instant", warm());
    if (group?.close !== hide) group?.close?.();
    if (group) group.close = hide;
    source?.removeAttribute("data-popup-open");
    source = trigger;
    if (!isOpen()) popup.showPopover();
    if (isOpen()) return attach(trigger, at);
    if (group?.close === hide) group.close = undefined;
    hovered = 0;
    delete popup.dataset.hovered;
  };
  const warm = (): boolean => !!group && (!!group.close || performance.now() < group.until);

  const gone = new MutationObserver(() => {
    if (!source || source.isConnected) return;
    source = undefined;
    hovered = 0;
    hide();
  });
  signal.addEventListener("abort", () => gone.disconnect());

  on(popup, "toggle", (event) => {
    if (event.target !== popup) return;
    gone.disconnect();
    if (isOpen()) {
      gone.observe(document.body, { childList: true, subtree: true });
      if (source && source.dataset.popupOpen === undefined) attach(named() ?? source);
      return;
    }
    focused = false;
    hovered = 0;
    flip(popup, false, source);
    source?.removeAttribute("data-popup-open");
  });
  popup.addEventListener(
    "follow",
    () => {
      const trigger = named();
      if (trigger && trigger !== source) attach(trigger);
    },
    { signal },
  );
  on(popup, "beforetoggle", (event) => {
    if (event.target !== popup || (event as ToggleEvent).newState === "open" || group?.close !== hide) return;
    group.close = undefined;
    group.until = performance.now() + timeout;
  });

  const enter = (trigger: HTMLElement, event: PointerEvent): void => {
    clearTimeout(leaving);
    leaving = undefined;
    if (blocked || wait || (isOpen() && source === trigger)) return;
    const delay = isOpen() || warm() ? 0 : Number(trigger.dataset.delay);
    const run = (): void => {
      if (!isOpen()) hovered = performance.now();
      if (id && hovered) popup.dataset.hovered = "";
      show(trigger, [event.clientX, event.clientY]);
      follow(event);
    };
    if (delay) wait = setTimeout(run, delay);
    else run();
  };
  const leave = (soon = 0): void => {
    if (!isOpen() || focused || !hovered || leaving) return;
    const delay = Math.max(soon, Number(source!.dataset.closeDelay));
    if (delay) leaving = setTimeout(hide, delay);
    else hide();
  };

  on(document, "pointermove", (event) => {
    if (!hovered || !isOpen() || event.pointerType === "touch") return;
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
  });
  on(document.documentElement, "pointerleave", () => leave());

  const blur = (event: FocusEvent): void => {
    if (focused && ![popup, ...triggers()].some((area) => area.contains(event.relatedTarget as Node | null))) hide();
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
    if (!card && trigger.dataset.keep === undefined) on(trigger, "click", () => hide());
    on(trigger, "focusin", (event) => {
      if (blocked || layer(event) !== trigger || !(event.target as Element).matches(":focus-visible")) return;
      show(trigger);
      focused = isOpen();
    });
    on(trigger, "focusout", blur);
  };
  meet(popup, signal, bind, () => selector);
  if (id) return () => stop.abort();
  on(popup, "focusout", blur);

  on(
    document,
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !isOpen()) return;
      event.preventDefault();
      event.stopPropagation();
      blocked = !!source?.matches(":hover");
      hide();
    },
    true,
  );
  on(document, "pointerdown", (event) => {
    const target = event.target as Node;
    const trigger = triggers().find((other) => other.contains(target));
    if (popup.contains(target) || (trigger && (card || trigger.dataset.keep !== undefined))) return;
    blocked = !!trigger;
    hide();
  });
  if (open && source) {
    show(source);
    resized(popup, () => isOpen() && !hovered && place(source!), signal);
  }

  return () => {
    stop.abort();
    hide();
  };
};
