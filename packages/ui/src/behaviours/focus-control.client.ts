export default (root: HTMLElement) => {
  const focus = ({ target }: MouseEvent) => {
    if ((target as Element).closest("button")) return;
    root.parentElement?.querySelector<HTMLElement>("input, textarea")?.focus();
  };
  root.addEventListener("click", focus);
  return () => root.removeEventListener("click", focus);
};
