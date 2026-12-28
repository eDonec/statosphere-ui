export default (root: HTMLElement) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const copy = async (event: MouseEvent) => {
    const button = (event.target as Element).closest("button");
    if (!button) return;
    await navigator.clipboard.writeText(button.value || (root.closest("figure")?.querySelector("pre")?.textContent ?? ""));
    clearTimeout(timer);
    button.dataset["copied"] = "";
    timer = setTimeout(() => delete button.dataset["copied"], 2000);
  };
  root.addEventListener("click", copy);
  return () => {
    clearTimeout(timer);
    root.removeEventListener("click", copy);
  };
};
