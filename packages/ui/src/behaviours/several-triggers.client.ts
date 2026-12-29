import { follow } from "./follow";
import { triggersOf } from "./popup";

export default (_: HTMLElement, { of: id }: { of: string }) => {
  const popup = document.getElementById(id)!;
  const stop = new AbortController();
  const options = { signal: stop.signal, capture: true };
  let pressed: HTMLElement | undefined;
  const turn = (): void => {
    const trigger = pressed ?? document.getElementById(popup.dataset.trigger ?? "");
    if (trigger) follow(popup, trigger, false);
  };
  document.addEventListener(
    "click",
    ({ target }) => {
      pressed = [...triggersOf(popup)].find((trigger) => trigger.contains(target as Node));
      setTimeout(() => (pressed = undefined));
    },
    options,
  );
  popup.addEventListener("beforetoggle", ({ target, newState }) => target === popup && newState === "open" && turn(), options);
  if (popup.matches(":popover-open")) turn();
  return () => stop.abort();
};
