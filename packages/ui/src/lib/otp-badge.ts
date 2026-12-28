const managers = ["[data-lastpass-icon-root]", "com-1password-button", "[data-dashlanecreated]", '[style$="2147483647 !important;"]'].join();
const room = 40;

const free = (box: HTMLElement): number => {
  const { right } = box.getBoundingClientRect();
  for (let around: HTMLElement | null = box; around; around = around.parentElement) {
    if (getComputedStyle(around).overflowX !== "visible") return around.getBoundingClientRect().left + around.clientLeft + around.clientWidth - right;
  }
  return document.documentElement.clientWidth - right;
};

export const pushBadge = (box: HTMLElement, input: HTMLInputElement): (() => void) => {
  const probe = () => {
    const { right, top, height } = box.getBoundingClientRect();
    const found = document.querySelector(managers) ?? document.elementFromPoint(right - 18, top + height / 2);
    const pushes = found !== null && found !== input && !box.contains(found) && free(box) >= room;
    input.style.width = pushes ? `calc(100% + ${room}px)` : "";
    input.style.clipPath = pushes ? `inset(0 ${room}px 0 0)` : "";
  };
  const timers = [0, 2000, 5000].map((after) => setTimeout(probe, after));
  addEventListener("resize", probe);
  return () => {
    timers.forEach(clearTimeout);
    removeEventListener("resize", probe);
  };
};
