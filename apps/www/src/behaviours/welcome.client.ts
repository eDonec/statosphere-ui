const key = "create-welcome";

export default (content: HTMLElement) => {
  const dialog = content.closest("dialog")!;
  const keep = () => {
    try {
      localStorage[key] = "seen";
    } catch {}
    const start = document.querySelector("header")!;
    start.tabIndex = -1;
    start.focus({ preventScroll: true });
    start.removeAttribute("tabindex");
  };
  try {
    if (!localStorage[key]) dialog.showModal();
  } catch {}
  dialog.addEventListener("close", keep);
  return () => dialog.removeEventListener("close", keep);
};
