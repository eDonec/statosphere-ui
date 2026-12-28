export default (chooser: HTMLElement) => {
  const select = chooser.querySelector("select")!;
  const root = document.documentElement;
  const current = () => [...root.classList].find((name) => name.startsWith("theme-"))?.slice(6);
  const change = () => {
    root.classList.remove(`theme-${current()}`);
    root.classList.add(`theme-${select.value}`);
    try {
      sessionStorage.palette = select.value;
    } catch {}
  };
  const kept = current();
  if (kept && kept !== "default") select.value = kept;
  select.addEventListener("change", change);
  return () => select.removeEventListener("change", change);
};
