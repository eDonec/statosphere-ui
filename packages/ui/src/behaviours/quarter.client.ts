export default (_: HTMLElement, { of: id }: { of: string }) => {
  const popup = document.getElementById(id)!;
  const stop = new AbortController();
  const { signal } = stop;
  const turn = (): void => {
    const trigger = document.getElementById(popup.dataset.trigger ?? "") ?? document.querySelector(`[popovertarget="${id}"],[data-popup="${id}"]`);
    if (!trigger) return;
    const { left, right, top, bottom } = trigger.getBoundingClientRect();
    const late = left + right > innerWidth !== document.documentElement.matches(":dir(rtl)");
    popup.dataset.quarter = `${top + bottom > innerHeight ? "low" : "high"}-${late === (popup.dataset.align === "start") ? "far" : "near"}`;
  };
  const again = (): void => {
    if (popup.matches(":popover-open")) turn();
  };
  popup.addEventListener("beforetoggle", ({ target, newState }) => target === popup && newState === "open" && turn(), { signal });
  addEventListener("scroll", again, { signal, capture: true, passive: true });
  addEventListener("resize", again, { signal });
  again();
  return () => stop.abort();
};
