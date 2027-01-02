import { tabbables } from "../lib/tabbable";
import { meet } from "./meet";
import { resized } from "./place";
import { clickedOutside, opener, reflect } from "./popup";
import { around, seen, triggersOf, whileOpen } from "./while-open";

export default (popup: HTMLElement) => {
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
  let held = false;
  let pressed: HTMLElement | undefined;
  let source: HTMLElement | undefined;
  let before: Element | null = null;
  const begin = (): void => {
    before = document.activeElement;
    source = pressed ?? document.getElementById(popup.dataset.trigger ?? "") ?? undefined;
    if (!pressed && before !== document.body) source = undefined;
  };
  const lost = new MutationObserver(() =>
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (within && (active === document.body || (active !== popup && active?.closest("[popover]") === popup && !seen(active))) && isOpen()) popup.focus({ preventScroll: true });
    }),
  );
  const dismiss = (): void => {
    if (popup.dispatchEvent(new Event("cancel", { cancelable: true }))) popup.hidePopover();
  };
  const enter = (): void => {
    if ("unfocused" in popup.dataset || popup.contains(document.activeElement)) return;
    const [one] = tabbables(popup);
    (popup.querySelector<HTMLElement>("[autofocus]") ?? (touched ? popup : (one ?? popup))).focus({ preventScroll: true });
  };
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
      } else within = false;
      if (shown && !hovered) enter();
    },
    { signal },
  );
  popup.addEventListener(
    "beforetoggle",
    (event) => {
      if (event.target !== popup) return;
      if (event.newState === "open") begin();
      else if (popup.contains(document.activeElement) || (document.activeElement === document.body && !left && !("hovered" in popup.dataset))) ((source?.isConnected && source) || (before === document.body ? opener(popup) : (before as HTMLElement | null)))?.focus({ preventScroll: true });
    },
    { signal },
  );
  popup.addEventListener("stay", enter, { signal });
  popup.addEventListener(
    "move",
    (event) => {
      source = (event as CustomEvent<HTMLElement>).detail;
      mark();
    },
    { signal },
  );
  whileOpen(popup, signal, (signal) =>
    document.addEventListener(
      "focusout",
      ({ target, relatedTarget }) => {
        const parts = [popup, ...triggers()];
        if (!(relatedTarget instanceof Node) || !parts.some((part) => part.contains(target as Node))) return;
        if (popup.contains(target as Node)) within = false;
        if (held || "hovered" in popup.dataset || parts.some((part) => part.contains(relatedTarget)) || around(relatedTarget as Element).has(popup)) return;
        left = true;
        dismiss();
        left = false;
      },
      { signal },
    ),
  );
  meet(popup, signal, (trigger) => {
    const listen = <Name extends keyof HTMLElementEventMap>(name: Name, run: (event: HTMLElementEventMap[Name]) => void): void => trigger.addEventListener(name, run, { signal, capture: true });
    listen("click", () => {
      pressed = trigger;
      setTimeout(() => (pressed = undefined));
    });
    listen("mousedown", () => {
      held = true;
      setTimeout(() => (held = false));
    });
    listen("pointerdown", ({ pointerType }) => {
      touched = pointerType === "touch";
      if ("modal" in popup.dataset) popup.dataset.modal = touched ? "touch" : "";
    });
  });
  if ("begin" in popup.dataset) {
    popup.showPopover();
    resized(popup, mark, signal);
  } else if (isOpen()) begin();
  if (isOpen()) mark();

  return () => {
    stop.abort();
    lost.disconnect();
    replaced.disconnect();
  };
};
