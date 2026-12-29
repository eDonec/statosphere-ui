export default (trigger: HTMLElement, { of: id, delay = 100, closeDelay = 0 }: { of: string; delay?: number; closeDelay?: number }) => {
  const stop = new AbortController();
  const { signal } = stop;
  const menu = document.getElementById(id)!;
  let wait: ReturnType<typeof setTimeout> | undefined;
  let leave: ReturnType<typeof setTimeout> | undefined;
  trigger.addEventListener(
    "pointerenter",
    ({ pointerType }) => {
      if (pointerType !== "mouse") return;
      wait = setTimeout(() => {
        if (menu.matches(":popover-open")) return;
        menu.dataset.hovered = `${performance.now()}`;
        trigger.dispatchEvent(new Event("show"));
      }, delay);
    },
    { signal },
  );
  trigger.addEventListener("pointerdown", () => clearTimeout(wait), { signal });
  for (const area of [trigger, menu]) {
    area.addEventListener(
      "pointerleave",
      () => {
        clearTimeout(wait);
        clearTimeout(leave);
        leave = setTimeout(() => "hovered" in menu.dataset && menu.hidePopover(), Math.max(closeDelay, 50));
      },
      { signal },
    );
    area.addEventListener("pointerenter", () => clearTimeout(leave), { signal });
  }
  return () => stop.abort();
};
