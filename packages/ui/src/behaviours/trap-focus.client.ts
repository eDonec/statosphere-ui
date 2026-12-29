import { tabbables } from "../lib/tabbable";

export default (_: HTMLElement, { of: id }: { of: string }) => {
  const dialog = document.getElementById(id)!;
  const keep = (event: KeyboardEvent): void => {
    if (event.key !== "Tab") return;
    const all = tabbables(dialog);
    const at = all.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey ? (at < 1 ? all.at(-1) : undefined) : at === all.length - 1 ? all[0] : undefined;
    if (!next && all.length) return;
    event.preventDefault();
    next?.focus();
  };
  dialog.addEventListener("keydown", keep);
  return () => dialog.removeEventListener("keydown", keep);
};
