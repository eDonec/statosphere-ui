export const quietly = (moveFocus: () => void): void => {
  const hush = new AbortController();
  for (const type of ["focus", "blur", "focusin", "focusout"]) addEventListener(type, (event) => event.stopImmediatePropagation(), { capture: true, signal: hush.signal });
  moveFocus();
  hush.abort();
};
