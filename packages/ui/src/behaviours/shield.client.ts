import { shield } from "./shield";

export default (_: HTMLElement, { of, field }: { of: string; field?: boolean }) => {
  const stop = new AbortController();
  const popup = document.getElementById(of)!;
  const around = (): Element | null | undefined => {
    const input = document.querySelector(`[data-input-of="${of}"]`);
    return popup.contains(input) ? undefined : (input?.closest("[data-chips-of],[data-slot=input-group]") ?? input);
  };
  const turn = shield(popup, stop.signal, field ? around : undefined);
  if (popup.matches(":popover-open")) turn({ target: popup, newState: "open" });
  return () => stop.abort();
};
