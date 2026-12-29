import { tabbables } from "../lib/tabbable";
import { clickedOutside, follow, leave, opener, reflect, seen, shield, triggersOf } from "./popup";

export default (popup: HTMLElement, { open, first, last }: { open?: boolean; first?: string | false; last?: string | false }) => {
  const stop = new AbortController();
  const { signal } = stop;
  const triggers = triggersOf(popup);
  let touched = false;
  let within = false;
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
      if (within && (active === document.body || (active !== popup && popup.contains(active) && !seen(active!))) && popup.matches(":popover-open")) popup.focus({ preventScroll: true });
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
  clickedOutside(popup, () => triggers, signal, dismiss);
  popup.addEventListener("focusin", () => (within = true), { signal });

  popup.addEventListener(
    "toggle",
    (event) => {
      if (event.target !== popup) return;
      const shown = event.newState === "open";
      reflect(popup, shown);
      const hovered = "hovered" in popup.dataset;
      for (const trigger of triggers) {
        const on = trigger.ariaExpanded === "true";
        trigger.toggleAttribute("data-popup-open", on);
        trigger.toggleAttribute("data-pressed", on && !hovered);
      }
      if (!shown) delete popup.dataset.hovered;
      else if (popup.dataset.modal && popup.offsetWidth >= document.documentElement.clientWidth - 20) popup.dataset.modal = "";
      lost.disconnect();
      if (shown) lost.observe(popup, { attributes: true, childList: true, subtree: true });
      else {
        within = false;
        if (last !== undefined) leave(last, [...triggers].find((trigger) => trigger === document.activeElement));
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
      else if (last === undefined && (popup.contains(document.activeElement) || (document.activeElement === document.body && !("hovered" in popup.dataset)))) ((source?.isConnected && source) || (before === document.body ? opener(popup) : (before as HTMLElement | null)))?.focus({ preventScroll: true });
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
      for (const trigger of triggers) trigger.toggleAttribute("data-popup-open", trigger === named);
    },
    { signal },
  );
  popup.addEventListener("stay", enter, { signal });
  for (const part of [popup, ...triggers])
    part.addEventListener(
      "focusout",
      ({ relatedTarget }) => {
        if (part === popup && relatedTarget) within = false;
        if (relatedTarget instanceof Node && popup.matches(":popover-open") && !("hovered" in popup.dataset) && ![popup, ...triggers].some((area) => area.contains(relatedTarget))) dismiss();
      },
      { signal },
    );
  for (const trigger of triggers) {
    trigger.addEventListener(
      "click",
      () => {
        pressed = trigger;
        setTimeout(() => (pressed = undefined));
      },
      { signal },
    );
    trigger.addEventListener(
      "pointerdown",
      ({ pointerType }) => {
        touched = pointerType === "touch";
        if ("modal" in popup.dataset) popup.dataset.modal = touched ? "touch" : "";
      },
      { signal },
    );
  }
  if (open) popup.showPopover();
  else if (popup.matches(":popover-open")) begin();
  reflect(popup, popup.matches(":popover-open"));

  return () => {
    stop.abort();
    lost.disconnect();
  };
};
