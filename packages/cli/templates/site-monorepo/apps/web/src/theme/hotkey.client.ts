export default (body: HTMLElement) => {
  const root = document.documentElement;

  const toggle = (event: KeyboardEvent) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.key?.toLowerCase() !== "d") return;
    const target = event.target as HTMLElement;
    if (target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true']")) return;

    const theme = root.classList.contains("dark") ? "light" : "dark";
    try {
      localStorage.setItem("theme", theme);
    } catch {
      return;
    }
    const still = new CSSStyleSheet();
    still.replaceSync("*,*::before,*::after{transition:none!important}");
    document.adoptedStyleSheets.push(still);
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    getComputedStyle(body).color;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter((sheet) => sheet !== still);
      }),
    );
  };

  body.addEventListener("keydown", toggle);
  return () => body.removeEventListener("keydown", toggle);
};
