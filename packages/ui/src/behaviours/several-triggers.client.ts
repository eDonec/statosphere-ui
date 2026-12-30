import { follow } from "./follow";
import { meet } from "./meet";

export default (_: HTMLElement, { of: id }: { of: string }) => {
  const popup = document.getElementById(id)!;
  const stop = new AbortController();
  const options = { signal: stop.signal, capture: true };
  let pressed: HTMLElement | undefined;
  const turn = (): void => {
    const trigger = pressed ?? document.getElementById(popup.dataset.trigger ?? "");
    if (trigger) follow(popup, trigger, false);
  };
  meet(popup, stop.signal, (trigger) => {
    trigger.addEventListener(
      "click",
      () => {
        pressed = trigger;
        setTimeout(() => (pressed = undefined));
      },
      options,
    );
    trigger.addEventListener(
      "click",
      (event) => {
        if (event.defaultPrevented || trigger.ariaExpanded === "true" || !popup.matches(":popover-open")) return;
        event.preventDefault();
        popup.dispatchEvent(new CustomEvent("move", { detail: trigger }));
      },
      { signal: stop.signal },
    );
  });
  popup.addEventListener("beforetoggle", ({ target, newState }) => target === popup && newState === "open" && turn(), options);
  popup.addEventListener("move", (event) => follow(popup, (event as CustomEvent<HTMLElement>).detail, false), options);
  if (popup.matches(":popover-open")) turn();
  return () => stop.abort();
};
