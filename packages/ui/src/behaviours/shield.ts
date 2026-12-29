import { opener } from "./popup";

function reach(element: Element): { x: number; y: number; width: number; height: number } {
  const box = element.getBoundingClientRect();
  const drawn = ["::before", "::after"].map((name) => getComputedStyle(element, name)).filter(({ content }) => content !== "none" && content !== "normal");
  const width = Math.max(box.width, ...drawn.map((style) => parseFloat(style.width) || 0));
  const height = Math.max(box.height, ...drawn.map((style) => parseFloat(style.height) || 0));
  return { x: box.x - (width - box.width) / 2, y: box.y - (height - box.height) / 2, width, height };
}

export function shield(popup: HTMLElement, signal: AbortSignal): void {
  let held = false;
  const layers: HTMLElement[] = [];
  const blocks = (): boolean => "modal" in popup.dataset && !("hovered" in popup.dataset);
  const uncover = (): void => {
    for (const layer of layers.splice(0)) {
      layer.style.pointerEvents = "none";
      setTimeout(() => layer.remove());
    }
  };
  const cover = (): void => {
    const trigger = opener(popup);
    const area = trigger?.hasAttribute("popovertarget") && reach(trigger.closest("[role=menubar]") ?? trigger);
    for (const layer of layers) {
      layer.style.cssText = `all:unset;position:fixed;inset:0;z-index:2147483647;pointer-events:${blocks() ? "auto" : "none"}`;
      const { x, y } = layer.getBoundingClientRect();
      if (area) layer.style.clipPath = `path(evenodd,"M0 0H99999V99999H0ZM${area.x - x} ${area.y - y}h${area.width}v${area.height}h${-area.width}Z")`;
    }
  };
  const turn = ({ target, newState }: ToggleEvent): void => {
    if (target !== popup) return;
    if (newState === "closed") return uncover();
    if (!("modal" in popup.dataset)) return;
    if (!layers.length)
      for (let host: Element | null = popup; host && host !== document.body && !host.matches("dialog:modal"); ) {
        host = host.parentElement?.closest(":popover-open,dialog[open]") ?? document.body;
        const layer = document.createElement("div");
        layer.dataset.shield = "";
        host.append(layer);
        layers.push(layer);
      }
    cover();
  };
  popup.addEventListener("beforetoggle", turn, { signal });
  popup.addEventListener("toggle", turn, { signal });
  addEventListener("resize", cover, { signal });
  new MutationObserver(cover).observe(popup, { attributeFilter: ["data-hovered"] });
  signal.addEventListener("abort", uncover);
  document.addEventListener(
    "pointerdown",
    ({ target }) => {
      held = blocks() && popup.matches(":popover-open") && !popup.contains(target as Node) && !(target as Element).closest("[popovertarget],input");
    },
    { signal, capture: true },
  );
  document.addEventListener(
    "click",
    (event) => {
      if (!held || !event.detail) return;
      held = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { signal, capture: true },
  );
}
