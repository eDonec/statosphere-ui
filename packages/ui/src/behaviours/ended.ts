export async function ended(popup: HTMLElement, lasts: () => boolean): Promise<boolean> {
  while (lasts()) {
    const running = popup.getAnimations({ subtree: true }).filter(({ playState, effect }) => playState !== "finished" && effect?.getComputedTiming().endTime !== Infinity);
    if (!running.length) return true;
    await Promise.allSettled(running.map(({ finished }) => finished));
  }
  return false;
}
