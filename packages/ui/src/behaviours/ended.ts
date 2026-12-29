export async function ended(popup: HTMLElement, lasts: () => boolean): Promise<boolean> {
  while (lasts()) {
    const running = popup.getAnimations({ subtree: true }).filter(({ playState, effect }) => playState !== "finished" && Number.isFinite(effect?.getComputedTiming().endTime));
    if (!running.length) return true;
    const left = Math.max(0, ...running.map(({ currentTime, effect }) => Number(effect?.getComputedTiming().endTime) - Number(currentTime)));
    await Promise.race([Promise.allSettled(running.map(({ finished }) => finished)), new Promise((resolve) => setTimeout(resolve, left + 100))]);
  }
  return false;
}
