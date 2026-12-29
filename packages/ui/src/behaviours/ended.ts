const over = ({ currentTime, effect, finished }: Animation): Promise<unknown> =>
  Promise.race([finished.catch(() => {}), new Promise((resolve) => setTimeout(resolve, Math.max(0, Number(effect?.getComputedTiming().endTime) - Number(currentTime)) + 100))]);

export async function ended(popup: HTMLElement, lasts: () => boolean): Promise<boolean> {
  while (lasts()) {
    const running = popup.getAnimations({ subtree: true }).filter(({ playState, effect }) => playState !== "finished" && Number.isFinite(effect?.getComputedTiming().endTime));
    if (!running.length) return true;
    await Promise.all(running.map(over));
  }
  return false;
}
