import { leave, triggersOf } from "./while-open";

export default (_: HTMLElement, { of: id, first, last }: { of: string; first?: string | false; last?: string | false }) => {
  const popup = document.getElementById(id)!;
  const stop = new AbortController();
  const options = { signal: stop.signal, capture: true };
  const enter = (): void => {
    if (first && !popup.contains(document.activeElement)) document.getElementById(first)?.focus({ preventScroll: true });
  };
  popup.addEventListener("stay", enter, options);
  popup.addEventListener(
    "toggle",
    ({ target, newState }) => {
      if (target !== popup) return;
      if (newState === "open") {
        if (!("hovered" in popup.dataset)) enter();
      } else if (last !== undefined) leave(last, [...triggersOf(popup)].find((trigger) => trigger === document.activeElement));
    },
    options,
  );
  return () => stop.abort();
};
