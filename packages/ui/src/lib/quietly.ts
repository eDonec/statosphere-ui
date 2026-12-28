const types = ["focus", "blur", "focusin", "focusout"];
const stop = (event: Event): void => event.stopImmediatePropagation();

export const quietly = (moveFocus: () => void): void => {
  for (const type of types) addEventListener(type, stop, true);
  moveFocus();
  for (const type of types) removeEventListener(type, stop, true);
};
