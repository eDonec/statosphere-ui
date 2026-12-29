import { tabbables } from "../lib/tabbable";
import { clickedOutside, follow, leave, opener, reflect, resized, seen, shield, triggersOf } from "./popup";

export default (popup: HTMLElement, { open, first, last }: { open?: boolean; first?: string | false; last?: string | false }) => {
  const stop = new AbortController();
  const { signal } = stop;
  const triggers = (): HTMLElement[] => [...triggersOf(popup)];
  const isOpen = (): boolean => popup.matches(":popover-open");
  const mark = (): void => {
    reflect(popup, isOpen());
    for (const trigger of triggers()) {
      const on = trigger.ariaExpanded === "true";
      trigger.toggleAttribute("data-popup-open", on);
      trigger.toggleAttribute("data-pressed", on && !("hovered" in popup.dataset));
    }
  };
  const replaced = new MutationObserver(() => triggers().some((trigger) => trigger.ariaExpanded === "true") || mark());
  let touched = false;
  let within = false;
  let left = false;
  let pressed: HTMLElement | undefined;
  let source: HTMLElement | undefined;
  let before: Element | null = null;
  const begin = (): void => {
    before = document.activeElement;
    source = pressed ?? document.getElementById(popup.dataset.trigger ?? "") ?? undefined;
    if (source) follow(popup, source, false);
    if (!pressed && before !== document.body) source = undefined;
  };
  const lost = new MutationObserver(() =>
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (within && (active === document.body || (active !== popup && popup.contains(active) && !seen(active!))) && isOpen()) popup.focus({ preventScroll: true });
    }),
  );
  const dismiss = (): void => {
    if (popup.dispatchEvent(new Event("cancel", { cancelable: true }))) popup.hidePopover();
  };
  const enter = (): void => {
    if (first === false || popup.contains(document.activeElement)) return;
    const [one] = tabbables(popup);
    ((first && document.getElementById(first)) || (popup.querySelector<HTMLElement>("[autofocus]") ?? (touched ? popup : (one ?? popup)))).focus({ preventScroll: true });
  };
  shield(popup, signal);
  clickedOutside(popup, triggers, signal, dismiss);
  popup.addEventListener("focusin", () => (within = true), { signal });

  popup.addEventListener(
    "toggle",
    (event) => {
      if (event.target !== popup) return;
      const shown = event.newState === "open";
      mark();
      const hovered = "hovered" in popup.dataset;
      if (!shown) delete popup.dataset.hovered;
      else if (popup.dataset.modal && popup.offsetWidth >= document.documentElement.clientWidth - 20) popup.dataset.modal = "";
      lost.disconnect();
      replaced.disconnect();
      if (shown) {
        lost.observe(popup, { attributes: true, childList: true, subtree: true });
        replaced.observe(document.body, { childList: true, subtree: true });
      } else {
        within = false;
        if (last !== undefined) leave(last, triggers().find((trigger) => trigger === document.activeElement));
      }
      if (shown && !hovered) enter();
    },
    { signal },
  );
  popup.addEventListener(
    "beforetoggle",
    (event) => {
      if (event.target !== popup) return;
      if (event.newState === "open") begin();
      else if (last === undefined && (popup.contains(document.activeElement) || (document.activeElement === document.body && !left && !("hovered" in popup.dataset)))) ((source?.isConnected && source) || (before === document.body ? opener(popup) : (before as HTMLElement | null)))?.focus({ preventScroll: true });
    },
    { signal },
  );
  popup.addEventListener(
    "follow",
    () => {
      const named = document.getElementById(popup.dataset.trigger ?? "");
      if (!named) return;
      follow(popup, named, false);
      reflect(popup, true);
      for (const trigger of triggers()) trigger.toggleAttribute("data-popup-open", trigger === named);
    },
    { signal },
  );
  popup.addEventListener("stay", enter, { signal });
  document.addEventListener(
    "focusout",
    ({ target, relatedTarget }) => {
      const parts = [popup, ...triggers()];
      if (!isOpen() || !(relatedTarget instanceof Node) || !parts.some((part) => part.contains(target as Node))) return;
      if (popup.contains(target as Node)) within = false;
      if ("hovered" in popup.dataset || parts.some((part) => part.contains(relatedTarget))) return;
      left = true;
      dismiss();
      left = false;
    },
    { signal },
  );
  document.addEventListener(
    "click",
    ({ target }) => {
      pressed = triggers().find((trigger) => trigger.contains(target as Node));
      setTimeout(() => (pressed = undefined));
    },
    { signal, capture: true },
  );
  document.addEventListener(
    "pointerdown",
    ({ target, pointerType }) => {
      if (!triggers().some((trigger) => trigger.contains(target as Node))) return;
      touched = pointerType === "touch";
      if ("modal" in popup.dataset) popup.dataset.modal = touched ? "touch" : "";
    },
    { signal, capture: true },
  );
  if (open) {
    popup.showPopover();
    resized(popup, mark, signal);
  } else if (isOpen()) begin();
  mark();

  return () => {
    stop.abort();
    lost.disconnect();
    replaced.disconnect();
  };
};
