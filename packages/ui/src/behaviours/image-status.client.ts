export default (root: HTMLElement) => {
  const show = (event?: Event) => {
    const image = root.querySelector("img");
    if (!image) return;
    const loaded = image.naturalWidth > 0 || event?.type === "load";
    const status = !image.complete ? "loading" : loaded ? "loaded" : "error";
    if (image.dataset.status === status) return;
    image.dataset.status = status;
    queueMicrotask(() => image.dispatchEvent(new CustomEvent("loadingstatuschange", { bubbles: true, detail: status })));
  };
  const source = new MutationObserver((changes) => {
    for (const { attributeName, oldValue, target } of changes)
      if (attributeName === "data-delay" && oldValue === null) (target as HTMLElement).dataset.ready = "";
    show();
  });
  source.observe(root, { attributeFilter: ["src", "srcset", "data-delay"], attributeOldValue: true, childList: true, subtree: true });
  root.addEventListener("load", show, true);
  root.addEventListener("error", show, true);
  show();
  return () => {
    source.disconnect();
    root.removeEventListener("load", show, true);
    root.removeEventListener("error", show, true);
  };
};
