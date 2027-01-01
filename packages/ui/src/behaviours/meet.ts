type Bind = (trigger: HTMLElement) => void;

const names = ["popovertarget", "aria-controls", "data-popup"];
const looks = names.map((name) => `[${name}]`).join();
const events = ["pointerenter", "pointerover", "pointerdown", "focusin", "keydown", "click"];
const waiting = new Map<string, Set<Bind>>();

function look({ target }: Event): void {
  for (let trigger: HTMLElement | null | undefined = (target as Element).closest?.<HTMLElement>(looks); trigger; trigger = trigger.parentElement?.closest<HTMLElement>(looks))
    for (const name of names) for (const bind of waiting.get(`${name} ${trigger.getAttribute(name)}`) ?? []) bind(trigger);
}

export function meet(popup: HTMLElement, signal: AbortSignal, bind: Bind, by = names.slice(0, 2)): Bind {
  const met = new WeakSet<Element>();
  const once: Bind = (trigger) => {
    if (met.has(trigger)) return;
    met.add(trigger);
    bind(trigger);
  };
  if (!waiting.size) for (const name of events) document.addEventListener(name, look, true);
  const keys = by.map((name) => `${name} ${popup.id}`);
  for (const key of keys) waiting.set(key, (waiting.get(key) ?? new Set()).add(once));
  signal.addEventListener("abort", () => {
    for (const key of keys) {
      waiting.get(key)!.delete(once);
      if (!waiting.get(key)!.size) waiting.delete(key);
    }
    if (!waiting.size) for (const name of events) document.removeEventListener(name, look, true);
  });
  return once;
}
