import { isRtl } from "./popup";

export interface MenubarOptions {
  still?: boolean;
  vertical?: boolean;
}

export default (bar: HTMLElement, { still, vertical }: MenubarOptions) => {
  const stop = new AbortController();
  const { signal } = stop;
  let from: HTMLElement | null = null;
  let since = 0;

  const triggers = [...bar.querySelectorAll<HTMLButtonElement>("[popovertarget]")].filter((trigger) => trigger.closest("[role=menubar]") === bar);
  const enabled = triggers.filter((trigger) => !trigger.disabled);
  const triggerOf = (node: EventTarget | null): HTMLButtonElement | undefined => enabled.find((trigger) => trigger.contains(node as Node));
  const menuOf = (trigger: HTMLElement): HTMLElement => document.getElementById(trigger.getAttribute("popovertarget")!)!;
  const isOpen = (trigger: HTMLElement): boolean => menuOf(trigger).matches(":popover-open");

  const rest = (at: HTMLElement | undefined): void => {
    for (const trigger of triggers) trigger.tabIndex = trigger === at ? 0 : -1;
  };
  const turnTo = (trigger: HTMLElement, first: boolean): void => {
    const menu = menuOf(trigger);
    trigger.focus({ preventScroll: true });
    if ("modal" in menu.dataset) menu.dataset.modal = "";
    menu.showPopover();
    ((first && [...menu.querySelectorAll<HTMLElement>("[role^=menuitem]")].find((item) => item.checkVisibility())) || menu).focus();
  };
  const listen = <Name extends keyof HTMLElementEventMap>(to: EventTarget, name: Name, run: (event: HTMLElementEventMap[Name]) => void, capture = false): void =>
    to.addEventListener(name, run as EventListener, { signal, capture });

  const move = (event: KeyboardEvent): void => {
    const { key } = event;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const own = triggerOf(event.target);
    const current = own ?? enabled.find(isOpen);
    if (!current) return;
    const forward = isRtl(bar) ? "ArrowLeft" : "ArrowRight";
    const back = isRtl(bar) ? "ArrowRight" : "ArrowLeft";
    const at = enabled.indexOf(current);
    const last = enabled.length - 1;
    const step = key === (vertical ? "ArrowDown" : forward) ? 1 : key === (vertical ? "ArrowUp" : back) ? -1 : 0;
    if (vertical && own && key === forward) turnTo(own, true);
    else if (vertical && !own && key === back) menuOf(current).hidePopover();
    else if (own && key === "Home") enabled[0]!.focus();
    else if (own && key === "End") enabled[last]!.focus();
    else if (step && (own || !vertical)) {
      const next = enabled[still ? Math.max(0, Math.min(at + step, last)) : (at + step + enabled.length) % enabled.length]!;
      if (enabled.some(isOpen)) next !== current && turnTo(next, true);
      else next.focus();
    } else return;
    event.preventDefault();
  };

  listen(bar, "focusin", (event) => {
    const trigger = triggerOf(event.target);
    if (trigger) rest(trigger);
  });
  listen(
    bar,
    "keydown",
    (event) => {
      if (!vertical || !triggerOf(event.target) || !/^Arrow(Down|Up)$/.test(event.key)) return;
      event.stopPropagation();
      move(event);
    },
    true,
  );
  listen(bar, "keydown", move);

  listen(bar, "pointermove", (event) => {
    const trigger = triggerOf(event.target);
    if (event.pointerType === "mouse" && trigger && !isOpen(trigger) && enabled.some(isOpen)) turnTo(trigger, false);
  });
  listen(bar, "pointerdown", (event) => {
    from = triggerOf(event.target) ?? null;
    since = event.timeStamp;
  });
  listen(document, "pointerup", (event) => {
    const item = (event.target as Element).closest<HTMLElement>("[role^=menuitem]");
    if (from && event.timeStamp - since > 200 && item && bar.contains(item) && !triggerOf(item) && !menuOf(from).contains(item)) item.click();
    from = null;
  });
  rest(enabled[0]);

  return () => stop.abort();
};
