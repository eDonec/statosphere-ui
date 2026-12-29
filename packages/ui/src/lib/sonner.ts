import { styleText } from "./style.ts";
import { keepOnTop } from "./top-layer.ts";

export type SonnerPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
export type SonnerType = "normal" | "action" | "success" | "info" | "warning" | "error" | "loading" | "default";
export type SonnerSwipe = "top" | "right" | "bottom" | "left";
export type SonnerContent = string | number | Node | null | undefined | (() => string | number | Node);
export type SonnerClassNames = Partial<
  Record<SonnerType | "toast" | "title" | "description" | "loader" | "closeButton" | "cancelButton" | "actionButton" | "content" | "icon", string>
>;

export interface SonnerAction {
  label: string;
  onClick?: (event: MouseEvent) => void;
}

export interface SonnerOptions {
  id?: number | string;
  toasterId?: string;
  icon?: Node | null;
  richColors?: boolean;
  invert?: boolean;
  closeButton?: boolean;
  dismissible?: boolean;
  description?: SonnerContent;
  duration?: number;
  action?: SonnerAction | Node;
  cancel?: SonnerAction | Node;
  onDismiss?: (toast: SonnerToast) => void;
  onAutoClose?: (toast: SonnerToast) => void;
  cancelButtonStyle?: JSX.Style;
  actionButtonStyle?: JSX.Style;
  style?: JSX.Style;
  unstyled?: boolean;
  class?: string;
  classNames?: SonnerClassNames;
  descriptionClass?: string;
  position?: SonnerPosition;
  testId?: string;
}

export interface SonnerToast extends SonnerOptions {
  id: number | string;
  title?: SonnerContent;
  type?: SonnerType | undefined;
  jsx?: Node;
  promise?: boolean;
}

type Said = SonnerContent | (SonnerOptions & { message: SonnerContent });
type Told<Value> = Said | ((value: Value) => Said | Promise<Said>);

export interface SonnerPromise<Value> extends Omit<SonnerOptions, "description"> {
  loading?: SonnerContent;
  success?: Told<Value>;
  error?: Told<any>;
  description?: SonnerContent | ((value: any) => SonnerContent | Promise<SonnerContent>);
  finally?: () => void | Promise<void>;
}

export interface SonnerSettings {
  id: string;
  position: SonnerPosition;
  hotkey: readonly string[];
  expand: boolean;
  richColors: boolean;
  invert: boolean;
  closeButton: boolean;
  duration: number;
  visibleToasts: number;
  gap: number;
  theme: "light" | "dark" | "system" | "auto";
  dir: "ltr" | "rtl" | "auto";
  swipeDirections: readonly SonnerSwipe[] | null;
  look: SonnerLook | null;
}

export interface SonnerLook {
  class?: string;
  descriptionClass?: string;
  style?: JSX.Style;
  cancelButtonStyle?: JSX.Style;
  actionButtonStyle?: JSX.Style;
  unstyled?: boolean;
  classNames?: SonnerClassNames;
  duration?: number;
  closeButton?: boolean;
  closeButtonAriaLabel?: string;
}

export interface SonnerRow extends Omit<SonnerToast, "style" | "cancelButtonStyle" | "actionButtonStyle"> {
  style: string;
  cancelButtonStyle: string;
  actionButtonStyle: string;
  root: string;
  parts: Record<"title" | "description" | "loader" | "closeButton" | "cancelButton" | "actionButton" | "content" | "icon", string>;
  close: boolean;
  label: string;
  pictured: boolean;
  rich: boolean;
  act?: SonnerAction | undefined;
  give?: SonnerAction | undefined;
}

export interface SonnerPlace {
  position: SonnerPosition;
  y: string;
  x: string;
  dir: string;
  theme: string;
  rows: SonnerRow[];
}

interface Room {
  add(toast: SonnerToast): void;
  dismiss(id: number | string): void;
}

const rooms = new Set<Room>();
const history = new Map<number | string, SonnerToast>();
const over = new Set<number | string>();
let count = 1;

function create({ message, ...options }: SonnerOptions & { message?: SonnerContent; type?: SonnerType; jsx?: Node; promise?: boolean }): number | string {
  const id = options.id === undefined || options.id === "" ? count++ : options.id;
  const next: SonnerToast = { ...history.get(id), ...options, title: message, id };
  over.delete(id);
  history.set(id, next);
  for (const room of rooms) room.add(next);
  return id;
}

const typed =
  (type: SonnerType) =>
  (message: SonnerContent, options?: SonnerOptions): number | string =>
    create({ ...options, message, type });

function dismiss(id?: number | string): number | string | undefined {
  for (const one of id === undefined ? history.keys() : [id]) {
    over.add(one);
    for (const room of rooms) room.dismiss(one);
  }
  return id;
}

const failed = (value: unknown): value is Response => typeof value === "object" && value !== null && "ok" in value && value.ok === false && "status" in value && typeof value.status === "number";
const extended = (said: Said): said is SonnerOptions & { message: SonnerContent } => typeof said === "object" && said !== null && !(said instanceof Node);

function promise<Value>(work: Promise<Value> | (() => Promise<Value>), told: SonnerPromise<Value> = {}): { unwrap(): Promise<Value> } {
  const { loading, success, error, description, finally: last, ...options } = told;
  let id: number | string | undefined;
  if (loading !== undefined)
    id = create({ ...options, promise: true, type: "loading", message: loading, description: typeof description === "function" ? undefined : description });
  const running = Promise.resolve(typeof work === "function" ? work() : work);
  const tell = async (type: SonnerType, what: Told<any>, value: unknown): Promise<void> => {
    const said = typeof what === "function" ? await what(value) : what;
    const more = typeof description === "function" ? await description(value) : description;
    create({ ...(id === undefined ? options : {}), ...(id === undefined ? {} : { id }), type, description: more as SonnerContent, ...(extended(said) ? said : { message: said }) });
  };
  const shown = running
    .then(
      (value) => {
        if (value instanceof Node) return void create({ id: id!, type: "default", message: value });
        if (failed(value)) return tell("error", error, `HTTP error! status: ${value.status}`);
        if (value instanceof Error) return tell("error", error, value);
        if (success !== undefined) return tell("success", success, value);
        if (id !== undefined) dismiss(id);
      },
      (reason) => {
        if (error !== undefined) return tell("error", error, reason);
        if (id !== undefined) dismiss(id);
      },
    )
    .finally(last);
  shown.catch(() => {});
  return Object.assign(id === undefined ? {} : Object(id), { unwrap: () => shown.then(() => running) });
}

export const toast = Object.assign((message: SonnerContent, options?: SonnerOptions) => create({ ...options, message }), {
  message: (message: SonnerContent, options?: SonnerOptions) => create({ ...options, message }),
  success: typed("success"),
  info: typed("info"),
  warning: typed("warning"),
  error: typed("error"),
  loading: typed("loading"),
  custom(draw: (id: number | string) => Node, options: SonnerOptions = {}) {
    const id = options.id ?? count++;
    return create({ ...options, id, jsx: draw(id) });
  },
  promise,
  dismiss,
  getHistory: () => [...history.values()],
  getToasts: () => [...history.values()].filter(({ id }) => !over.has(id)),
});

interface Item {
  toast: SonnerToast;
  height: number;
  offset: number;
  left: number;
  since: number;
  timer?: ReturnType<typeof setTimeout> | undefined;
  mounted?: boolean;
  removed?: boolean;
  swiped?: boolean;
  out?: string;
}

const join = (...names: (string | undefined)[]): string => names.filter(Boolean).join(" ");
const isAction = (value: SonnerAction | Node | undefined): value is SonnerAction => !!value && !(value instanceof Node);

export function runSonner(section: HTMLElement, show: (places: SonnerPlace[]) => void): () => void {
  const page = section.ownerDocument;
  const root = page.documentElement;
  const stop = new AbortController();
  const dark = matchMedia("(prefers-color-scheme: dark)");
  let settings: SonnerSettings;
  let items: Item[] = [];
  let expanded = false;
  let interacting = false;
  let inside = false;
  let before: HTMLElement | null = null;
  let swipe: { item: Item; element: HTMLElement; start: number; x: number; y: number; axis?: "x" | "y"; far: [number, number] } | undefined;

  const on = <Name extends keyof HTMLElementEventMap>(to: EventTarget, type: Name, run: (event: HTMLElementEventMap[Name]) => void): void =>
    to.addEventListener(type, run as EventListener, { signal: stop.signal });
  const placeOf = ({ toast }: Item): SonnerPosition => toast.position ?? settings.position;
  const elementOf = ({ toast }: Item): HTMLElement | null => section.querySelector(`[data-key="${CSS.escape(`${toast.id}`)}"]`);
  const itemOf = (target: EventTarget | null): Item | undefined => {
    const key = (target as Element).closest<HTMLElement>("[data-key]")?.dataset.key;
    return items.find(({ toast }) => `${toast.id}` === key);
  };
  const lasting = ({ toast }: Item): number => (toast.type === "loading" ? Infinity : toast.duration || settings.look?.duration || (settings.duration ?? Infinity) || 4000);
  const look = (): string => {
    if (settings.theme === "light" || settings.theme === "dark") return settings.theme;
    if (settings.theme === "system") return dark.matches ? "dark" : "light";
    return root.classList.contains("dark") ? "dark" : "light";
  };
  const line = (): string => (settings.dir !== "auto" ? settings.dir : getComputedStyle(root).direction);

  const row = ({ toast }: Item): SonnerRow => {
    const shared = settings.look ?? {};
    const own = toast.classNames ?? {};
    const type = toast.type;
    const of = (part: keyof SonnerClassNames): string => join(shared.classNames?.[part], own[part]);
    return {
      ...toast,
      style: styleText(toast.style ?? shared.style),
      cancelButtonStyle: styleText(toast.cancelButtonStyle ?? shared.cancelButtonStyle),
      actionButtonStyle: styleText(toast.actionButtonStyle ?? shared.actionButtonStyle),
      root: join(shared.class, toast.class, of("toast"), shared.classNames?.default, type && of(type)),
      parts: {
        title: of("title"),
        description: join(shared.descriptionClass, toast.descriptionClass, of("description")),
        loader: of("loader"),
        closeButton: of("closeButton"),
        cancelButton: of("cancelButton"),
        actionButton: of("actionButton"),
        content: of("content"),
        icon: of("icon"),
      },
      unstyled: !!(toast.jsx || toast.unstyled || shared.unstyled),
      close: !!(toast.closeButton ?? shared.closeButton ?? settings.closeButton) && !toast.jsx && type !== "loading",
      label: shared.closeButtonAriaLabel ?? "Close toast",
      pictured: toast.icon !== null && !!(type || toast.icon || toast.promise),
      rich: toast.richColors ?? settings.richColors,
      act: isAction(toast.action) ? toast.action : undefined,
      give: isAction(toast.cancel) ? toast.cancel : undefined,
    };
  };
  const put = (into: Element | null | undefined, content: SonnerContent): void => {
    if (!into) return;
    const value = typeof content === "function" ? content() : content;
    if (value instanceof Node) {
      if (into.firstChild !== value || into.childNodes.length !== 1) into.replaceChildren(value);
    } else if (into.textContent !== `${value ?? ""}` || into.firstElementChild) into.textContent = `${value ?? ""}`;
  };
  const pictureOf = (name: string): Node[] =>
    [...(section.querySelector("template")!.content.querySelector(`[data-for=${name}]`)?.childNodes ?? [])].map((node) => node.cloneNode(true));
  const draws = (into: HTMLElement | null, { icon, type = "default", promise }: SonnerToast): void => {
    if (!into) return;
    let loader = into.querySelector<HTMLElement>(":scope > .sonner-loader");
    if (icon) put(into, icon);
    else if (into.dataset.shows !== type) {
      const loads = !!promise || type === "loading";
      if (loads && !loader) {
        loader = section.ownerDocument.createElement("div");
        loader.className = `${into.dataset.loader} sonner-loader`;
        loader.append(...pictureOf("loading"));
      }
      if (loader) loader.dataset.visible = `${type === "loading"}`;
      into.replaceChildren(...(loads ? [loader!] : []), ...(type === "loading" ? [] : pictureOf(type)));
    }
    into.dataset.shows = icon ? "own" : type;
  };
  const fill = (item: Item): void => {
    const element = elementOf(item);
    if (!element) return;
    const { toast } = item;
    put(element.querySelector("[data-title]"), toast.jsx ?? toast.title);
    put(element.querySelector("[data-description]"), toast.description);
    const button = element.querySelector("[data-close-button]");
    if (button && !button.firstChild) button.append(...pictureOf("close"));
    draws(element.querySelector("[data-icon]"), toast);
    for (const [name, node] of [["cancel", toast.cancel], ["action", toast.action]] as const) {
      const old = element.querySelector(`:scope > [data-own=${name}]`);
      if (!(node instanceof Element)) old?.remove();
      else if (old !== node) {
        node.setAttribute("data-own", name);
        old?.remove();
        element.append(node);
      }
    }
  };

  const stacks = (): [SonnerPosition, Item[]][] => {
    return [...new Set([settings.position, ...items.map(placeOf)])].map((position) => [position, items.filter((item) => placeOf(item) === position)]);
  };
  const paint = (): void => {
    for (const [position, stack] of stacks()) {
      const list = section.querySelector<HTMLElement>(`[data-position=${position}]`);
      const gap = settings.gap;
      let height = 0;
      let at = 0;
      list?.style.setProperty("--front-toast-height", `${stack.find(({ removed }) => !removed)?.height ?? 0}px`);
      for (const [index, item] of stack.entries()) {
        if (!item.removed) {
          item.offset = at * gap + height;
          height += item.height;
          at += 1;
        }
        const element = elementOf(item);
        if (!element) continue;
        const { toast } = item;
        const data = {
          mounted: item.mounted,
          swiped: item.swiped,
          removed: item.removed,
          visible: index < settings.visibleToasts,
          front: index === 0,
          swiping: swipe?.item === item || !!item.out,
          expanded: expanded || (settings.expand && item.mounted),
          swipeOut: !!item.out,
          dismissible: toast.dismissible !== false,
          promise: toast.promise,
          invert: toast.invert ?? settings.invert,
        };
        for (const [key, value] of Object.entries(data)) element.dataset[key] = `${!!value}`;
        element.dataset.index = `${index}`;
        if (item.out) element.dataset.swipeDirection = item.out;
        const style = { index, "toasts-before": index, "z-index": stack.length - index, offset: `${item.offset}px`, "initial-height": settings.expand ? "auto" : `${item.height}px` };
        for (const [key, value] of Object.entries(style)) element.style.setProperty(`--${key}`, `${value}`);
      }
    }
  };
  const draw = (next = items): void => {
    items = next;
    if (items.length <= 1) expanded = false;
    const theme = look();
    const dir = line();
    show(
      items.length
        ? stacks().map(([position, stack]) => {
            const [y = "", x = ""] = position.split("-");
            return { position, y, x, dir, theme, rows: stack.map(row) };
          })
        : [],
    );
    for (const item of items) fill(item);
    paint();
    for (const item of items) {
      const element = item.removed ? null : elementOf(item);
      if (!element) continue;
      const { height } = element.style;
      element.style.height = "auto";
      item.height = element.getBoundingClientRect().height;
      element.style.height = height;
      item.mounted = true;
    }
    paint();
    clock();
    if (inside && !section.contains(page.activeElement)) giveBack();
  };
  const giveBack = (): void => {
    inside = false;
    before?.focus({ preventScroll: true });
    before = null;
  };

  const clock = (): void => {
    const held = expanded || interacting || page.hidden;
    for (const item of items) {
      const runs = !held && !item.removed && item.left !== Infinity;
      if (runs === (item.timer !== undefined)) continue;
      if (runs) {
        item.since = Date.now();
        item.timer = setTimeout(() => {
          item.toast.onAutoClose?.(item.toast);
          take(item);
        }, item.left);
      } else {
        clearTimeout(item.timer);
        item.timer = undefined;
        item.left -= Date.now() - item.since;
      }
    }
  };
  const take = (item: Item): void => {
    if (item.removed) return;
    item.removed = true;
    clearTimeout(item.timer);
    item.timer = undefined;
    paint();
    setTimeout(() => {
      if (!items.includes(item)) return;
      over.add(item.toast.id);
      draw(items.filter((other) => other !== item));
    }, 200);
  };
  const send = (item: Item): void => {
    if (item.removed) return;
    take(item);
    item.toast.onDismiss?.(item.toast);
  };
  const spread = (open: boolean): void => {
    if (expanded === open) return;
    expanded = open;
    paint();
    clock();
  };
  const hold = (on: boolean): void => {
    interacting = on;
    clock();
  };

  const room: Room = {
    add(toast) {
      if ((toast.toasterId || "") !== settings.id) return;
      const old = items.find((item) => item.toast.id === toast.id && !item.removed);
      if (!old) {
        const item: Item = { toast, height: 0, offset: 0, left: 0, since: 0 };
        item.left = lasting(item);
        return draw([item, ...items.filter((other) => other.toast.id !== toast.id)]);
      }
      const last = lasting(old);
      clearTimeout(old.timer);
      old.timer = undefined;
      old.toast = toast;
      if (lasting(old) !== last) old.left = lasting(old);
      draw();
    },
    dismiss(id) {
      const item = items.find(({ toast }) => toast.id === id);
      if (item) send(item);
    },
  };

  const list = (event: Event): Element | null => (event.target as Element).closest("[data-sonner-toaster]");
  const solid = (event: Event): boolean => (event.target as HTMLElement).dataset.dismissible !== "false";
  on(section, "mouseover", (event) => list(event) && spread(true));
  on(section, "mousemove", (event) => list(event) && spread(true));
  on(section, "mouseleave", () => interacting || spread(false));
  on(section, "focusin", (event) => {
    if (!solid(event) || inside) return;
    inside = true;
    before = event.relatedTarget as HTMLElement | null;
  });
  on(section, "focusout", ({ relatedTarget }) => {
    if (inside && !section.contains(relatedTarget as Node | null) && page.hasFocus()) giveBack();
  });
  on(section, "click", (event) => {
    const item = itemOf(event.target);
    const button = (event.target as Element).closest("[data-close-button],[data-button]");
    if (!item || !button) return;
    const { toast } = item;
    if (button.matches("[data-close-button]")) {
      if (toast.dismissible !== false) send(item);
    } else if (button.matches("[data-cancel]")) {
      if (toast.dismissible === false || !isAction(toast.cancel)) return;
      toast.cancel.onClick?.(event);
      take(item);
    } else if (isAction(toast.action)) {
      toast.action.onClick?.(event);
      if (!event.defaultPrevented) take(item);
    }
  });
  on(page, "keydown", (event) => {
    if (settings.hotkey.every((key) => event[key as "altKey"] || event.code === key)) {
      spread(true);
      section.querySelector<HTMLElement>("[data-sonner-toaster]")?.focus();
    }
    if (event.code === "Escape" && section.contains(page.activeElement)) {
      event.preventDefault();
      spread(false);
    }
  });

  on(section, "pointerdown", (event) => {
    if (solid(event)) hold(true);
    const item = itemOf(event.target);
    if (event.button === 2 || !item || item.removed || item.toast.type === "loading" || item.toast.dismissible === false) return;
    const target = event.target as Element;
    if (target.closest("button")) return;
    target.setPointerCapture(event.pointerId);
    swipe = { item, element: elementOf(item)!, start: Date.now(), x: event.clientX, y: event.clientY, far: [0, 0] };
    paint();
  });
  on(section, "pointermove", (event) => {
    if (!swipe || getSelection()?.toString()) return;
    const { item, element, far } = swipe;
    const moved = [event.clientX - swipe.x, event.clientY - swipe.y] as const;
    if (!swipe.axis && Math.max(...moved.map(Math.abs)) > 1) swipe.axis = Math.abs(moved[0]) > Math.abs(moved[1]) ? "x" : "y";
    if (!swipe.axis) return;
    const ways: readonly string[] = settings.swipeDirections ?? placeOf(item).split("-");
    const at = swipe.axis === "x" ? 0 : 1;
    const [low, high] = at ? ["top", "bottom"] : ["left", "right"];
    const by = moved[at];
    far[at] = ways.includes(low!) || ways.includes(high!) ? (ways.includes(by < 0 ? low! : high!) ? by : by / Math.max(1, 1.5 + Math.abs(by) / 20)) : 0;
    if (far[at] && !item.swiped) {
      item.swiped = true;
      paint();
    }
    element.style.setProperty(`--swipe-amount-${swipe.axis}`, `${far[at]}px`);
  });
  const end = (event: PointerEvent): void => {
    if (interacting) {
      hold(false);
      if (!section.matches(":hover")) spread(false);
    }
    if (!swipe) return;
    const { item, element, start, axis, far } = swipe;
    const by = far[axis === "x" ? 0 : 1];
    swipe = undefined;
    if (event.type === "pointerup" && (Math.abs(by) >= 45 || Math.abs(by) / (Date.now() - start) > 0.11)) {
      item.out = axis === "x" ? (by > 0 ? "right" : "left") : by > 0 ? "down" : "up";
      send(item);
    } else {
      item.swiped = false;
      element.style.setProperty("--swipe-amount-x", "0px");
      element.style.setProperty("--swipe-amount-y", "0px");
    }
    paint();
  };
  on(page, "pointerup", end);
  on(page, "pointercancel", end);
  on(page, "visibilitychange" as "click", clock);

  const read = (): void => {
    settings = JSON.parse(section.dataset.sonner!);
    draw();
  };
  const follow = (): void => {
    if (items.length) draw();
  };
  const own = new MutationObserver(read);
  own.observe(section, { attributeFilter: ["data-sonner"] });
  const above = new MutationObserver(follow);
  above.observe(root, { attributeFilter: ["class", "dir"] });
  dark.addEventListener("change", follow, { signal: stop.signal });
  read();
  keepOnTop(section, () => items.length > 0, paint, stop.signal);
  rooms.add(room);
  return () => {
    rooms.delete(room);
    stop.abort();
    own.disconnect();
    above.disconnect();
    for (const { timer } of items) clearTimeout(timer);
  };
}
