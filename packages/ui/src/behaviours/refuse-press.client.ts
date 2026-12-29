const presses = ["click", "pointerdown", "mousedown", "keydown", "keyup"];

export default (element: HTMLElement) => {
  const refuse = (event: Event) => {
    if (element.ariaDisabled !== "true") return;
    event.stopImmediatePropagation();
    if ((event as KeyboardEvent).key !== "Tab") event.preventDefault();
  };
  for (const press of presses) element.addEventListener(press, refuse, true);
  return () => {
    for (const press of presses) element.removeEventListener(press, refuse, true);
  };
};
