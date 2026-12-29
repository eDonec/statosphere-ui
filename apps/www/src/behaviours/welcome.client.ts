const key = "create-welcome";

export default (content: HTMLElement) => {
  const dialog = content.closest("dialog")!;
  const keep = () => {
    try {
      localStorage[key] = "seen";
    } catch {}
  };
  try {
    if (!localStorage[key]) dialog.showModal();
  } catch {}
  dialog.addEventListener("close", keep);
  return () => dialog.removeEventListener("close", keep);
};
