export default (button: HTMLButtonElement) => {
  const status = button.nextElementSibling;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const show = (copied: boolean) => {
    button.toggleAttribute("data-copied", copied);
    button.ariaLabel = copied ? "Copied" : "Copy";
    if (status) status.textContent = copied ? "Copied" : "";
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(button.value);
    } catch {
      return;
    }
    clearTimeout(timer);
    show(true);
    timer = setTimeout(show, 2000, false);
  };

  button.addEventListener("click", copy);
  return () => {
    clearTimeout(timer);
    button.removeEventListener("click", copy);
  };
};
