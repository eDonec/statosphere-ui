const root = document.documentElement;

const keep = (key: "theme" | "layout", value: string) => {
  try {
    localStorage[key] = value;
    dispatchEvent(new Event("storage"));
  } catch {
    root.classList.toggle(key === "theme" ? "dark" : "layout-fixed");
  }
  for (const change of document.getAnimations()) if (change instanceof CSSTransition) change.finish();
};

const switches: Record<string, () => void> = {
  mode: () => keep("theme", root.classList.contains("dark") ? "light" : "dark"),
  layout: () => keep("layout", root.classList.contains("layout-fixed") ? "full" : "fixed"),
};

export default (header: HTMLElement) => {
  const click = (event: Event) => {
    const button = (event.target as Element).closest<HTMLElement>("[data-switch]");
    switches[button?.dataset.switch ?? ""]?.();
  };
  const press = (event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== "d" || event.metaKey || event.ctrlKey || event.altKey) return;
    if ((event.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]:not([contenteditable=false])")) return;
    event.preventDefault();
    switches.mode?.();
  };
  header.addEventListener("click", click);
  document.addEventListener("keydown", press);
  return () => {
    header.removeEventListener("click", click);
    document.removeEventListener("keydown", press);
  };
};
