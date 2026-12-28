interface Turn {
  month: string;
  months: HTMLElement[];
  moving: boolean;
}

export type TurnNames = Record<"caption_after_enter" | "caption_after_exit" | "caption_before_enter" | "caption_before_exit" | "weeks_after_enter" | "weeks_after_exit" | "weeks_before_enter" | "weeks_before_exit", string>;

const kept = new WeakMap<HTMLElement, Turn>();
const part = (from: Element, name: string) => from.querySelector<HTMLElement>(`:scope > [data-animated-${name}], :scope > table > [data-animated-${name}]`);
const months = (root: Element) => [...root.querySelectorAll<HTMLElement>("[data-animated-month]:not([data-animated-month] *)")];
const swap = (element: Element | null, look: string, on: boolean) => look.split(" ").filter(Boolean).forEach((name) => element?.classList.toggle(name, on));

export function animateTurn(root: HTMLElement, month: string, names: TurnNames, still: boolean): void {
  const before = kept.get(root);
  const forward = before !== undefined && month > before.month;
  const [enter, exit] = forward ? (["after_enter", "before_exit"] as const) : (["before_enter", "after_exit"] as const);
  const current = months(root);
  const copies = current.map((element) => {
    const copy = element.cloneNode(true) as HTMLElement;
    copy.querySelector("[data-animated-month]")?.remove();
    copy.style.cssText = "";
    for (const side of ["after_enter", "before_enter"] as const) {
      swap(part(copy, "caption"), names[`caption_${side}`], false);
      swap(part(copy, "weeks"), names[`weeks_${side}`], false);
    }
    return copy;
  });
  const turn: Turn = { month, months: copies, moving: before?.moving ?? false };
  kept.set(root, turn);
  if (!before || before.moving || month === before.month || still || before.months.length !== current.length) return;

  turn.moving = true;
  root.style.isolation = "isolate";
  const nav = root.querySelector<HTMLElement>("[data-animated-nav]");
  if (nav) nav.style.zIndex = "1";
  current.forEach((element, index) => {
    const old = before.months[index] as HTMLElement;
    const caption = part(element, "caption");
    const weeks = part(element, "weeks");
    const days = part(old, "weekdays");
    Object.assign(element.style, { position: "relative", overflow: "hidden" });
    swap(caption, names[`caption_${enter}`], true);
    swap(weeks, names[`weeks_${enter}`], true);
    Object.assign(old.style, { pointerEvents: "none", position: "absolute", overflow: "hidden" });
    old.setAttribute("aria-hidden", "true");
    if (days) days.style.opacity = "0";
    swap(part(old, "caption"), names[`caption_${exit}`], true);
    swap(part(old, "weeks"), names[`weeks_${exit}`], true);
    part(old, "caption")?.addEventListener("animationend", () => {
      (kept.get(root) as Turn).moving = false;
      root.style.isolation = "";
      if (nav) nav.style.zIndex = "";
      Object.assign(element.style, { position: "", overflow: "" });
      swap(caption, names[`caption_${enter}`], false);
      swap(weeks, names[`weeks_${enter}`], false);
      old.remove();
    });
    element.prepend(old);
  });
}
