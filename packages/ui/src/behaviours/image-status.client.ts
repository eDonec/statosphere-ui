export default (root: HTMLElement) => {
  const tell = (image: HTMLImageElement, status: "loading" | "loaded" | "error") => {
    if (image.dataset.status === status) return;
    image.dataset.status = status;
    queueMicrotask(() => image.dispatchEvent(new CustomEvent("loadingstatuschange", { bubbles: true, detail: status })));
  };
  const show = (event?: Event) => {
    const image = root.querySelector("img");
    if (!image) return;
    const { currentSrc } = image;
    if (!image.complete) tell(image, "loading");
    else if (image.naturalWidth > 0 || event?.type === "load") tell(image, "loaded");
    else if (event?.type === "error" || !currentSrc) tell(image, "error");
    else {
      const settle = (status: "loaded" | "error") => () => void (image.currentSrc === currentSrc && tell(image, status));
      image.decode().then(settle("loaded"), settle("error"));
    }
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
