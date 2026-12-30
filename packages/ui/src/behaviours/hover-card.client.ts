import { type HoverOptions, startHover } from "./hover";
import { isRtl, type Point } from "./place";

const shift = (from: number, to: number, start: number, end: number, at: number): number => (from - start) * (1 - at) + (to - end) * at;

function reachLine(popup: HTMLElement, trigger: HTMLElement, at: Point | undefined): void {
  const lines = [...trigger.getClientRects()];
  const { side = "", align = "" } = popup.dataset;
  const before = ["top", "left"].includes(side);
  const box = trigger.getBoundingClientRect();
  const along = { start: 0, end: 1 }[align] ?? 0.5;
  const rtl = isRtl(popup);
  const down = side === "top" || side === "bottom";
  const west = side === "left" || side === (rtl ? "inline-end" : "inline-start");
  const outermost = lines.filter((line) => (west ? line.left === box.left : line.right === box.right));
  const line =
    lines.find(({ left, right, top, bottom }) => at && at[0] > left - 2 && at[0] < right + 2 && at[1] > top - 2 && at[1] < bottom + 2) ??
    (at && lines.length === 2 && lines[0]!.left > lines[1]!.right
      ? box
      : down || !outermost[0]
        ? lines.at(before ? 0 : -1)!
        : { left: box.left, right: box.right, top: outermost[0].top, bottom: outermost.at(-1)!.bottom });
  const x = down ? (rtl ? 1 - along : along) : west ? 0 : 1;
  const y = down ? (before ? 0 : 1) : along;
  popup.style.translate = lines[1] ? `${shift(line.left, line.right, box.left, box.right, x)}px ${shift(line.top, line.bottom, box.top, box.bottom, y)}px` : "";
}

export default (element: HTMLElement, options: HoverOptions = {}) => startHover(element, options, reachLine);
