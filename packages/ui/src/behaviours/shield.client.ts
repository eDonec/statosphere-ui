import { shield } from "./shield";

export default (_: HTMLElement, { of }: { of: string }) => {
  const stop = new AbortController();
  const popup = document.getElementById(of)!;
  const turn = shield(popup, stop.signal);
  if (popup.matches(":popover-open")) turn({ target: popup, newState: "open" });
  return () => stop.abort();
};
