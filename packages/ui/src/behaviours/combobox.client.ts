import type { Naming } from "../lib/name-by";
import { alone } from "./alone";
import { choice, idle, isOff as off, labelled, nameOf, optionAt } from "./choice";
import type { Sieved } from "../lib/filter-by";
import { homeOf, partsOf } from "./parts";
import { isRtl, resized } from "./place";
import { clickedOutside, reflect } from "./popup";
import { isLetter, typeahead } from "./typeahead";
import { composing, seen, whileOpen } from "./while-open";

export interface ComboboxOptions {
  plain?: boolean;
  auto?: boolean | "always";
  still?: boolean;
  quiet?: boolean;
  whole?: boolean;
  inline?: boolean;
  locale?: string;
  first?: string | false;
  final?: string | false;
  of: string;
}

const contains = (text: string, query: string, { compare }: Intl.Collator): boolean => {
  const letters = [...text];
  const { length } = [...query];
  return letters.some((_, at) => compare(letters.slice(at, at + length).join(""), query) === 0);
};

export default (popup: HTMLElement, { plain, auto, still, quiet, whole, inline, locale, first, final, of: id }: ComboboxOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  const typing = typeahead();
  let collator: Intl.Collator | undefined;
  const sorter = (): Intl.Collator => (collator ??= new Intl.Collator(locale ?? (document.documentElement.lang || undefined), { usage: "search", sensitivity: "base", ignorePunctuation: true }));
  const list = inline ? popup : popup.querySelector<HTMLElement>("[role=listbox]")!;
  const store = document.getElementById(`${id}-store`) as Naming;
  const home = homeOf(store, "data-input-of", id!);
  const input = partsOf("data-input-of", id!, home).at(-1) as HTMLInputElement;
  const triggers = partsOf("popovertarget", id!, home) as HTMLButtonElement[];
  const clears = partsOf("data-clear-of", id!, home);
  const chips = partsOf("data-chips-of", id!, home)[0];
  const shown = partsOf("data-value-of", id!, home)[0];
  const spare = new Map<string, HTMLElement>();
  const inside = popup.contains(input) || (!!inline && !!input.closest("dialog"));
  const button = inside ? triggers[0] : undefined;
  let active: HTMLElement | undefined;
  let left: HTMLElement | undefined;
  let typed = false;
  let heard = false;
  let last = input.value;
  let pressed = 0;
  let moved = false;
  let fits = !CSS.supports("overlay", "auto");

  const isOpen = (): boolean => inline || popup.matches(":popover-open");
  const fixed = (): boolean => input.matches(":disabled, :read-only");
  const empty = shown && !store.selectedOptions[0]?.value ? [...shown.childNodes] : [];
  const { options, keys, valueOf, labelOf, report, ask, commit, waits, ready, draw } = choice({
    store,
    list,
    signal,
    isOpen,
    fixed,
    show: () => show(),
    hide: () => hide(),
    render: () => render(),
    type: (text) => {
      last = text;
      if (input.value !== text) input.value = text;
      if (isOpen()) sift();
    },
  });
  const visible = (): HTMLElement[] => options().filter((option) => !option.hidden && (!isOpen() || seen(option)));
  const picked = (): HTMLElement | undefined => visible().find((option) => option.dataset.value === keys().at(-1));
  const chipsNow = (): HTMLElement[] => [...(chips?.querySelectorAll<HTMLElement>("[data-chip]") ?? [])];

  const point = (option?: HTMLElement, quietly = false): void => {
    if (option === active) return;
    active?.removeAttribute("data-highlighted");
    active = option;
    if (option) {
      option.id ||= `${id}-${options().indexOf(option)}`;
      option.dataset.highlighted = "";
      input.setAttribute("aria-activedescendant", option.id);
      if (!quietly) option.scrollIntoView({ block: "nearest" });
    } else input.removeAttribute("aria-activedescendant");
    report("select", option ? valueOf(option.dataset.value!, option) : null);
  };
  const sift = (): void => {
    const text = input.value.trim();
    const query = whole || (!typed && (store.multiple || text === labelOf(keys()[0] ?? ""))) ? "" : text;
    const { sieve } = store as Sieved;
    const fits = (option: HTMLElement): boolean => !query || (sieve ? sieve(valueOf(option.dataset.value!, option), query) : contains(labelOf(option.dataset.value!, option), query, sorter()));
    let left = Number(store.dataset.limit ?? -1);
    if (!whole || left >= 0) for (const option of options()) {
      const hide = left === 0 || !(fits(option) && left--);
      if (option.hidden !== hide) option.hidden = hide;
    }
    for (const group of list.querySelectorAll<HTMLElement>("[role=group]")) group.hidden = !group.querySelector("[role=option]:not([hidden])");
    const none = !visible().length;
    for (const part of [popup, list, input, ...triggers]) part.toggleAttribute("data-empty", none);
    if (isOpen()) loosen();
    if (active?.hidden || !active?.isConnected) point();
  };
  const type = (text: string): boolean => {
    if (text === last && text === input.value) return true;
    const agreed = report("input", text);
    if (agreed) last = store.dataset.input ?? text;
    if (input.value !== last) input.value = last;
    return agreed;
  };
  const render = (): void => {
    const now = keys();
    const some = !!now.join("");
    for (const part of clears) part.hidden = !some;
    for (const trigger of triggers) trigger.toggleAttribute("data-placeholder", !some);
    if (!inside && !store.multiple && !typed && !heard && store.dataset.input === undefined) type(some ? labelOf(now[0]!) : "");
    if (shown) draw(shown, empty);
    if (isOpen()) sift();
    if (!chips) return;
    for (const chip of chipsNow()) {
      spare.set(chip.dataset.chip!, chip);
      if (!now.includes(chip.dataset.chip!)) chip.remove();
    }
    for (const key of now) {
      const chip = spare.get(key);
      if (chip) input.before(chip);
    }
    if (some) chips.role = "toolbar";
    else chips.removeAttribute("role");
  };

  const hold = (): void => {
    const { marginLeft, marginRight } = getComputedStyle(popup);
    const room = document.documentElement.clientWidth;
    const name = popup.style.getPropertyValue("position-anchor");
    const anchor = [chips, ...triggers, input].map((part) => part?.closest<HTMLElement>("[style*='--a-open']")).find((part) => part?.style.getPropertyValue("--a-open").trim() === name);
    const { left = -1, right = 0 } = anchor?.getBoundingClientRect() ?? {};
    const wide = (popup.offsetWidth + parseFloat(marginLeft) + parseFloat(marginRight)) * (popup.currentCSSZoom ?? 1);
    fits ||= left < 0 || right > room || wide < room + 1;
    popup.style.positionTryFallbacks = fits ? "" : "none";
  };
  const loosen = (): void => {
    if (popup.style.positionTryFallbacks) hold();
  };
  const turn = (): void => {
    reflect(popup, true);
    input.dataset.popupSide = popup.dataset.side;
  };
  const open = (at?: number, told = false): void => {
    if (isOpen() || fixed() || !(told || ask(true))) return;
    sift();
    popup.showPopover();
    if (!isOpen()) return;
    if (!fits) hold();
    if (popup.dataset.modal && popup.offsetWidth >= innerWidth - 20) popup.dataset.modal = "";
    turn();
    input.ariaExpanded = "true";
    if (first) document.getElementById(first)?.focus({ preventScroll: true });
    else if (inside && first !== false) (popup.dataset.touch === undefined ? input : popup).focus({ preventScroll: true });
    const start = picked();
    start?.scrollIntoView({ block: "nearest" });
    if (!typed) point(start ?? (at === undefined ? (auto === "always" ? visible()[0] : undefined) : visible().at(at)));
  };
  const show = (at?: number, told?: boolean): void => ready(() => open(at, told));
  const settle = (): void => {
    point();
    typed = false;
    type(inside || store.multiple ? "" : labelOf(keys()[0] ?? ""));
  };
  const hide = (): void => {
    if (inline) {
      if (store.dataset.open === "true") ask(false);
      settle();
      sift();
      return;
    }
    if (!isOpen() || !ask(false)) return;
    const back = popup.contains(document.activeElement) || (!!final && document.activeElement === input);
    popup.hidePopover();
    input.ariaExpanded = "false";
    reflect(popup, false);
    delete input.dataset.popupSide;
    settle();
    if (back && final) document.getElementById(final)?.focus();
    else if (back && inside && final !== false) button?.focus({ preventScroll: true });
  };
  const pick = (option: HTMLElement): void => {
    if (off(option) || fixed()) return;
    const key = option.dataset.value!;
    if (!store.multiple) {
      typed = false;
      if (commit([key])) hide();
      else typed = input.value !== labelOf(keys()[0] ?? "");
      return;
    }
    if (!commit(keys().includes(key) ? keys().filter((other) => other !== key) : [...keys(), key]) || !input.value.trim()) return;
    if (!inside) hide();
    else if (type("")) {
      typed = false;
      point();
      sift();
    }
  };
  const remove = (key: string | undefined): void => {
    if (key === undefined || fixed()) return;
    if (active?.dataset.value === key) point();
    commit(keys().filter((other) => other !== key));
  };
  const clear = (): void => {
    typed = false;
    if (type("")) commit(store.multiple ? [] : [""]);
    point();
  };

  const listen = <Name extends keyof HTMLElementEventMap>(to: EventTarget, name: Name, run: (event: HTMLElementEventMap[Name]) => void, capture = false): void =>
    to.addEventListener(name, run as EventListener, { signal, capture });

  const typedIn = (event: InputEvent | CompositionEvent): void => {
    moved = false;
    if (event instanceof InputEvent && event.isComposing) return;
    const text = input.value;
    const own = event.type === "compositionend" || (!!(event as InputEvent).inputType && (event as InputEvent).inputType !== "insertReplacementText");
    if (!own) {
      const lower = text.toLowerCase();
      const all = options();
      const found = all.find((option) => option.dataset.value!.toLowerCase() === lower) ?? all.find((option) => [labelOf(option.dataset.value!, option), nameOf(option)].some((name) => name.toLowerCase() === lower));
      if (found && !store.multiple && !inside) commit([found.dataset.value!]);
      return;
    }
    if (!type(text)) return;
    typed = true;
    if (!text && !inside) {
      if (!store.multiple) commit([""]);
      if (quiet) hide();
    }
    if (text.trim()) show();
    if (!isOpen()) return;
    if (!auto) point();
    sift();
    if (auto && (text.trim() || auto === "always" || active)) point(visible()[0]);
  };
  const hear = (event: Event): void => {
    heard = true;
    ready(() => {
      heard = false;
      typedIn(event as InputEvent | CompositionEvent);
    });
  };
  listen(input, "input", hear);
  listen(input, "compositionend", hear);

  const move = (way: 1 | -1): void => {
    const all = visible();
    const at = active ? all.indexOf(active) : way > 0 ? -1 : all.length;
    const to = at + way;
    if (to >= 0 && to < all.length) point(all[to]);
    else if (!still) point(auto ? all.at(way > 0 ? 0 : -1) : undefined);
  };
  listen(input, "keydown", (event) => {
    moved = false;
    if (event.defaultPrevented) return;
    if (input.readOnly && event.key === "Backspace") event.preventDefault();
    if (fixed() || composing(event) || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    const { key } = event;
    if (inline && (key === "Escape" || key === "Tab" || (key === "Enter" && !active))) return;
    const some = chipsNow();
    if (key === "ArrowDown" || key === "ArrowUp") {
      if (isOpen()) move(key === "ArrowDown" ? 1 : -1);
      else show(key === "ArrowDown" ? 0 : -1);
    } else if (key === "Enter" && isOpen()) {
      if (!active) {
        hide();
        return;
      }
      active.click();
    } else if (key === "Escape" && isOpen()) {
      if (!visible().length && !popup.querySelector("[role=status]")) {
        hide();
        return;
      }
      hide();
    } else if (key === "Escape" && !inside && (input.value || keys().join(""))) clear();
    else if (key === "Tab") {
      hide();
      return;
    } else if (key === "Home" || key === "End") {
      if (!input.maxLength) point(visible().at(key === "Home" ? 0 : -1));
      const caret = key === "Home" ? 0 : input.value.length;
      input.setSelectionRange(caret, caret);
      input.scrollLeft = key === "Home" ? 0 : (isRtl(input) ? -1 : 1) * input.scrollWidth;
    } else if (chips && key === "Backspace" && !input.value && keys().length) remove(some.at(-1)?.dataset.chip ?? keys().at(-1));
    else if (some.length && key === (isRtl(chips!) ? "ArrowRight" : "ArrowLeft") && !input.selectionStart && !input.selectionEnd) some.at(-1)!.focus();
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  const warm = (): void => {
    if (!collator && !whole) idle(sorter);
  };
  for (const part of [input, ...triggers]) {
    listen(part, "pointerenter", warm);
    listen(part, "focus", warm);
  }
  const touched = (event: PointerEvent): void => {
    pressed = 0;
    const touch = event.pointerType === "touch";
    popup.toggleAttribute("data-touch", touch);
    if ("modal" in popup.dataset) popup.dataset.modal = touch ? "touch" : "";
  };
  listen(input, "pointerdown", touched);
  listen(input, "mousedown", (event) => {
    if (quiet || event.button || event.defaultPrevented) return;
    if (inside) return show();
    if (popup.dataset.touch !== undefined) {
      setTimeout(() => signal.aborted || show(), 100);
      return;
    }
    pressed = event.timeStamp;
    document.addEventListener("pointerup", release, { signal, once: true });
    const closed = !isOpen();
    show();
    if (first && closed && isOpen()) event.preventDefault();
  });
  listen(input, "focusout", (event) => {
    const to = event.relatedTarget as Node | null;
    if (inline) {
      left = active;
      point();
      return;
    }
    if (to && !popup.contains(to) && !triggers.some((trigger) => trigger.contains(to)) && !chips?.contains(to)) hide();
  });

  if (inline) listen(input, "focus", () => point(left?.isConnected && !left.hidden ? left : undefined));

  listen(popup, "click", (event) => {
    const option = optionAt(event.target);
    const link = (event.target as Element).closest("a[href]");
    if (link) {
      if (link.getAttribute("href")!.startsWith("#")) hide();
    } else if (option && !event.defaultPrevented) pick(option);
  });
  listen(popup, "mousedown", (event) => event.target !== input && event.preventDefault());
  listen(list, "pointermove", (event) => {
    const option = optionAt(event.target);
    if (event.pointerType !== "touch" && !plain && option && (event.movementX || event.movementY)) {
      moved = true;
      point(option, true);
    }
  });
  listen(list, "pointerleave", (event) => event.pointerType !== "touch" && moved && point());

  const release = (event: PointerEvent): void => {
    if (!pressed) return;
    const { target, clientX: x, clientY: y } = event;
    const near = triggers.some((trigger) => {
      const box = trigger.getBoundingClientRect();
      return trigger.contains(target as Node) || (x >= box.left - 2 && x <= box.right + 2 && y >= box.top - 2 && y <= box.bottom + 2);
    });
    const option = popup.contains(target as Node) ? optionAt(target) : null;
    if (option && option === active) option.click();
    if (inside && !near && !popup.contains(target as Node)) hide();
    const ended = pressed;
    setTimeout(() => pressed === ended && (pressed = 0));
  };
  for (const trigger of triggers) {
    if (!inside) {
      trigger.tabIndex = -1;
      trigger.removeAttribute("role");
      trigger.ariaHasPopup = "listbox";
    }
    listen(trigger, "pointerdown", (event) => {
      touched(event);
      if (event.pointerType !== "mouse" || event.button || event.ctrlKey || event.defaultPrevented || isOpen() || trigger.disabled) return;
      pressed = event.timeStamp;
      document.addEventListener("pointerup", release, { signal, once: true });
      show();
    });
    listen(trigger, "mousedown", (event) => {
      if (!inside) input.focus();
      event.preventDefault();
    });
    listen(trigger, "click", (event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      if (!isOpen() && !pressed) show();
      else if (!pressed) hide();
      pressed = 0;
    });
    listen(trigger, "keydown", (event) => {
      if (event.defaultPrevented) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        show(event.key === "ArrowDown" ? 0 : -1);
        input.focus();
      } else if (isLetter(event) && !store.multiple && !isOpen() && !fixed() && (event.key !== " " || typing.active())) {
        ready(() => {
          const all = options();
          const found = all[typing.seek(event.key, all.map((option) => (off(option) ? undefined : labelOf(option.dataset.value!, option))), all.findIndex((option) => option.dataset.value === keys()[0]))];
          if (found) commit([found.dataset.value!]);
        });
      } else return;
      event.preventDefault();
      event.stopPropagation();
    });
  }
  const parts = (): (Element | null | undefined)[] => [input, chips, ...triggers, ...clears];
  const away = ({ target }: Event): void => {
    if ([popup, ...parts()].some((part) => part?.contains(target as Node))) return;
    hide();
    if (inside && !isOpen()) document.addEventListener("pointerup", () => document.activeElement === document.body && button?.focus({ preventScroll: true }), { signal, once: true });
  };
  if (!inline) {
    whileOpen(popup, signal, (signal) => {
      document.addEventListener("pointerdown", away, { signal, capture: true });
      addEventListener("resize", loosen, { signal });
      addEventListener("scroll", loosen, { signal, capture: true });
    });
    clickedOutside(popup, parts, signal, hide);
    if (!inside || "modal" in popup.dataset) alone(popup, signal, hide, input);
  }

  for (const part of clears) {
    listen(part, "mousedown", (event) => event.preventDefault());
    listen(part, "click", (event) => {
      if (event.defaultPrevented || fixed()) return;
      clear();
      input.focus();
    });
  }
  if (chips) {
    for (const template of chips.querySelectorAll<HTMLTemplateElement>("template[data-chips]"))
      for (const chip of template.content.querySelectorAll<HTMLElement>("[data-chip]")) spare.set(chip.dataset.chip!, chip);
    listen(chips, "mousedown", (event) => {
      const target = event.target as Element;
      if (target === input || input.readOnly) return;
      const { defaultPrevented } = event;
      event.preventDefault();
      if (defaultPrevented || target.closest("[data-chip-remove]") || fixed()) return;
      input.focus();
      if (!quiet) show();
    });
    listen(chips, "click", (event) => {
      const target = event.target as Element;
      if (!target.closest("[data-chip-remove]")) return;
      event.stopPropagation();
      if (fixed()) return;
      remove(target.closest<HTMLElement>("[data-chip]")?.dataset.chip);
      input.focus();
    }, true);
    listen(chips, "focusin", (event) => event.target !== input && hide());
    listen(chips, "keydown", (event) => {
      const chip = (event.target as Element).closest<HTMLElement>("[data-chip]");
      const { key } = event;
      if (chip && input.readOnly && key === "Backspace") event.preventDefault();
      if (!chip || fixed() || (event.target !== chip && (key === "Enter" || key === " "))) return;
      const all = chipsNow();
      const at = all.indexOf(chip);
      const [back, forward] = isRtl(chips) ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
      let to: HTMLElement | undefined = input;
      if (key === back) to = all[at - 1] ?? input;
      else if (key === forward) to = all[at + 1] ?? input;
      else if (key === "Backspace" || key === "Delete") {
        remove(chip.dataset.chip);
        const rest = chipsNow();
        to = rest[Math.min(at, rest.length - 1)] ?? input;
      } else if (key === "ArrowDown" || key === "ArrowUp") show();
      else if (isLetter(event) && key !== " ") {
        input.focus();
        return;
      } else if (key !== "Enter" && key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      to.focus();
    });
  }
  store.addEventListener("sift", () => isOpen() && sift(), { signal });
  labelled(button ?? input, list, id, signal);
  listen(store, "focus", () => setTimeout(() => (button ?? input).focus()));
  if (popup.id !== id && !inline)
    for (const trigger of triggers) {
      trigger.setAttribute("aria-controls", popup.id);
      trigger.setAttribute("popovertarget", popup.id);
    }
  if (!waits()) ready(sift);
  if (inline) input.ariaExpanded = "true";
  if ("begin" in popup.dataset) {
    show(undefined, true);
    ready(() => point());
    const settle = (): void => {
      if (!isOpen() || inline || typed) return;
      turn();
      (active ?? picked())?.scrollIntoView({ block: "nearest" });
    };
    resized(input, settle, signal);
    resized(popup, settle, signal);
  }

  return () => stop.abort();
};
