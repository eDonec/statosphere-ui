const panelOf = (tab: Element | undefined): HTMLElement | null => document.getElementById(tab?.getAttribute("aria-controls") ?? "");

const moves = (panel: HTMLElement): boolean => {
  const { animationName, transitionDuration } = getComputedStyle(panel);
  return animationName !== "none" || /[1-9]/.test(transitionDuration);
};

const enter = (panel: HTMLElement): void => {
  const start = (): void => panel.removeAttribute("data-starting-style");
  if (moves(panel)) requestAnimationFrame(start);
  else start();
};

const leave = async (panel: HTMLElement): Promise<void> => {
  if (moves(panel)) {
    panel.inert = true;
    for (let running = panel.getAnimations(); running.length; running = panel.getAnimations().filter(({ playState }) => playState !== "finished")) {
      await Promise.allSettled(running.map(({ finished }) => finished));
    }
    if (!panel.hasAttribute("data-ending-style")) return;
    panel.inert = false;
  }
  panel.hidden = true;
  panel.removeAttribute("data-ending-style");
};

const change = (from: HTMLElement | null, to: HTMLElement | null): void => {
  if (from === to) return;
  if (to) {
    to.inert = false;
    to.removeAttribute("data-ending-style");
    to.setAttribute("data-starting-style", "");
  }
  if (from) {
    from.hidden = false;
    from.removeAttribute("data-starting-style");
    from.setAttribute("data-ending-style", "");
    leave(from);
  }
  if (to) enter(to);
};

export default (list: HTMLElement, { activate, still, vertical, free, wants }: { activate?: boolean; still?: boolean; vertical?: boolean; free?: boolean; wants?: boolean }) => {
  const stop = new AbortController();
  const tabs = (): HTMLElement[] => [...list.querySelectorAll<HTMLElement>("[role=tab]")];
  const isOff = (tab: HTMLElement): boolean => !!tab.ariaDisabled;
  const root = list.closest<HTMLElement>("[data-activation-direction]")!;
  let last: Partial<HTMLElement> | undefined = wants ? {} : undefined;
  let shown: Element | undefined | null = null;
  let kept = true;
  const settle = (): void => {
    const all = tabs();
    const now = all.find((tab) => tab.ariaSelected === "true");
    const first = all.find((tab) => !isOff(tab));
    const fits = now && !isOff(now);
    if (shown !== null && now !== shown) change(panelOf(shown), panelOf(now));
    shown = now;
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
