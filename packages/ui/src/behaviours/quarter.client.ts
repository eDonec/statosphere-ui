import { whileOpen } from "./while-open";

export default (_: HTMLElement, { of: id }: { of: string }) => {
  const popup = document.getElementById(id)!;
  const stop = new AbortController();
  const turn = (): void => {
    const trigger = document.getElementById(popup.dataset.trigger ?? "") ?? document.querySelector(`[popovertarget="${id}"],[data-popup="${id}"]`);
    if (!trigger) return;
    const { left, right, top, bottom } = trigger.getBoundingClientRect();
    const late = left + right > innerWidth !== document.documentElement.matches(":dir(rtl)");
    popup.dataset.quarter = `${top + bottom > innerHeight ? "low" : "high"}-${late === (popup.dataset.align === "start") ? "far" : "near"}`;
  };
  whileOpen(popup, stop.signal, (signal) => {
    turn();
    addEventListener("scroll", turn, { signal, capture: true, passive: true });
    addEventListener("resize", turn, { signal });
  });
  return () => stop.abort();
};
