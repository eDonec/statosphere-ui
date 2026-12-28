export default (image: HTMLImageElement) => {
  const show = (event?: unknown) => {
    const loaded = image.naturalWidth > 0 || (event instanceof Event && event.type === "load");
    const status = !image.complete ? "loading" : loaded ? "loaded" : "error";
    if (image.dataset.status === status) return;
    image.dataset.status = status;
    queueMicrotask(() => image.dispatchEvent(new CustomEvent("loadingstatuschange", { bubbles: true, detail: status })));
  };
  const source = new MutationObserver(show);
  source.observe(image, { attributeFilter: ["src", "srcset"] });
  image.addEventListener("load", show);
  image.addEventListener("error", show);
  show();
  return () => {
    source.disconnect();
    image.removeEventListener("load", show);
    image.removeEventListener("error", show);
  };
};
