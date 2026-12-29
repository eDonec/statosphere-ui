export default (list: HTMLElement, { activate, still, vertical, free, wants }: { activate?: boolean; still?: boolean; vertical?: boolean; free?: boolean; wants?: boolean }) => {
  const stop = new AbortController();
  const tabs = (): HTMLElement[] => [...list.querySelectorAll<HTMLElement>("[role=tab]")];
  const isOff = (tab: HTMLElement): boolean => !!tab.ariaDisabled;
  const root = list.closest<HTMLElement>("[data-activation-direction]")!;
  let last: { isConnected?: boolean; getBoundingClientRect?: () => DOMRect } | undefined = wants ? {} : undefined;
  let kept = true;
  const settle = (): void => {
    const all = tabs();
    const now = all.find((tab) => tab.ariaSelected === "true");
    const first = all.find((tab) => !isOff(tab));
    const fits = now && !isOff(now);
    if (!list.contains(document.activeElement)) for (const tab of all) tab.tabIndex = tab === (fits ? now : (first ?? all[0])) ? 0 : -1;
    if (fits) kept = false;
    if (free && (now ? !fits && !kept : last && (all[0] || last.isConnected === false))) {
      last = undefined;
      root.dispatchEvent(new CustomEvent("tabsfall", { detail: first?.dataset.value ?? "null" }));
    } else if (now !== last && (now || !free)) {
      const from = last?.isConnected && last.getBoundingClientRect!();
      const to = now?.getBoundingClientRect();
      root.dataset.activationDirection = !from || !to ? "none" : vertical ? (to.top > from.top ? "down" : "up") : to.left > from.left ? "right" : "left";
      last = now;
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
      const [back, forward] = vertical ? ["Up", "Down"] : getComputedStyle(list).direction === "rtl" ? ["Right", "Left"] : ["Left", "Right"];
      const to = { [`Arrow${back}`]: at - 1, [`Arrow${forward}`]: at + 1, Home: 0, End: all.length - 1 }[event.key];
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
