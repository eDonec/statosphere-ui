import { type SonnerAction, type SonnerClassNames, type SonnerContent, type SonnerPosition, type SonnerRoom, type SonnerSettings, type SonnerToast, ended, enter } from "./sonner.ts";
import { styleText } from "./style.ts";
import { keepOnTop } from "./top-layer.ts";
import { write } from "./write.ts";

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
  let raise = (): boolean => false;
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
    } else write(into, value === undefined || value === null || value === "" ? [] : [new Text(`${value}`)]);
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
    if (items.length && raise()) {
      requestAnimationFrame(() => stop.signal.aborted || draw());
      return;
    }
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
      sizes.observe(element.querySelector("[data-content]")!);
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
      ended(item.toast.id);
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

  const room: SonnerRoom = {
    add(toast) {
      if ((toast.toasterId || "") !== settings.id) return false;
      const old = items.find((item) => item.toast.id === toast.id && !item.removed);
      if (!old) {
        const item: Item = { toast, height: 0, offset: 0, left: 0, since: 0 };
        item.left = lasting(item);
        draw([item, ...items.filter((other) => other.toast.id !== toast.id)]);
        return true;
      }
      const last = lasting(old);
      clearTimeout(old.timer);
      old.timer = undefined;
      old.toast = toast;
      if (lasting(old) !== last) old.left = lasting(old);
      draw();
      return true;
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
  const sizes = new ResizeObserver(follow);
  dark.addEventListener("change", follow, { signal: stop.signal });
  read();
  raise = keepOnTop(section, () => items.length > 0, paint, stop.signal);
  const leave = enter(room);
  return () => {
    leave();
    stop.abort();
    own.disconnect();
    above.disconnect();
    sizes.disconnect();
    for (const { timer } of items) clearTimeout(timer);
  };
}
