export const rove = (event: KeyboardEvent, items: readonly HTMLElement[], { vertical = false, loop = true } = {}): HTMLElement | undefined => {
  if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
  const at = items.indexOf(event.target as HTMLElement);
  const last = items.length - 1;
  const forwards = vertical ? "ArrowDown" : (event.target as HTMLElement).matches(":dir(rtl)") ? "ArrowLeft" : "ArrowRight";
  const backwards = vertical ? "ArrowUp" : forwards === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
  const to =
    event.key === "Home" ? 0
    : event.key === "End" ? last
    : event.key === forwards ? (at < last ? at + 1 : loop ? 0 : at)
    : event.key === backwards ? (at > 0 ? at - 1 : loop ? last : at)
    : -1;
  const next = items[to];
  if (at < 0 || !next) return;
  event.preventDefault();
  next.focus();
  return next;
};
