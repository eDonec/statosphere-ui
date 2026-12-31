import { lock } from "./lock";
import { opener } from "./popup";
import { whileOpen } from "./while-open";

function reach(element: Element): { x: number; y: number; width: number; height: number } {
  const box = element.getBoundingClientRect();
  const drawn = ["::before", "::after"].map((name) => getComputedStyle(element, name)).filter(({ content }) => content !== "none" && content !== "normal");
  const width = Math.max(box.width, ...drawn.map((style) => parseFloat(style.width) || 0));
  const height = Math.max(box.height, ...drawn.map((style) => parseFloat(style.height) || 0));
  return { x: box.x - (width - box.width) / 2, y: box.y - (height - box.height) / 2, width, height };
}

function swallow(): void {
  const stop = new AbortController();
  const options = { signal: stop.signal, capture: true };
  document.addEventListener(
    "click",
    (event) => {
      if (!event.detail) return;
      stop.abort();
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    options,
  );
  setTimeout(() => stop.signal.aborted || document.addEventListener("pointerdown", () => stop.abort(), options));
}

export function shield(popup: HTMLElement, signal: AbortSignal, field?: () => Element | null | undefined): (event: Pick<ToggleEvent, "target" | "newState">) => void {
  const layers: HTMLElement[] = [];
  let watched: Element | undefined;
  let last: DOMRect | undefined;
  let moves: IntersectionObserver | undefined;
  const blocks = (): boolean => "modal" in popup.dataset && !("hovered" in popup.dataset);
  const moved = (): boolean => {
    const now = watched?.getBoundingClientRect();
    return !!now && !!last && (now.x !== last.x || now.y !== last.y || now.width !== last.width || now.height !== last.height);
  };
  const check = (): void => {
    if (moved()) cover();
  };
  const sizes = new ResizeObserver(check);
  const watch = (element?: Element, box?: DOMRect, width = 0, height = 0): void => {
    moves?.disconnect();
    if (element !== watched) {
      sizes.disconnect();
      if (element) sizes.observe(element);
      watched = element;
    }
    last = box;
    if (!element || !last) return;
    const rootMargin = [-last.top, last.right - width, last.bottom - height, -last.left].map((at) => `${at}px`).join(" ");
    moves = new IntersectionObserver(check, { root: document, rootMargin, threshold: Array.from({ length: 101 }, (_, at) => at / 100) });
    moves.observe(element);
  };
  const uncover = (): void => {
    watch();
    for (const layer of layers.splice(0)) {
      layer.style.pointerEvents = "none";
      setTimeout(() => layer.remove());
    }
  };
  const cover = (): void => {
    if (!layers.length) return;
    const trigger = opener(popup);
    const open = field?.() ?? (trigger?.hasAttribute("popovertarget") ? (trigger.closest("[role=menubar]") ?? trigger) : undefined);
    for (const { style } of layers) style.cssText = `all:unset;position:fixed;inset:0;z-index:2147483647;pointer-events:${blocks() ? "auto" : "none"}`;
    const boxes = layers.map((layer) => layer.getBoundingClientRect());
    const area = open && reach(open);
    const box = open?.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    layers.forEach(({ style }, index) => {
      const { x, y } = boxes[index]!;
      const { x: left, y: top, width, height } = area ?? { x, y, width: 0, height: 0 };
      const [above, before, below, after] = [top - y, left - x, top - y + height, left - x + width].map((at) => `${at}px`);
      const under = `calc(100% - ${below})`;
      style.inset = [`0 0 calc(100% - ${above})`, `${below} 0 0`, `${above} calc(100% - ${before}) ${under} 0`, `${above} 0 ${under} ${after}`][index % 4]!;
    });
    watch(open, box, clientWidth, clientHeight);
  };
  const turn = ({ target, newState }: Pick<ToggleEvent, "target" | "newState">): void => {
    if (target !== popup) return;
    if (newState === "closed") return uncover();
    if (!("modal" in popup.dataset)) return;
    if (!layers.length)
      for (let host: Element | null = popup; host && host !== document.body && !host.matches("dialog:modal"); ) {
        host = host.parentElement?.closest(":popover-open,dialog[open]") ?? document.body;
        for (let side = 0; side < 4; side++) {
          const layer = document.createElement("div");
          layer.dataset.shield = "";
          host.append(layer);
          layers.push(layer);
        }
      }
    else if (watched && !moved()) return;
    cover();
  };
  whileOpen(popup, signal, (signal) => {
    const hold = (): void => lock(popup, "over" in popup.dataset || (blocks() && !popup.dataset.modal));
    const changes = new MutationObserver(hold);
    changes.observe(popup, { attributeFilter: ["data-modal", "data-hovered", "data-over"] });
    hold();
    signal.addEventListener("abort", () => {
      changes.disconnect();
      lock(popup, false);
      uncover();
    });
    addEventListener("resize", cover, { signal });
    document.addEventListener("pointerdown", ({ target }) => blocks() && !popup.contains(target as Node) && !(target as Element).closest("[popovertarget],input") && swallow(), { signal, capture: true });
  });
  popup.addEventListener("beforetoggle", turn, { signal });
  popup.addEventListener("toggle", turn, { signal });
  new MutationObserver(cover).observe(popup, { attributeFilter: ["data-hovered"] });
  signal.addEventListener("abort", uncover);
  return turn;
}
