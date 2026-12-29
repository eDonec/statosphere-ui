export default (_: HTMLElement, { of: id }: { of: string }) => {
  const popup = document.getElementById(id)!;
  const stop = new AbortController();
  const turn = (): void => {
    const trigger = document.getElementById(popup.dataset.trigger ?? "") ?? document.querySelector(`[popovertarget="${id}"],[data-popup="${id}"]`);
    if (!trigger) return;
    const { left, right, top, bottom } = trigger.getBoundingClientRect();
    const late = left + right > document.documentElement.clientWidth !== document.documentElement.matches(":dir(rtl)");
    popup.dataset.quarter = `${top + bottom > innerHeight ? "low" : "high"}-${late === (popup.dataset.align === "start") ? "far" : "near"}`;
  };
  popup.addEventListener("beforetoggle", ({ target, newState }) => target === popup && newState === "open" && turn(), { signal: stop.signal });
  if (popup.matches(":popover-open")) turn();
  return () => stop.abort();
};
