export function pick(root: ParentNode, value: string): void {
  for (const shown of root.querySelectorAll("[data-slot=select-value]")) shown.textContent = nameOf(shown, value);
  const write = () => {
    for (const store of root.querySelectorAll("select")) store.dataset.value = JSON.stringify(value);
  };
  if (document.readyState === "complete") write();
  else addEventListener("load", write, { once: true });
}

const nameOf = (shown: Element, value: string): string => {
  const list = document.getElementById(shown.closest("button")!.getAttribute("aria-controls")!);
  const option = list?.querySelector<HTMLElement>(`[data-value="${CSS.escape(value)}"]`);
  return option?.dataset.label ?? option?.textContent.trim() ?? value;
};
