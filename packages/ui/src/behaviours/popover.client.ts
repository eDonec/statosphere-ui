import { follow, opener, reflect, resized, tabbables, triggersOf } from "./popup";
import { shield } from "./shield";

export default (popup: HTMLElement, { open }: { open?: boolean }) => {
  const stop = new AbortController();
  const { signal } = stop;
  const triggers = triggersOf(popup);
  let touched = false;
  let pressed: HTMLElement | undefined;
  let source: HTMLElement | undefined;
  let before: Element | null = null;
  const begin = (): void => {
    before = document.activeElement;
    source = pressed ?? document.getElementById(popup.dataset.trigger ?? "") ?? undefined;
    if (source) follow(popup, source, false);
    if (!pressed && before !== document.body) source = undefined;
  };
  shield(popup, signal);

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
      if (!shown || hovered || popup.contains(document.activeElement)) return;
      const [first] = tabbables(popup);
      (popup.querySelector<HTMLElement>("[autofocus]") ?? (touched ? popup : (first ?? popup))).focus({ preventScroll: true });
    },
    { signal },
  );
  popup.addEventListener(
    "beforetoggle",
    (event) => {
      if (event.target !== popup) return;
      if (event.newState === "open") begin();
      else if (popup.contains(document.activeElement)) (source ?? (before === document.body ? opener(popup) : (before as HTMLElement | null)))?.focus({ preventScroll: true });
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
  popup.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && ![popup, ...triggers].some((area) => area.contains(relatedTarget)) && popup.dispatchEvent(new Event("cancel", { cancelable: true }))) popup.hidePopover();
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
  const settle = (): void => reflect(popup, popup.matches(":popover-open"));
  if (open) {
    popup.showPopover();
    resized(popup, settle, signal);
  } else if (popup.matches(":popover-open")) begin();
  settle();

  return () => stop.abort();
};
