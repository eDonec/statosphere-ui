export function forwardKeys(): void {
  addEventListener("keydown", (event) => {
    const { key, ctrlKey, metaKey, shiftKey, altKey, target } = event;
    const command = ctrlKey || metaKey;
    const name = key.toLowerCase();
    const isNavigation = command && (name === "k" || name === "p");
    if (altKey || event.defaultPrevented || !(isNavigation || (command ? "zy" : "ord").includes(name))) return;
    if (!isNavigation && (target as Element).closest("input, textarea, select, [contenteditable]:not([contenteditable=false])")) return;
    event.preventDefault();
    parent.document.body.dispatchEvent(new (parent as typeof globalThis & Window).KeyboardEvent("keydown", { key, ctrlKey, metaKey, shiftKey, bubbles: true, cancelable: true }));
  });
}
