import { pick } from "../lib/pick";

export default (chooser: HTMLElement) => {
  const root = document.documentElement;
  const current = () => [...root.classList].find((name) => name.startsWith("theme-"))?.slice(6);
  const change = (event: Event) => {
    const name = (event as CustomEvent<string>).detail;
    root.classList.remove(`theme-${current()}`);
    root.classList.add(`theme-${name}`);
    try {
      sessionStorage.palette = name;
    } catch {}
  };
  const kept = current();
  if (kept && kept !== "default") pick(chooser, kept);
  chooser.addEventListener("change", change);
  return () => chooser.removeEventListener("change", change);
};
