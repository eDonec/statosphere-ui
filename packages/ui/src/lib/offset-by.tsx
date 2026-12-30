import { opener } from "../behaviours/popup";
import type { Align, OffsetFunction, Side } from "./placement";

const middle = (from: number, to: number): number => (from + to) / 2;

function alignOf(popup: HTMLElement, anchor: DOMRect, side: string): Align {
  const box = popup.getBoundingClientRect();
  const across = side === "top" || side === "bottom";
  const wanted = (popup.dataset.wantedAlign ??= popup.dataset.align!) as Align;
  const rtl = across && getComputedStyle(popup).direction === "rtl";
  const [from, to, near, far] = across ? [box.left, box.right, anchor.left, anchor.right] : [box.top, box.bottom, anchor.top, anchor.bottom];
  const gaps: Record<Align, number> = { start: Math.abs(rtl ? to - far : from - near), center: Math.abs(middle(from, to) - middle(near, far)), end: Math.abs(rtl ? from - near : to - far) };
  return (Object.keys(gaps) as Align[]).reduce((best, each) => (gaps[each] < gaps[best] - 1 ? each : best), wanted);
}

export function OffsetBy({ id, side, align }: { id: string; side?: OffsetFunction; align?: OffsetFunction }) {
  $effect(() => {
    const popup = document.getElementById(id)!;
    const place = () => {
      const trigger = document.querySelector(`body > span[style*="--${id};"]`) ?? document.querySelector(`[data-popup="${id}"][data-popup-open]`) ?? opener(popup) ?? document.querySelector(`[data-popup="${id}"],[data-input-of="${id}"]`);
      if (!trigger || !popup.matches(":popover-open")) return;
      const anchor = trigger.getBoundingClientRect();
      const at = popup.dataset.side as Side;
      const data = {
        side: at,
        align: alignOf(popup, anchor, at),
        anchor: { width: anchor.width, height: anchor.height },
        positioner: { width: popup.offsetWidth, height: popup.offsetHeight },
      };
      if (side) popup.style.setProperty("--side-offset", `${side(data)}px`);
      if (align) popup.style.setProperty("--align-offset", `${align(data)}px`);
    };
    const sizes = new ResizeObserver(place);
    const sides = new MutationObserver(place);
    const soon = () => requestAnimationFrame(place);
    popup.addEventListener("beforetoggle", soon);
    sizes.observe(popup);
    sides.observe(popup, { attributeFilter: ["data-side"] });
    return () => {
      popup.removeEventListener("beforetoggle", soon);
      sizes.disconnect();
      sides.disconnect();
    };
  });
  return <span hidden />;
}
