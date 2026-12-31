import { whileOpen } from "./while-open";

export interface DrawerOptions {
  points?: readonly (number | string)[];
  start?: number | string | null;
  step?: boolean;
}

interface Swipe {
  x: number;
  y: number;
  lead: number;
  along: number;
  time: number;
  moved: boolean;
  toward: boolean;
  last: number;
  velocity: number;
}

interface Hold {
  x: number;
  y: number;
  scroller: HTMLElement | undefined;
  crossable: boolean;
  allowed: boolean;
  crossed: boolean;
}

const popups = "[data-slot=drawer-popup]";
const ignored = "[data-base-ui-swipe-ignore]";
const controls = `button,a,input,select,textarea,label,[role=button],[data-slot=drawer-content],${ignored}`;

const clamp = (value: number, low: number, high: number): number => Math.min(Math.max(value, low), high);

export default (popup: HTMLElement, { points = [], start = points[0], step }: DrawerOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  const viewport = popup.parentElement!;
  const dialog = viewport.parentElement as HTMLDialogElement;
  const overlay = viewport.nextElementSibling as HTMLElement | null;
  const parents: HTMLElement[] = [];
  for (let at = dialog.parentElement?.closest<HTMLElement>(popups); at; at = at.parentElement!.closest<HTMLElement>(popups)) parents.push(at);

  let open = false;
  let height = 0;
  let active: number | string | null | undefined = start;
  let offset = 0;
  let swipe: Swipe | undefined;
  let waiting = false;
  let pen = false;
  let hold: Hold | undefined;

  const direction = (): string => popup.dataset.swipeDirection!;
  const upright = (): boolean => direction() === "down" || direction() === "up";
  const sign = (): number => (direction() === "down" || direction() === "right" ? 1 : -1);
  const snaps = (): boolean => points.length > 0 && upright();
  const size = (): number => (upright() ? popup.offsetHeight : popup.offsetWidth);
  const busy = (element = popup): boolean => "nestedDrawerOpen" in element.dataset;
  const put = (element: HTMLElement | null, name: string, value: number | string): void => element?.style.setProperty(`--drawer-${name}`, `${value}`);
  const flag = (elements: readonly (HTMLElement | null)[], name: string, on: boolean): void => {
    for (const element of elements) element?.toggleAttribute(`data-${name}`, on);
  };

  const heightOf = (point: number | string): number => {
    if (typeof point === "number") return point > 1 ? point : point * viewport.offsetHeight;
    const [, value, unit] = /^([\d.]+)(px|rem)$/.exec(point.trim()) ?? [];
    return Number(value) * (unit === "rem" ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1);
  };
  const places = (): { point: number | string; offset: number }[] => {
    const all = points
      .map((point) => ({ point, offset: height - clamp(heightOf(point), 0, Math.min(height, viewport.offsetHeight)) }))
      .filter((place) => !Number.isNaN(place.offset));
    return all.filter((place, index) => !all.some((later, at) => at > index && Math.abs(later.offset - place.offset) <= 1));
  };
  const nearest = <Place extends { offset: number }>(all: readonly Place[], to: number): Place | undefined =>
    all.reduce<Place | undefined>((best, place) => (best && Math.abs(best.offset - to) <= Math.abs(place.offset - to) ? best : place), undefined);

  const progress = (along: number): void => {
    let value = Math.max(0, along) / size();
    if (snaps()) {
      const [first, second] = places()
        .map((place) => place.offset)
        .sort((a, b) => a - b);
      if (second !== undefined) value = (clamp(offset + along, 0, height) - first!) / (second - first!);
    }
    value = clamp(value || 0, 0, 1);
    if (parents.length === 0) put(overlay, "swipe-progress", value);
    else for (const parent of parents) put(parent, "swipe-progress", swipe ? value : 0);
    if (value === 0) flag(parents, "nested-drawer-swiping", false);
  };

  const settle = (): void => {
    if (!snaps() || !height) return;
    const all = places();
    const place = all.find(({ point }) => point === active) ?? (active == null ? undefined : nearest(all, height - heightOf(active)));
    offset = place?.offset ?? 0;
    put(popup, "snap-point-offset", `${offset * sign()}px`);
    flag([popup], "expanded", active === 1);
    progress(0);
  };

  const wish = (): number | string | null | undefined => (popup.dataset.snap === undefined ? undefined : (JSON.parse(popup.dataset.snap) as number | string | null));
  const pick = (point: number | string | null | undefined): void => {
    if (point === active) return;
    const agreed = popup.dispatchEvent(new CustomEvent("snap", { detail: point ?? null, cancelable: true }));
    if (popup.dataset.snap !== undefined) active = wish();
    else if (agreed) active = point;
  };

  const measure = (): void => {
    if (!open || busy() || popup.style.getPropertyValue("--drawer-height")) return;
    height = popup.offsetHeight;
    settle();
    if (height) for (const parent of parents) put(parent, "frontmost-height", `${height}px`);
  };

  const rest = (): void => {
    put(popup, `swipe-movement-${upright() ? "y" : "x"}`, "0px");
    put(popup, "swipe-strength", 1);
    flag([popup, overlay], "swipe-dismiss", false);
  };

  const release = (): void => {
    swipe = hold = undefined;
    waiting = false;
    flag([popup, overlay], "swiping", false);
    flag(parents, "nested-drawer-swiping", false);
  };

  const turn = (next: boolean): void => {
    if (next === open) return;
    open = next;
    release();
    if (open) {
      active = wish() ?? start;
      rest();
    } else pick(start);
    const scaled = [...(open ? [popup] : []), ...parents].find((drawer) => "scaleBackground" in drawer.closest("dialog")!.dataset);
    if (scaled) document.body.dataset.behind = scaled.dataset.swipeDirection;
    else delete document.body.dataset.behind;
    for (const parent of parents) {
      const count = Number(parent.style.getPropertyValue("--nested-drawers")) + (open ? 1 : -1);
      if (open && !parent.style.getPropertyValue("--drawer-height")) put(parent, "height", `${parent.offsetHeight}px`);
      parent.style.setProperty("--nested-drawers", `${count}`);
      flag([parent], "nested-drawer-open", count > 0);
      if (open) continue;
      put(parent, "swipe-progress", 0);
      put(parent, "frontmost-height", parents[0]!.style.getPropertyValue("--drawer-height"));
      void Promise.allSettled(parent.getAnimations().map((animation) => animation.finished)).then(() => busy(parent) || parent.style.removeProperty("--drawer-height"));
    }
    measure();
  };

  const begin = (x: number, y: number, time: number): void => {
    const now = new DOMMatrixReadOnly(getComputedStyle(popup).transform);
    const selection = getSelection();
    if (selection && popup.contains(selection.anchorNode)) selection.removeAllRanges();
    swipe = { x, y, lead: ((upright() ? now.m42 : now.m41) || 0) * sign() - offset, along: 0, time, moved: false, toward: false, last: time, velocity: 0 };
    waiting = false;
    flag([popup, overlay], "swiping", true);
  };

  const drag = (x: number, y: number, time: number): void => {
    if (!swipe) return;
    if (!swipe.moved) {
      swipe.moved = true;
      swipe.time = time;
    }
    const [main, cross] = upright() ? [y - swipe.y, x - swipe.x] : [x - swipe.x, y - swipe.y];
    let along = main * sign();
    swipe.toward ||= along > Math.abs(cross);
    if (along < 0 && !snaps()) along = -Math.sqrt(-along);
    if (time > swipe.last) swipe.velocity = (along - swipe.along) / Math.max(time - swipe.last, 16);
    swipe.last = time;
    swipe.along = along;
    const next = offset + along;
    put(popup, `swipe-movement-${upright() ? "y" : "x"}`, `${((next < 0 && snaps() ? -Math.sqrt(-next) - offset : along) + swipe.lead) * sign()}px`);
    progress(along);
    if (along >= 10) flag(parents, "nested-drawer-swiping", true);
  };

  const dismiss = (velocity: number, along: number): void => {
    const left = size() - offset - along;
    const kept = active;
    if (velocity > 0.2 && left > 0) put(popup, "swipe-strength", 0.1 + ((clamp(left / Math.min(velocity, 4), 80, 360) - 80) / 280) * 0.9);
    flag([popup, overlay], "swipe-dismiss", true);
    if (dialog.popover) dialog.hidePopover();
    else if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.close();
    requestAnimationFrame(() => {
      if (!open) return;
      active = kept;
      rest();
      settle();
    });
  };

  const end = (time: number): void => {
    if (!swipe) return release();
    const { along, toward } = swipe;
    const average = along / Math.max(time - swipe.time, 50);
    const latest = time - swipe.last <= 80 ? swipe.velocity : 0;
    release();
    if (!snaps()) {
      if (along > Math.max(size() / 2, 10) || (toward && average >= 0.5)) return dismiss(latest || average, along);
      rest();
      return progress(0);
    }
    const way = Math.sign(along);
    const velocity = Math.abs(along) >= 10 && latest * way < 0 ? average : latest;
    const fast = Math.abs(velocity) >= 0.5;
    const shut = { point: null, offset: height };
    const all = places().sort((a, b) => a.offset - b.offset);
    let to = clamp(offset + along, 0, height);
    if (step) {
      const at = all.indexOf(nearest(all, offset)!);
      const beside = all[at + way];
      if (fast && velocity * way > 0) {
        if (!beside && way > 0) return dismiss(velocity, along);
        if (beside && (beside.offset - to) * way > 0) to = beside.offset;
      }
    } else {
      if (velocity >= 0.5 && along > 0) return dismiss(velocity, along);
      if (fast) to = clamp(to + clamp(velocity, -4, 4) * 300, 0, height);
    }
    const place = nearest([...all, shut], to)!;
    if (place.point === null) return dismiss(velocity || average, along);
    pick(place.point);
    rest();
    settle();
  };

  const on = <Name extends keyof HTMLElementEventMap>(name: Name, run: (event: HTMLElementEventMap[Name]) => void, options: AddEventListenerOptions = {}): void =>
    dialog.addEventListener(name, (event) => (event.target as Element).closest("dialog,[popover]") === dialog && run(event), { signal, ...options });
  const scrolls = (from: Element, down: boolean): HTMLElement | undefined => {
    for (let at: Element | null = from; at && at !== dialog; at = at.parentElement) {
      const style = getComputedStyle(at);
      if (/auto|scroll/.test(down ? style.overflowY : style.overflowX) && (down ? at.scrollHeight > at.clientHeight : at.scrollWidth > at.clientWidth)) return at as HTMLElement;
    }
  };
  const inside = (at: Element, selector: string): boolean => {
    const hit = at.closest(selector);
    return !!hit && popup.contains(hit);
  };
  const over = (x: number, y: number): Element | null => {
    const at = document.elementFromPoint(x, y);
    return popup.contains(at) && at!.closest("dialog") === dialog ? at : null;
  };
  const grab = (event: PointerEvent): boolean => {
    const at = over(event.clientX, event.clientY);
    if (!at || inside(at, controls) || scrolls(at, upright())) return false;
    begin(event.clientX, event.clientY, event.timeStamp);
    popup.setPointerCapture(event.pointerId);
    return true;
  };

  on("pointerdown", (event) => {
    pen = event.pointerType === "pen";
    if (event.pointerType === "touch" || event.button || !open || busy() || event.defaultPrevented) return;
    if (inside(event.target as Element, `[data-slot=drawer-content],${ignored}`)) return;
    waiting = !grab(event);
  });
  on("pointermove", (event) => {
    if (event.pointerType === "touch" || !(swipe || waiting)) return;
    if (event.buttons && !(event.buttons & 1)) {
      release();
      rest();
      return progress(0);
    }
    if (!swipe && (!event.buttons || !grab(event))) return;
    event.preventDefault();
    drag(event.clientX, event.clientY, event.timeStamp);
    if (!event.buttons) end(event.timeStamp);
  });
  for (const name of ["pointerup", "pointercancel"] as const) on(name, (event) => event.pointerType !== "touch" && end(event.timeStamp));

  const selecting = (): boolean => {
    const field = document.activeElement as HTMLInputElement | null;
    if (field && popup.contains(field) && field.matches("input,textarea") && field.selectionStart !== field.selectionEnd) return true;
    const selection = getSelection();
    return !!selection && !selection.isCollapsed && selection.containsNode(popup, true);
  };
  const edge = (scroller: HTMLElement): boolean => {
    const [at, most] = upright() ? [scroller.scrollTop, scroller.scrollHeight - scroller.clientHeight] : [scroller.scrollLeft, scroller.scrollWidth - scroller.clientWidth];
    return sign() > 0 ? at <= 0 : at >= most - 1;
  };

  on(
    "touchstart",
    (event) => {
      const target = event.target as Element;
      const touch = event.touches[0];
      if (swipe || pen || !touch || !open || busy() || target.matches("input[type=range]") || inside(target, ignored)) return;
      const scroller = scrolls(target, upright());
      hold = { x: touch.clientX, y: touch.clientY, scroller, crossable: !!scrolls(target, !upright()), allowed: !scroller, crossed: false };
    },
    { passive: true },
  );
  on(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (!hold || !touch || event.touches.length > 1 || busy() || selecting()) return;
      const { clientX: x, clientY: y } = touch;
      const [main, cross] = upright() ? [y - hold.y, x - hold.x] : [x - hold.x, y - hold.y];
      if (hold.crossable && !swipe && Math.abs(cross) >= 6 && Math.abs(cross) > Math.abs(main) + 2) hold.crossed = true;
      if (hold.crossed) return;
      if (!hold.allowed) hold.allowed = event.cancelable && main * sign() > 0 && edge(hold.scroller!);
      if (!hold.allowed) return;
      if (event.cancelable) event.preventDefault();
      if (!swipe) {
        if (!over(x, y)) return;
        if (hold.scroller) begin(hold.x, hold.y, event.timeStamp);
        else begin(x, y, event.timeStamp);
      }
      drag(x, y, event.timeStamp);
    },
    { passive: false },
  );
  for (const name of ["touchend", "touchcancel"] as const) on(name, (event) => hold && end(event.timeStamp));

  popup.addEventListener(
    "follow",
    () => {
      if (!open) return;
      active = wish() ?? start;
      settle();
    },
    { signal },
  );
  on("beforetoggle", (event) => event.target === dialog && turn((event as ToggleEvent).newState === "open"));
  const sizes = new ResizeObserver(measure);
  sizes.observe(popup);
  sizes.observe(viewport);
  turn(dialog.matches("[open],:popover-open"));
  whileOpen(dialog, signal, (signal) => signal.addEventListener("abort", () => dialog.isConnected || turn(false)));

  return () => {
    stop.abort();
    sizes.disconnect();
    if (open) turn(false);
  };
};
