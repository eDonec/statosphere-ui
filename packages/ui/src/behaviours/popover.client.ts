import { reflect, triggersOf } from "./popup";

const tabbable = "a[href],button,input,select,textarea,summary,[contenteditable],[tabindex]";

export default (popup: HTMLElement, { open }: { open?: boolean }) => {
  const stop = new AbortController();
  const { signal } = stop;
  const triggers = triggersOf(popup);
  let touched = false;
  let source: HTMLElement | undefined;

  popup.addEventListener(
    "toggle",
    (event) => {
      if (event.target !== popup) return;
      const shown = event.newState === "open";
      reflect(popup, shown);
      for (const trigger of triggers) trigger.toggleAttribute("data-popup-open", shown);
      if (!shown) delete popup.dataset.hovered;
      if (!shown || "hovered" in popup.dataset || popup.contains(document.activeElement)) return;
      const first = [...popup.querySelectorAll<HTMLElement>(tabbable)].filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") && element.checkVisibility({ visibilityProperty: true }));
      (popup.querySelector<HTMLElement>("[autofocus]") ?? (touched ? popup : (first[0] ?? popup))).focus({ preventScroll: true });
    },
    { signal },
  );
  popup.addEventListener(
    "beforetoggle",
    (event) => {
      if (event.target === popup && event.newState === "closed" && popup.contains(document.activeElement)) source?.focus({ preventScroll: true });
    },
    { signal },
  );
  popup.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && ![popup, ...triggers].some((area) => area.contains(relatedTarget))) popup.hidePopover();
    },
    { signal },
  );
  for (const trigger of triggers) {
    trigger.addEventListener("click", () => (source = trigger), { signal });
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
  reflect(popup, popup.matches(":popover-open"));

  return () => stop.abort();
};
