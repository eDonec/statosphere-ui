export default (root: HTMLElement) => {
  const focus = ({ target }: MouseEvent) => {
    const pressed = target as Element;
    if (pressed.closest("[data-slot=input-group-addon]") && !pressed.closest("button")) root.querySelector<HTMLElement>("input, textarea")?.focus();
  };
  root.addEventListener("click", focus);
  return () => root.removeEventListener("click", focus);
};
