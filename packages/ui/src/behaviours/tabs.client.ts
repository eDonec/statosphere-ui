import { isRtl } from "./popup";

export default (list: HTMLElement, { activate, still, vertical, free, wants }: { activate?: boolean; still?: boolean; vertical?: boolean; free?: boolean; wants?: boolean }) => {
  const stop = new AbortController();
  const tabs = (): HTMLElement[] => [...list.querySelectorAll<HTMLElement>("[role=tab]")];
  const isOff = (tab: HTMLElement): boolean => tab.ariaDisabled === "true";
  const root = list.closest<HTMLElement>("[data-activation-direction]")!;
  let last: HTMLElement | undefined;
  let had = wants;
  let honoured = true;
  let fell = false;
  const settle = (): void => {
    const all = tabs();
    const now = all.find((tab) => tab.ariaSelected === "true");
    const first = all.find((tab) => !isOff(tab));
    const open = now && !isOff(now) ? now : (first ?? all[0]);
    if (!list.contains(document.activeElement)) for (const tab of all) tab.tabIndex = tab === open ? 0 : -1;
    if (now && now !== last) {
      const from = last?.isConnected && !fell && last.getBoundingClientRect();
      const to = now.getBoundingClientRect();
      root.dataset.activationDirection = !from ? "none" : vertical ? (to.top > from.top ? "down" : "up") : to.left > from.left ? "right" : "left";
      last = now;
      fell = false;
      if (!isOff(now)) honoured = false;
    }
    const lost = free && (now ? isOff(now) && !honoured : had);
    had = !!now && !lost;
    if (lost) {
      fell = honoured = true;
      root.dispatchEvent(new CustomEvent("tabsfall", { detail: first?.dataset.value ?? "null" }));
    }
  };
  const changes = new MutationObserver(settle);

  list.addEventListener(
    "keydown",
    (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const all = tabs();
      const at = all.indexOf((event.target as Element).closest<HTMLElement>("[role=tab]")!);
      if (at < 0) return;
      const back = vertical ? "ArrowUp" : isRtl(list) ? "ArrowRight" : "ArrowLeft";
      const forward = vertical ? "ArrowDown" : isRtl(list) ? "ArrowLeft" : "ArrowRight";
      const to = { [back]: at - 1, [forward]: at + 1, Home: 0, End: all.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      all[still ? Math.max(0, Math.min(to, all.length - 1)) : (to + all.length) % all.length]!.focus();
    },
    stop,
  );
  list.addEventListener(
    "focusin",
    ({ target }) => {
      const tab = (target as Element).closest<HTMLElement>("[role=tab]");
      for (const other of tab ? tabs() : []) other.tabIndex = other === tab ? 0 : -1;
      if (activate && tab?.ariaSelected === "false") tab.click();
    },
    stop,
  );
  list.addEventListener("focusout", () => setTimeout(settle), stop);
  changes.observe(list, { subtree: true, childList: true, attributeFilter: ["aria-selected", "aria-disabled"] });
  settle();

  return () => {
    stop.abort();
    changes.disconnect();
  };
};
