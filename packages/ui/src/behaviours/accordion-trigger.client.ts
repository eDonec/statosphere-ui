export default (summary: HTMLElement) => {
  const stop = new AbortController();
  const { signal } = stop;
  const item = summary.parentElement as HTMLDetailsElement;
  const trigger = summary.querySelector("[aria-expanded]");
  const tell = (): void => {
    trigger?.setAttribute("aria-expanded", `${item.open}`);
    trigger?.toggleAttribute("data-panel-open", item.open);
  };
  summary.addEventListener(
    "click",
    (event) => {
      if (event.target === summary) return;
      event.stopPropagation();
      if (event.defaultPrevented || trigger?.ariaDisabled === "true") return event.preventDefault();
      event.preventDefault();
      summary.click();
    },
    { signal },
  );
  item.addEventListener("toggle", tell, { capture: true, signal });
  tell();
  return () => stop.abort();
};
