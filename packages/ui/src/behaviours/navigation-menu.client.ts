import type { NavigationMenuChange } from "../lib/navigation-menu";
import type { Timer } from "./menu";
import { inside, isRtl, type Point } from "./place";
import { reflect } from "./popup";
import { composing } from "./while-open";

export interface NavigationMenuOptions {
  delay: number;
  closeDelay: number;
  vertical?: boolean;
  nested?: boolean;
}

const slot = (name: string): string => `[data-slot=navigation-menu${name}]`;
const items = `${slot("-link")},${slot("-trigger")}`;
const stops = "a[href],button,input,select,textarea,[tabindex]";

export default (root: HTMLElement, { delay, closeDelay, vertical, nested }: NavigationMenuOptions) => {
  const stop = new AbortController();
  const nav = root.closest<HTMLElement>(slot(""))!;
  const positioner = root.firstElementChild as HTMLElement;
  const controlled = "controlled" in nav.dataset;
  const popup = positioner.firstElementChild as HTMLElement;
  const viewport = popup.firstElementChild as HTMLElement;
  const owned = new Map<HTMLElement, HTMLElement[]>();
  let active: HTMLElement | undefined;
  let ears: AbortController | undefined;
  let openedAt = 0;
  let over: HTMLElement | undefined;
  let pending = false;
  let pinned = false;
  let blocked = false;
  let pressed = false;
  let since = 0;
  let turns = 0;
  let resting: Timer;
  let closing: Timer;
  let apex: Point = [0, 0];
  let seen: DOMRect | undefined;
  let moves: Animation[] = [];

  const mine = (element: Element): boolean => element.closest(slot("")) === nav;
  const triggerOf = (target: EventTarget | null): HTMLElement | undefined => {
    const trigger = (target as Element).closest<HTMLElement>(slot("-trigger"));
    return trigger && mine(trigger) && trigger.ariaDisabled !== "true" ? trigger : undefined;
  };
  const contentsOf = (trigger: HTMLElement): HTMLElement[] => {
    let contents = owned.get(trigger);
    if (!contents) {
      contents = [...trigger.closest(slot("-item"))!.querySelectorAll<HTMLElement>(slot("-content"))].filter(mine);
      owned.set(trigger, contents);
      for (const content of contents) changes.observe(content, { subtree: true, childList: true, characterData: true, attributeFilter: ["hidden"] });
      viewport.append(...contents);
    }
    return contents;
  };
  const isOpen = (): boolean => positioner.matches(":popover-open");
  const tabbable = (within: Element): HTMLElement[] =>
    [...within.querySelectorAll<HTMLElement>(stops)].filter(
      (element) => element.tabIndex >= 0 && !element.closest("[inert],:disabled") && element.checkVisibility(),
    );

  const morph = (from: DOMRect | undefined): void => {
    for (const move of moves) move.cancel();
    moves = [];
    const { offsetWidth: width, offsetHeight: height } = popup;
    const { transitionDuration, transitionTimingFunction: easing } = getComputedStyle(popup);
    const timing = { duration: Number.parseFloat(transitionDuration) * 1000, easing };
    if (!from || !timing.duration) return;
    if (from.width !== width || from.height !== height)
      moves.push(popup.animate({ width: [`${from.width}px`, `${width}px`], height: [`${from.height}px`, `${height}px`] }, timing));
    const { x, y } = positioner.getBoundingClientRect();
    if (from.x !== x || from.y !== y) moves.push(positioner.animate({ transform: [`translate(${from.x - x}px, ${from.y - y}px)`, "none"] }, timing));
  };
  const changes = new MutationObserver(() => active && morph(seen));
  const sizes = new ResizeObserver(() => (seen = positioner.getBoundingClientRect()));

  const still = (element: HTMLElement): Promise<unknown> => {
    const left = element
      .getAnimations()
      .map((animation) => ({ animation, time: Number(animation.effect!.getComputedTiming().endTime) - Number(animation.currentTime ?? 0) }));
    const finite = left.filter(({ time }) => time < Infinity);
    const longest = new Promise((settle) => setTimeout(settle, Math.max(0, ...finite.map(({ time }) => time)) + 100));
    return Promise.race([Promise.allSettled(finite.map(({ animation }) => animation.finished)), longest]);
  };
  const leave = (element: HTMLElement, done: () => void): void => {
    element.dataset.endingStyle = "";
    void still(element).then(() => {
      if (!("endingStyle" in element.dataset)) return;
      done();
      changes.takeRecords();
    });
  };
  const hide = (content: HTMLElement): void => {
    content.hidden = true;
    content.style.position = "";
    delete content.dataset.endingStyle;
  };
  const free = (): void => {
    if (!blocked) return;
    blocked = false;
    nav.querySelector<HTMLElement>(slot("-list"))!.style.pointerEvents = "";
    if (over) over.style.pointerEvents = "";
    if (active) active.style.pointerEvents = "";
  };
  const block = (): void => {
    free();
    if (!active) return;
    blocked = true;
    nav.querySelector<HTMLElement>(slot("-list"))!.style.pointerEvents = "none";
    active.style.pointerEvents = "auto";
  };
  const express = (trigger: HTMLElement | undefined, open: boolean): void => {
    if (!trigger) return;
    trigger.ariaExpanded = `${open}`;
    if (open) trigger.setAttribute("aria-controls", popup.id);
    else trigger.removeAttribute("aria-controls");
    trigger.closest(slot("-item"))!.querySelector(slot("-indicator"))?.toggleAttribute("data-popup-open", open);
  };

  const complete = (open: boolean): void => void nav.dispatchEvent(new CustomEvent("navigationmenucomplete", { detail: open }));

  const apply = (first = false, back = true): void => {
    const next = [...nav.querySelectorAll<HTMLElement>(slot("-trigger"))].find((trigger) => mine(trigger) && trigger.dataset.value === nav.dataset.value);
    if (next === active) return;
    const last = active;
    if (next) {
      attend();
      openedAt = new Event("").timeStamp;
    }
    const contents = next ? contentsOf(next) : [];
    const from = isOpen() ? positioner.getBoundingClientRect() : undefined;
    const shown = [...viewport.children].filter(
      (content): content is HTMLElement => !(content as HTMLElement).hidden && !contents.includes(content as HTMLElement),
    );
    clearTimeout(closing);
    closing = undefined;
    free();
    active = next;
    express(last, false);
    express(next, true);

    if (!next || contents.length === 0) {
      pinned = false;
      if (back && last && (document.activeElement === document.body || positioner.contains(document.activeElement))) last.focus({ preventScroll: true });
      if (!nav.matches(":hover")) rest();
      positioner.inert = true;
      for (const content of shown) {
        delete content.dataset.activationDirection;
        content.dataset.endingStyle = "";
      }
      leave(popup, () => {
        positioner.hidePopover();
        for (const content of shown) if ("endingStyle" in content.dataset) hide(content);
        complete(false);
      });
      return;
    }

    let direction: string | undefined;
    if (last) {
      const [a, b] = [last.getBoundingClientRect(), next.getBoundingClientRect()];
      direction = vertical ? (b.top > a.top ? "down" : "up") : b.left > a.left ? "right" : "left";
    }
    for (const trigger of owned.keys()) trigger.style.removeProperty("--a-open");
    next.style.setProperty("--a-open", `--${popup.id}`);
    positioner.inert = false;
    const fresh = last && from && !("endingStyle" in popup.dataset) ? contents : [popup, ...contents];
    for (const element of fresh) {
      delete element.dataset.endingStyle;
      if (!first) element.dataset.startingStyle = "";
    }
    for (const content of [...contents, ...shown]) {
      if (direction) content.dataset.activationDirection = direction;
      else delete content.dataset.activationDirection;
    }
    for (const content of contents) {
      content.hidden = content.inert = false;
      content.style.position = "";
    }
    for (const content of shown) {
      content.style.position = "absolute";
      content.style.top = content.style.left = "0";
      content.inert = !content.contains(document.activeElement);
    }
    if (!from) positioner.showPopover();
    void popup.offsetWidth;
    for (const element of fresh) delete element.dataset.startingStyle;
    for (const content of shown) leave(content, () => hide(content));
    reflect(positioner, true, next);
    morph(from);
    changes.takeRecords();
    if (first || !fresh.includes(popup)) return;
    const turn = ++turns;
    void still(popup).then(() => turn === turns && active && complete(true));
  };
  const ask = (trigger: HTMLElement | undefined, event: Event, back = false): boolean => {
    const value = trigger?.dataset.value;
    if (value === nav.dataset.value) return true;
    const change: NavigationMenuChange = new CustomEvent("navigationmenuchange", {
      cancelable: true,
      detail: { value: value === undefined ? null : JSON.parse(value), event },
    });
    if (!nav.dispatchEvent(change)) return false;
    if (!controlled) {
      if (value === undefined) delete nav.dataset.value;
      else nav.dataset.value = value;
    }
    apply(false, back);
    return active === trigger;
  };

  const arrive = (trigger: HTMLElement, event: Event): void => {
    pending = false;
    if (!ask(trigger, event)) return;
    pinned = false;
    since = performance.now();
    block();
  };
  const depart = (event: Event, again = false): void => {
    if (!active || pinned || (closing && !again)) return;
    clearTimeout(closing);
    closing = setTimeout(() => {
      closing = undefined;
      free();
      ask(undefined, event);
    }, closeDelay);
  };
  const heading = (point: Point): boolean => {
    const from = active!.getBoundingClientRect();
    const to = positioner.getBoundingClientRect();
    const near: readonly [Point, Point] =
      to.top >= from.bottom
        ? [
            [to.left, to.top],
            [to.right, to.top],
          ]
        : to.bottom <= from.top
          ? [
              [to.left, to.bottom],
              [to.right, to.bottom],
            ]
          : to.left >= from.right
            ? [
                [to.left, to.top],
                [to.left, to.bottom],
              ]
            : [
                [to.right, to.top],
                [to.right, to.bottom],
              ];
    return inside(point, apex, ...near);
  };

  const listen = <Name extends keyof HTMLElementEventMap>(to: EventTarget, name: Name, run: (event: HTMLElementEventMap[Name]) => void): void =>
    to.addEventListener(name, run as EventListener, stop);

  const rest = (target?: EventTarget | null): boolean => {
    if (active || (target && nav.contains(target as Node))) return false;
    clearTimeout(resting);
    over = undefined;
    pressed = false;
    ears?.abort();
    ears = undefined;
    return true;
  };
  const attend = (): void => {
    if (ears) return;
    ears = new AbortController();
    const { signal } = ears;
    const hear = <Name extends keyof HTMLElementEventMap>(to: EventTarget, name: Name, run: (event: HTMLElementEventMap[Name]) => void): void =>
      to.addEventListener(name, run as EventListener, { signal });
    hear(document, "pointermove", (event) => {
      if (rest(event.target)) return;
      if (event.pointerType === "touch") return;
      const point: Point = [event.clientX, event.clientY];
      let target = event.target as Element;
      if (blocked && !active!.contains(target)) {
        if (!positioner.contains(target) && heading(point)) {
          over = undefined;
          depart(event, true);
          return;
        }
        free();
        target = document.elementFromPoint(...point) ?? target;
      }
      const trigger = triggerOf(target);
      if (trigger !== over) {
        over = trigger;
        clearTimeout(resting);
        pending = !!trigger && !isOpen();
        if (trigger && trigger === active) block();
        else if (trigger && !pending) arrive(trigger, event);
      }
      if (trigger && pending) {
        clearTimeout(resting);
        resting = setTimeout(() => arrive(trigger, event), delay);
      }
      if (trigger) apex = point;
      if ((trigger && trigger === active) || positioner.contains(target)) {
        clearTimeout(closing);
        closing = undefined;
      } else depart(event);
    });
    hear(document.documentElement, "pointerleave", (event) => {
      over = undefined;
      clearTimeout(resting);
      depart(event);
      rest();
    });
    hear(document, "pointerdown", ({ target }) => {
      if (rest(target)) return;
      clearTimeout(resting);
      free();
      pressed = nav.contains(target as Node);
      if (positioner.contains(target as Node) && (target as Element).closest("[aria-haspopup],[popovertarget],[commandfor]")) pinned = true;
    });
    hear(document, "click", (event) => {
      if (active && !pressed && event.timeStamp > openedAt && !nav.contains(event.target as Node)) ask(undefined, event);
      pressed = false;
    });
    hear(document, "keydown", (event) => {
      if (event.key === "Escape" && !composing(event) && active && !positioner.querySelector(":popover-open,dialog[open]")) ask(undefined, event, true);
    });
  };
  listen(nav, "pointermove", attend);
  listen(nav, "pointerdown", attend);
  listen(nav, "click", (event) => {
    if (event.defaultPrevented && triggerOf(event.target)) return;
    const trigger = triggerOf(event.target);
    if (!trigger) {
      if ((event.target as Element).closest("[data-close-on-click]")) ask(undefined, event, true);
      return;
    }
    clearTimeout(resting);
    pending = false;
    if (trigger === active) {
      if (pinned || event.timeStamp - since >= 500) ask(undefined, event, true);
      else pinned = true;
    } else if (ask(trigger, event)) {
      pinned = true;
      if (!event.detail) tabbable(viewport)[0]?.focus();
    }
  });
  listen(nav, "focusout", (event) => {
    if (!nested && active && event.relatedTarget && !nav.contains(event.relatedTarget as Node)) ask(undefined, event);
  });
  listen(nav, "keydown", (event) => {
    const { key, shiftKey } = event;
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey) return;
    const within = positioner.contains(target);
    const go = (to: HTMLElement | undefined): void => {
      if (!to) return;
      event.preventDefault();
      event.stopPropagation();
      to.focus();
    };

    if (key === "Tab") {
      if (!active || !isOpen()) return;
      const inner = tabbable(viewport);
      const outer = tabbable(nav).filter((element) => !positioner.contains(element));
      const after = outer[outer.indexOf(active) + 1];
      if (within) {
        const to = inner.indexOf(target) + (shiftKey ? -1 : 1);
        go(to < 0 ? active : (inner[to] ?? after));
      } else if (shiftKey ? target === after : target === active) go(inner.at(shiftKey ? -1 : 0));
      else {
        positioner.inert = true;
        setTimeout(() => (positioner.inert = !active));
      }
      return;
    }

    if (event.altKey || shiftKey || !target.matches(items)) return;
    const rtl = isRtl(nav);
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const trigger = triggerOf(target);
    if (!nested && trigger && key === (vertical ? forward : "ArrowDown")) {
      if (ask(trigger, event)) {
        pinned = true;
        go(tabbable(viewport)[0]);
      }
      event.preventDefault();
      return;
    }
    if (nested && !within) return;
    const content = target.closest(slot("-content"));
    const all = [...nav.querySelectorAll<HTMLElement>(items)].filter((item) => item.closest(slot("-content")) === content && item.checkVisibility());
    const at = all.indexOf(target);
    const step = key === forward || key === "ArrowDown" ? 1 : key === back || key === "ArrowUp" ? -1 : 0;
    if (!step || (!within && (vertical ? key === forward || key === back : key === "ArrowDown" || key === "ArrowUp"))) return;
    event.preventDefault();
    go(within ? all[(at + step + all.length) % all.length] : all[at + step]);
  });

  const asked = new MutationObserver(() => apply());
  if (controlled) asked.observe(nav, { attributeFilter: ["data-value"] });
  sizes.observe(positioner);
  apply(true);
  if (active) pinned = true;

  return () => {
    stop.abort();
    ears?.abort();
    asked.disconnect();
    changes.disconnect();
    sizes.disconnect();
    clearTimeout(resting);
    clearTimeout(closing);
  };
};
