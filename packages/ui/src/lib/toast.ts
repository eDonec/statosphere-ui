import { keepOnTop } from "./top-layer.ts";

export interface ToastActionProps {
  children?: string;
  onClick?: (event: MouseEvent) => void;
  disabled?: boolean;
  "aria-label"?: string;
}

export interface ToastOptions<Data = unknown> {
  id?: string;
  title?: string;
  description?: string;
  type?: string;
  timeout?: number;
  priority?: "low" | "high";
  actionProps?: ToastActionProps;
  data?: Data;
  onClose?: () => void;
  onRemove?: () => void;
}

export interface ToastObject<Data = any> extends ToastOptions<Data> {
  id: string;
  updateKey: number;
  transitionStatus?: "starting" | "ending" | undefined;
  limited?: boolean;
  height?: number;
}

export type ToastUpdate<Data = unknown> = Omit<ToastOptions<Data>, "id">;
type Told<Value, Data> = string | ToastUpdate<Data> | ((value: Value) => string | ToastUpdate<Data>);

export interface ToastPromise<Value, Data = unknown> {
  loading: string | ToastUpdate<Data>;
  success: Told<Value, Data>;
  error: Told<any, Data>;
}

export interface ToastManager {
  name: string;
  add<Data>(options: ToastOptions<Data>): string;
  close(id?: string): void;
  update<Data>(id: string, changes: ToastUpdate<Data>): void;
  promise<Value, Data>(work: Promise<Value>, told: ToastPromise<Value, Data>): Promise<Value>;
}

type Room = Pick<ToastManager, "close" | "update"> & { add(options: ToastOptions & { id: string }): void };

const rooms = new Map<string, Set<Room>>();
let count = 0;

export function createToastManager(name: string): ToastManager {
  const each = (run: (room: Room) => void): void => rooms.get(name)?.forEach(run);
  const read = <Value>(told: Told<Value, unknown>, value: Value): ToastUpdate => {
    const said = typeof told === "function" ? told(value) : told;
    return typeof said === "string" ? { description: said } : said;
  };
  const manager: ToastManager = {
    name,
    add(options) {
      const id = options.id || `toast-${++count}`;
      each((room) => room.add({ ...options, id }));
      return id;
    },
    close: (id) => each((room) => room.close(id)),
    update: (id, changes) => each((room) => room.update(id, changes)),
    promise(work, { loading, success, error }) {
      const id = manager.add({ ...read(loading, undefined), type: "loading" });
      const end = (type: string, said: ToastUpdate): void => manager.update(id, { timeout: undefined, ...said, type } as ToastUpdate);
      return work.then(
        (value) => {
          end("success", read(success, value));
          return value;
        },
        (reason) => {
          end("error", read(error, reason));
          throw reason;
        },
      );
    },
  };
  return manager;
}

export const toast = createToastManager("toast");

interface Timer {
  run?: ReturnType<typeof setTimeout> | undefined;
  start: number;
  left: number;
  delay: number;
}

interface Swipe {
  root: HTMLElement;
  pointer: number;
  x: number;
  y: number;
  from: DOMMatrix;
  back: [number, number];
  begun: boolean;
  moved: boolean;
  axis?: "x" | "y" | undefined;
  way?: Way | undefined;
  far: number;
  cancelled: boolean;
  along: [number, number];
}

type Way = "up" | "down" | "left" | "right";

const one = "[data-toast]";
const guard = "[data-toast-guard]";
const controls = "button,a,input,textarea,[role=button],[data-swipe-ignore],[data-base-ui-swipe-ignore]";
const reach = (way: Way, x: number, y: number): number => (way === "up" ? -y : way === "down" ? y : way === "left" ? -x : x);
const damp = (delta: number, free: boolean): number => (free ? delta : Math.sign(delta) * Math.abs(delta) ** 0.5);

export function runToasts(viewport: HTMLElement, name: string, show: (toasts: ToastObject[]) => void): () => void {
  const page = viewport.ownerDocument;
  const stop = new AbortController();
  const timers = new Map<string, Timer>();
  const guards = viewport.querySelectorAll<HTMLElement>(guard);
  const alerts = viewport.querySelector<HTMLElement>("[data-toast-alerts]")!;
  let toasts: ToastObject[] = [];
  let hovering = false;
  let focused = false;
  let away = false;
  let paused = false;
  let leaving = false;
  let touching = false;
  let swipe: Swipe | undefined;
  let before: HTMLElement | null = null;

  const on = <Name extends keyof HTMLElementEventMap>(to: EventTarget, type: Name, run: (event: HTMLElementEventMap[Name]) => void, options: AddEventListenerOptions = {}): void =>
    to.addEventListener(type, run as EventListener, { signal: stop.signal, ...options });
  const elementOf = (id: string): HTMLElement | null => viewport.querySelector(`[data-toast="${CSS.escape(id)}"]`);
  const ending = (item: ToastObject): boolean => item.transitionStatus === "ending";
  const limit = (): number => Number(viewport.dataset.limit);
  const lasting = (item: ToastObject): number => (item.type === "loading" ? 0 : (item.timeout ?? Number(viewport.dataset.timeout)));
  const seen = (element: Element | null): boolean => !!element && element.matches(":focus-visible");
  const giveBack = (): void => before?.focus({ preventScroll: true });

  const paint = (): void => {
    const expanded = hovering || focused;
    let active = 0;
    let offset = 0;
    const loud: ToastObject[] = [];
    viewport.toggleAttribute("data-expanded", expanded);
    viewport.style.setProperty("--toast-frontmost-height", toasts[0]?.height ? `${toasts[0].height}px` : "");
    for (const [at, item] of toasts.entries()) {
      const root = elementOf(item.id);
      const over = ending(item);
      if (!over) item.limited = active >= limit();
      if (item.priority === "high") loud.push(item);
      if (root) {
        const set = (key: string, value: string | number | undefined): void => root.style.setProperty(`--toast-${key}`, value === undefined ? "" : `${value}`);
        const high = item.priority === "high";
        root.role = high ? "alertdialog" : "dialog";
        root.ariaHidden = high && !focused ? "true" : null;
        root.inert = !!item.limited;
        set("index", over ? at : active);
        set("offset-y", `${offset}px`);
        for (const axis of ["x", "y"]) if (!root.style.getPropertyValue(`--toast-swipe-movement-${axis}`)) set(`swipe-movement-${axis}`, "0px");
        set("height", item.height ? `${item.height}px` : undefined);
        root.toggleAttribute("data-expanded", expanded);
        root.toggleAttribute("data-limited", !!item.limited);
        root.toggleAttribute("data-starting-style", item.transitionStatus === "starting");
        root.toggleAttribute("data-ending-style", over);
        for (const part of root.querySelectorAll<HTMLElement>("[data-slot^=toast-]")) {
          const slot = part.dataset.slot;
          if (item.type) part.dataset.type = item.type;
          else delete part.dataset.type;
          if (slot === "toast-content") {
            part.toggleAttribute("data-expanded", expanded);
            part.toggleAttribute("data-behind", !over && active > 0);
          } else if (slot === "toast-close") part.ariaHidden = expanded || part === page.activeElement ? "false" : "true";
        }
        for (const [slot, name] of [["title", "aria-labelledby"], ["description", "aria-describedby"]] as const) {
          const part = root.querySelector(`[data-slot=toast-${slot}]`);
          if (part) root.setAttribute(name, (part.id ||= `${item.id}-${slot}`));
          else root.removeAttribute(name);
        }
        if (item.type) root.dataset.type = item.type;
        else delete root.dataset.type;
      }
      offset += item.height ?? 0;
      if (!over) active += 1;
    }
    const said = focused ? "" : loud.map(({ id, title, description }) => [id, title, description].join()).join();
    if (alerts.dataset.toastAlerts !== said) {
      alerts.dataset.toastAlerts = said;
      alerts.replaceChildren(
        ...(focused ? [] : loud).map(({ title, description }) => {
          const alert = page.createElement("div");
          alert.role = "alert";
          alert.ariaAtomic = "true";
          alert.append(
            ...[title, description].map((text) => {
              const line = page.createElement("div");
              line.textContent = text ?? "";
              return line;
            }),
          );
          return alert;
        }),
      );
    }
    for (const edge of guards) edge.tabIndex = before && toasts.length ? 0 : -1;
  };

  const measure = (): void => {
    for (const item of toasts) {
      const root = ending(item) ? null : elementOf(item.id);
      if (!root) continue;
      const { height } = root.style;
      root.style.height = "auto";
      item.height = root.offsetHeight;
      root.style.height = height;
      item.transitionStatus = undefined;
    }
    paint();
  };
  const draw = (next: ToastObject[]): void => {
    toasts = next;
    if (!toasts.length) hovering = focused = false;
    show([...toasts]);
    paint();
    measure();
  };

  const start = (id: string, timer: Timer): void => {
    timer.start = performance.now();
    timer.run = setTimeout(() => {
      forget(id);
      room.close(id);
    }, timer.left);
  };
  const forget = (id: string): void => {
    clearTimeout(timers.get(id)?.run);
    timers.delete(id);
    if (!timers.size) paused = false;
  };
  const pause = (): void => {
    if (paused) return;
    paused = true;
    for (const timer of timers.values()) {
      if (timer.run === undefined) continue;
      clearTimeout(timer.run);
      timer.run = undefined;
      timer.left = Math.max(0, timer.left - (performance.now() - timer.start));
    }
  };
  const resume = (): void => {
    if (!paused || away) return;
    paused = false;
    for (const [id, timer] of timers) {
      timer.left ||= timer.delay;
      start(id, timer);
    }
  };
  const time = (item: ToastObject): void => {
    const delay = lasting(item);
    forget(item.id);
    if (!(delay > 0)) return;
    const timer: Timer = { start: 0, left: delay, delay };
    timers.set(item.id, timer);
    if (!(hovering || focused || away)) return start(item.id, timer);
    pause();
  };

  const settle = (): void => {
    if (!leaving || touching || toasts.some(ending)) return;
    leaving = hovering = false;
    resume();
    paint();
  };
  const remove = (item: ToastObject): void => {
    if (!toasts.includes(item)) return;
    item.onRemove?.();
    draw(toasts.filter((other) => other !== item));
    settle();
  };

  const room: Room = {
    add(options) {
      const old = toasts.find(({ id }) => id === options.id);
      if (old && !ending(old)) {
        const { id, ...changes } = options;
        return change(id, changes, true);
      }
      const item: ToastObject = { ...options, updateKey: 0, transitionStatus: "starting" };
      if (old) draw(toasts.filter((other) => other !== old));
      draw([item, ...toasts]);
      time(item);
    },
    update: (id, changes) => change(id, changes),
    close(id) {
      const closing = toasts.filter((item) => (id === undefined || item.id === id) && !ending(item));
      const focus = viewport.contains(page.activeElement) && seen(page.activeElement);
      for (const item of id === undefined ? toasts : closing) forget(item.id);
      if (!closing.length) return;
      for (const item of closing) {
        item.transitionStatus = "ending";
        item.height = 0;
      }
      if (toasts.every(ending)) hovering = focused = false;
      paint();
      for (const item of closing) {
        item.onClose?.();
        requestAnimationFrame(() => void Promise.allSettled((elementOf(item.id)?.getAnimations() ?? []).map((animation) => animation.finished)).then(() => remove(item)));
      }
      if (!focus) return;
      const at = toasts.indexOf(closing[0]!);
      const next = id === undefined ? undefined : [...toasts.slice(at + 1), ...toasts.slice(0, at).reverse()].find((item) => !ending(item));
      if (next) elementOf(next.id)?.focus();
      else giveBack();
    },
  };
  const change = (id: string, changes: ToastUpdate & { transitionStatus?: unknown }, again = false): void => {
    const old = toasts.find((item) => item.id === id);
    if (!old || ending(old)) return;
    const { transitionStatus: _, ...rest } = changes;
    const next: ToastObject = { ...old, ...rest, updateKey: old.updateKey + 1 };
    draw(toasts.map((item) => (item === old ? next : item)));
    if (again || "timeout" in changes || !timers.has(id) || lasting(old) !== lasting(next)) time(next);
  };

  const hover = (): void => {
    pause();
    leaving = false;
    if (hovering) return;
    hovering = true;
    paint();
  };
  const focus = ({ target }: Event): void => {
    if ((target as Element).matches(guard)) return;
    if (focused || !seen(page.activeElement)) return paint();
    focused = true;
    pause();
    paint();
  };

  on(viewport, "mouseenter", hover);
  on(viewport, "mousemove", hover);
  on(viewport, "mouseleave", () => {
    leaving = true;
    settle();
  });
  on(viewport, "focusin", focus);
  on(viewport, "focusout", ({ relatedTarget }) => {
    if (!focused || viewport.contains(relatedTarget as Node | null)) return;
    focused = false;
    resume();
    paint();
  });
  on(viewport, "keydown", (event) => {
    if (event.key === "Tab" && event.shiftKey && event.target === viewport) {
      event.preventDefault();
      giveBack();
      resume();
    }
    const root = (event.target as Element).closest<HTMLElement>(one);
    if (event.key !== "Escape" || !root) return;
    event.preventDefault();
    room.close(root.dataset.toast);
  });
  on(viewport, "click", (event) => {
    focus(event);
    const root = (event.target as Element).closest("[data-slot=toast-close]")?.closest<HTMLElement>(one);
    if (root && !event.defaultPrevented) room.close(root.dataset.toast);
  });
  for (const edge of guards)
    on(edge, "focus", ({ relatedTarget }) => {
      const first = relatedTarget === viewport ? toasts.find((item) => !ending(item) && !item.limited) : undefined;
      if (first) elementOf(first.id)?.focus();
      else giveBack();
    });
  on(window, "keydown", (event) => {
    if (event.key !== "F6" || !toasts.length || event.target === viewport) return;
    event.preventDefault();
    before = page.activeElement as HTMLElement | null;
    viewport.focus({ preventScroll: true });
    pause();
    focused = true;
    paint();
  });
  on(window, "blur", ({ target }) => {
    if (target !== window || !toasts.length) return;
    pause();
    away = true;
  }, { capture: true });
  on(window, "focus", ({ target, relatedTarget }) => {
    if (relatedTarget || !away) return;
    away = false;
    if (target === window || !viewport.contains(target as Node) || !seen(page.activeElement)) resume();
  }, { capture: true });
  on(page, "pointerdown", ({ pointerType, target }) => {
    if (pointerType !== "touch" || viewport.contains(target as Node) || !toasts.length) return;
    hovering = focused = false;
    resume();
    paint();
  }, { capture: true });

  const ways = (root: HTMLElement): readonly string[] => (root.dataset.swipe ?? `down ${getComputedStyle(root).direction === "rtl" ? "left" : "right"}`).split(" ");
  const move = (x: number, y: number): void => {
    const { style } = swipe!.root;
    swipe!.along = [x, y];
    style.setProperty("--toast-swipe-movement-x", `${x}px`);
    style.setProperty("--toast-swipe-movement-y", `${y}px`);
  };
  const face = (way: Way | undefined): void => {
    if (way) swipe!.root.dataset.swipeDirection = way;
    else delete swipe!.root.dataset.swipeDirection;
  };
  const end = (event: PointerEvent): void => {
    if (swipe && swipe.pointer === event.pointerId) {
      const { root, along, cancelled } = swipe;
      const way = event.type === "pointercancel" || cancelled ? undefined : (ways(root) as Way[]).find((one) => reach(one, ...along) > 40);
      root.toggleAttribute("data-swiping", false);
      root.style.transition = root.style.transform = "";
      if (!way) move(0, 0);
      face(way);
      swipe = undefined;
      if (way) room.close(root.dataset.toast);
    }
    if (event.pointerType !== "touch" || !touching) return;
    touching = false;
    settle();
  };
  on(viewport, "pointerdown", (event) => {
    if (event.button) return;
    const target = event.target as Element;
    const root = target.closest<HTMLElement>(one);
    if (event.pointerType === "touch") {
      touching = true;
      pause();
    }
    if (!root || root.dataset.swipe === "" || target.closest(controls)) return;
    const { clientX: x, clientY: y } = event;
    swipe = { root, pointer: event.pointerId, x, y, from: new DOMMatrix(getComputedStyle(root).transform), back: [x, y], begun: false, moved: false, far: 0, cancelled: false, along: [0, 0] };
    hovering = true;
    move(0, 0);
    root.toggleAttribute("data-swiping", true);
    root.setPointerCapture(event.pointerId);
    paint();
  });
  on(viewport, "pointermove", (event) => {
    if (!swipe || event.pointerId !== swipe.pointer) return;
    event.preventDefault();
    const { clientX, clientY, movementX, movementY } = event;
    const { root, back, from } = swipe;
    if (!swipe.begun) Object.assign(swipe, { begun: true, x: clientX, y: clientY });
    if (movementX * (clientX - back[0]) < 0) back[0] = clientX;
    if (movementY * (clientY - back[1]) < 0) back[1] = clientY;
    const [x, y] = [clientX - swipe.x, clientY - swipe.y];
    const all = ways(root);
    const flat = all.includes("left") || all.includes("right");
    const tall = all.includes("up") || all.includes("down");
    if (!swipe.moved && Math.hypot(x, y) >= 1) {
      swipe.moved = true;
      if (flat && tall) swipe.axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
    }
    if (!swipe.way) {
      const across = swipe.axis ? swipe.axis === "x" : Math.abs(x) >= Math.abs(y);
      const way = across ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up";
      if ((x || y) && all.includes(way)) {
        swipe.way = way;
        swipe.far = reach(way, x, y);
        face(way);
      }
    } else {
      const now = reach(swipe.way, clientX - back[0], clientY - back[1]);
      if (now > 40) swipe.cancelled = false;
      else if (!(all.includes("left") && all.includes("right")) && !(all.includes("up") && all.includes("down")) && swipe.far - now >= 10) swipe.cancelled = true;
    }
    move(
      flat && swipe.axis !== "y" ? damp(x, all.includes(x > 0 ? "right" : "left")) : 0,
      tall && swipe.axis !== "x" ? damp(y, all.includes(y > 0 ? "down" : "up")) : 0,
    );
    root.style.transition = "none";
    root.style.transform = `translateX(${from.e + swipe.along[0]}px) translateY(${from.f + swipe.along[1]}px) scale(${Math.hypot(from.a, from.b)})`;
  });
  on(page, "pointerup", end);
  on(page, "pointercancel", end);
  on(viewport, "touchmove", (event) => {
    if (swipe && event.cancelable) event.preventDefault();
  }, { passive: false });

  const changes = new MutationObserver((records) => {
    if (!records.some(({ type, target }) => type === "attributes" || (target instanceof Element ? target : target.parentElement)?.closest(one))) return;
    paint();
    measure();
  });
  changes.observe(viewport, { childList: true, characterData: true, subtree: true, attributeFilter: ["data-limit", "data-toast"] });
  const width = new ResizeObserver(measure);
  width.observe(viewport);
  keepOnTop(viewport, () => toasts.length > 0, paint, stop.signal);
  rooms.set(name, (rooms.get(name) ?? new Set()).add(room));

  return () => {
    rooms.get(name)!.delete(room);
    stop.abort();
    for (const observer of [changes, width]) observer.disconnect();
    for (const { run } of timers.values()) clearTimeout(run);
  };
}
