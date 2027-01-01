import type { Naming } from "../lib/name-by";
import { choice, isOff as off, labelled, nameOf, optionAt } from "./choice";
import { homeOf, partsOf } from "./parts";
import { isRtl, resized } from "./place";
import { clickedOutside, reflect } from "./popup";
import { shield } from "./shield";
import { isLetter, typeahead } from "./typeahead";
import { composing, leave, seen, whileOpen } from "./while-open";

export interface SelectOptions {
  plain?: boolean;
  last?: string | false;
  of: string;
}

type Timer = ReturnType<typeof setTimeout> | undefined;

const clamp = (value: number, from: number, to: number): number => Math.max(from, Math.min(value, to));

export default (list: HTMLElement, { plain, last, of: id }: SelectOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  const typing = typeahead();
  const popup = list.parentElement!;
  const store = document.getElementById(`${id}-store`) as Naming;
  const trigger = partsOf("popovertarget", id!, homeOf(store, "popovertarget", id!))[0] as HTMLButtonElement;
  const shown = trigger.querySelector<HTMLElement>("[data-shown]");
  const arrows = [...popup.querySelectorAll<HTMLElement>("[data-scroll]")];
  let pressed = 0;
  let refused = false;
  let start: readonly [number, number] = [0, 0];
  let sure = false;
  let dragged = 0;
  let own = false;
  let back = false;
  let before: Element | null = null;
  let scrolling: Timer;
  shield(popup, signal);

  const isOpen = (): boolean => popup.matches(":popover-open");
  const fixed = (): boolean => trigger.matches(":disabled, [aria-readonly=true]");
  const empty = shown && "placeholder" in trigger.dataset ? [...shown.childNodes] : [];
  const { options, keys, ask, commit, ready, draw } = choice({
    store,
    list,
    signal,
    isOpen,
    fixed,
    prune: true,
    show: () => show(),
    hide: () => hide(),
    render: () => {
      trigger.toggleAttribute("data-placeholder", !keys().join(""));
      if (shown && shown.dataset.shown !== "fixed") draw(shown, empty);
    },
  });
  const picked = (): HTMLElement | undefined => options().find((option) => option.dataset.value === keys().at(-1));
  const pick = (option: HTMLElement): void => {
    if (off(option) || fixed()) return;
    const key = option.dataset.value!;
    if (store.multiple) {
      commit(keys().includes(key) ? keys().filter((other) => other !== key) : [...keys(), key]);
      return;
    }
    commit([key]);
    hide();
  };

  const arrange = (): void => {
    const on = "over" in popup.dataset && popup.dataset.modal !== "touch";
    const top = on && list.scrollTop > 1;
    const bottom = on && list.scrollTop < list.scrollHeight - list.clientHeight - 1;
    for (const arrow of arrows) arrow.hidden = !(arrow.dataset.scroll === "-1" ? top : bottom);
  };
  const zoomOf = (): number => {
    let zoom = 1;
    for (let at: Element | null = popup; at; at = at.parentElement) zoom *= +getComputedStyle(at).zoom || 1;
    return zoom;
  };
  const screenOf = (zoom: number): [number, number] => [document.documentElement.clientWidth / zoom, document.documentElement.clientHeight / zoom];
  const settle = (): void => {
    delete popup.dataset.over;
    for (const name of ["top", "bottom", "left", "height"]) popup.style.removeProperty(name);
  };
  const cover = (): void => {
    settle();
    popup.scrollTop = 0;
    const zoom = zoomOf();
    const boxOf = (element: Element): DOMRect => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return new DOMRect(x / zoom, y / zoom, width / zoom, height / zoom);
    };
    const row = (picked() ?? (keys().join("") ? undefined : options()[0]))?.firstElementChild;
    const text = row && boxOf(row);
    const value = shown && boxOf(shown);
    const from = boxOf(trigger);
    const box = boxOf(popup);
    const [clientWidth, clientHeight] = screenOf(zoom);
    const room = clientHeight - 20;
    const edges = popup.offsetHeight - popup.clientHeight;
    const natural = Math.min(room, list.offsetHeight + edges);
    const content = list.scrollHeight;
    const rtl = isRtl(popup);
    const left = text && value ? box.left + (rtl ? value.right - text.right : value.left - text.left) : rtl ? from.right - box.width : from.left;
    const shift = text && value ? text.top + text.height / 2 - box.top - (value.top + value.height / 2 - from.top) : 0;
    const ideal = room - from.top + shift + 10 + parseFloat(getComputedStyle(popup).borderBottomWidth);
    let height = Math.min(room, ideal);
    const past = ideal - height;
    const furthest = Math.max(0, content - Math.round(height - edges));
    const low = past >= furthest - 1;
    if (low) height = natural - (past - furthest);
    if (from.top < 20 || from.bottom > room - 20 || Math.ceil(height) + 1 < Math.min(content, 100)) return;
    popup.dataset.over = "";
    popup.style.left = `${clamp(left, 5, clientWidth - 5 - box.width)}px`;
    popup.style.height = `${height}px`;
    if (low) popup.style.top = `${natural >= room - 20 ? 0 : Math.max(0, room - ideal)}px`;
    else popup.style.bottom = "0px";
    if (furthest > 0 || height < natural) list.scrollTop = low ? list.scrollHeight : past;
  };
  const grow = (): void => {
    const { top, bottom } = popup.style;
    const tall = popup.offsetHeight;
    const spare = screenOf(zoomOf())[1] - 20 - tall;
    if (isOpen() && "over" in popup.dataset && spare > 0 && (top === "0px" || bottom === "0px")) {
      const furthest = list.scrollHeight - list.clientHeight;
      const rest = top ? furthest - list.scrollTop : list.scrollTop;
      if (rest > 0) popup.style.height = `${tall + Math.min(Math.ceil(rest), spare)}px`;
      if (top) list.scrollTop = rest <= spare ? list.scrollHeight : list.scrollTop;
      else if (rest) list.scrollTop = Math.max(0, rest - spare);
    }
    arrange();
  };

  const place = (): void => {
    if (popup.dataset.alignTrigger === "true" && popup.dataset.modal !== "touch") cover();
    reflect(popup, true);
    arrange();
  };
  const reach = (): void => {
    if (!("over" in popup.dataset)) (optionAt(document.activeElement) ?? list).scrollIntoView({ block: "nearest" });
  };
  const open = (at?: number, told = false): void => {
    if (isOpen() || fixed() || !(told || ask(true))) return;
    if (!back) before = document.activeElement;
    own = true;
    popup.showPopover();
    own = false;
    if (!isOpen()) return;
    dragged = 0;
    place();
    const first = "over" in popup.dataset && !plain ? 0 : at;
    const target = picked() ?? (first === undefined ? undefined : options().filter(seen).at(first));
    (target ?? list).focus({ preventScroll: true });
    reach();
  };
  const show = (at?: number, told?: boolean): void => ready(() => open(at, told));
  const giveBack = (): void => (before && before !== document.body ? (before as HTMLElement) : trigger).focus({ preventScroll: true });
  const hide = (): void => {
    if (own || !isOpen() || !ask(false)) return;
    own = true;
    popup.hidePopover();
    own = false;
  };

  const listen = <Name extends keyof HTMLElementEventMap>(to: EventTarget, name: Name, run: (event: HTMLElementEventMap[Name]) => void, capture = false): void =>
    to.addEventListener(name, run as EventListener, { signal, capture });

  listen(popup, "beforetoggle", (event) => {
    if (event.target !== popup || (own && event.newState === "open")) return;
    if (event.newState === "open") {
      event.preventDefault();
      show();
      return;
    }
    if (!own) back = !ask(false);
    if (back || last !== undefined || !popup.contains(document.activeElement)) return;
    const already = own;
    own = true;
    giveBack();
    own = already;
  });
  listen(popup, "toggle", (event) => {
    if (event.target !== popup) return;
    reflect(popup, isOpen());
    clearTimeout(scrolling);
    if (isOpen()) return;
    if (back) {
      show(undefined, true);
      back = false;
      return;
    }
    settle();
    if (last !== undefined) leave(last, trigger);
    else if (document.activeElement === document.body || popup.contains(document.activeElement)) giveBack();
  });
  clickedOutside(popup, () => [trigger], signal, hide);
  listen(list, "scroll", grow);
  whileOpen(popup, signal, (signal) => addEventListener("resize", () => "over" in popup.dataset && hide(), { signal }));

  listen(popup, "click", (event) => {
    const option = optionAt(event.target);
    if (option && !event.defaultPrevented && (event.detail || sure || option === document.activeElement)) pick(option);
  });
  listen(popup, "keydown", (event) => {
    if (event.defaultPrevented || composing(event)) return;
    const all = options().filter(seen);
    const at = all.indexOf(optionAt(event.target)!);
    const { key } = event;
    const move = (to: number): void => all[clamp(to, 0, all.length - 1)]?.focus();
    if (key === "ArrowDown") move(at + 1);
    else if (key === "ArrowUp") move(at < 0 ? all.length - 1 : at - 1);
    else if (key === "Home") move(0);
    else if (key === "End") move(all.length - 1);
    else if (key === "Enter" || (key === " " && !typing.active())) all[at]?.click();
    else if (key === "Escape") hide();
    else if (key === "Tab") {
      hide();
      return;
    } else if (isLetter(event)) all[typing.seek(key, all.map((option) => (off(option) ? undefined : nameOf(option))), at)]?.focus();
    else return;
    event.preventDefault();
    event.stopPropagation();
  });

  listen(popup, "pointermove", (event) => {
    if (event.pointerType === "touch") return;
    if (event.buttons === 1) dragged += event.movementY;
    const option = optionAt(event.target);
    if (!plain && option && option !== document.activeElement && (event.movementX || event.movementY)) option.focus({ preventScroll: true });
  });
  listen(popup, "pointerleave", (event) => {
    if (event.pointerType !== "touch" && !plain && isOpen()) list.focus({ preventScroll: true });
  });
  for (const arrow of arrows) {
    const way = Number(arrow.dataset.scroll);
    const step = (): void => {
      const tall = arrow.offsetHeight;
      const top = list.scrollTop;
      const edge = way < 0 ? top + tall : top + list.clientHeight - tall;
      const all = options().map((option) => {
        const start = option.getBoundingClientRect().top - list.getBoundingClientRect().top + top;
        return [start, start + option.offsetHeight] as const;
      });
      const next = way < 0 ? all.findLast(([start]) => start < edge - 1) : all.find(([, end]) => end > edge + 1);
      list.scrollTop = !next || next === (way < 0 ? all[0] : all.at(-1)) ? (way < 0 ? 0 : list.scrollHeight) : way < 0 ? next[0] - tall : next[1] - list.clientHeight + tall;
      grow();
      scrolling = arrow.hidden ? undefined : setTimeout(step, 40);
    };
    listen(arrow, "pointermove", (event) => {
      if (event.pointerType === "touch" || scrolling || !(event.movementX || event.movementY)) return;
      list.focus({ preventScroll: true });
      scrolling = setTimeout(step, 40);
    });
    listen(arrow, "pointerleave", () => {
      clearTimeout(scrolling);
      scrolling = undefined;
    });
  }

  const release = (event: PointerEvent): void => {
    if (!pressed) return;
    const { target, clientX: x, clientY: y } = event;
    const option = popup.contains(target as Node) ? optionAt(target) : null;
    const box = trigger.getBoundingClientRect();
    const long = event.timeStamp - pressed > 400 && (x !== start[0] || y !== start[1]);
    if (option) {
      if (long || (Math.abs(dragged) >= 8 && option.ariaSelected !== "true")) {
        sure = true;
        option.click();
        sure = false;
      }
    } else if (![popup, trigger].some((part) => part.contains(target as Node)) && (x < box.left - 2 || x > box.right + 2 || y < box.top - 2 || y > box.bottom + 2)) hide();
    const ended = pressed;
    setTimeout(() => pressed === ended && (pressed = 0));
  };
  listen(trigger, "pointerdown", (event) => {
    refused = event.defaultPrevented;
    if ("modal" in popup.dataset) popup.dataset.modal = event.pointerType === "touch" ? "touch" : "";
    if (event.pointerType !== "mouse" || event.button || event.ctrlKey || refused || isOpen() || trigger.disabled) return;
    pressed = event.timeStamp;
    document.addEventListener("pointerup", release, { signal, once: true });
    start = [event.clientX, event.clientY];
    trigger.focus();
    show();
  });
  listen(trigger, "mousedown", (event) => pressed && event.preventDefault());
  listen(trigger, "click", (event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    if (refused && event.detail) return;
    if (!isOpen() && !pressed) show(event.detail ? undefined : 0);
    else if (!pressed) hide();
    ready(() => {
      if (popup.dataset.modal && popup.offsetWidth >= innerWidth - 20) popup.dataset.modal = "";
    });
    pressed = 0;
  });
  listen(trigger, "keydown", (event) => {
    const { key } = event;
    if (event.defaultPrevented) return;
    if (key === "ArrowDown" || key === "ArrowUp") show(key === "ArrowDown" ? 0 : -1);
    else if (isLetter(event) && !store.multiple && !fixed() && (key !== " " || typing.active())) {
      ready(() => {
        const all = options();
        const found = all[typing.seek(key, all.map((option) => (off(option) ? undefined : nameOf(option))), all.indexOf(picked()!))];
        if (found) commit([found.dataset.value!]);
      });
    } else return;
    event.preventDefault();
  });
  labelled(trigger, list, id, signal);
  listen(trigger, "focus", () => "over" in popup.dataset && isOpen() && hide());

  listen(store, "focus", () => setTimeout(() => trigger.focus()));
  if (popup.id !== id) trigger.setAttribute("popovertarget", popup.id);
  if ("begin" in list.dataset) {
    show(undefined, true);
    resized(
      trigger,
      () => {
        if (!isOpen()) return;
        place();
        reach();
      },
      signal,
    );
    resized(popup, () => isOpen() && reach(), signal);
  }
  if (isOpen()) reflect(popup, true);

  return () => {
    stop.abort();
    clearTimeout(scrolling);
  };
};
