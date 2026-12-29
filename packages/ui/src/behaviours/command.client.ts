import { type CommandChange, score } from "../lib/command";

export interface CommandOptions {
  id: string;
  filter: boolean;
  loop: boolean;
  still: boolean;
  vim: boolean;
}

const slot = (name: string): string => `[data-slot=command-${name}]`;

export default (label: HTMLElement, { id, filter, loop, still, vim }: CommandOptions) => {
  const stop = new AbortController();
  const root = label.parentElement!;
  const controlled = "controlled" in root.dataset;
  const first = root.dataset.value;
  const derived = new WeakSet<Element>();
  const out = new WeakSet<Element>();
  let shown: HTMLElement[] = [];
  let placed: HTMLElement[] = [];
  let current: HTMLElement | undefined;
  let wanted: HTMLElement | undefined;
  let sizer: Element | null | undefined;
  let named = 0;
  let last: string | undefined;
  let begun: string | undefined;
  let top = 0;

  const find = <Found extends HTMLElement>(name: string): Found | null => root.querySelector<Found>(slot(name));
  const all = (name: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(slot(name))];
  const groupOf = (item: Element | undefined): HTMLElement | null => item?.closest<HTMLElement>(slot("group")) ?? null;
  const forced = (element: HTMLElement | null): boolean => !!element && "forceMount" in element.dataset;

  const name = (element: HTMLElement): void => {
    if (!derived.has(element) && element.dataset.value !== undefined) return;
    derived.add(element);
    const text = (element.querySelector("[cmdk-group-heading]") ?? element).textContent.trim();
    if (element.dataset.value !== text) element.dataset.value = text;
  };
  const hide = (element: HTMLElement, away: boolean): void => {
    if (away && !element.hidden) out.add(element);
    if (away || out.delete(element)) element.hidden = away;
  };
  const topOf = (element: HTMLElement, within: Element | null | undefined): HTMLElement => {
    let top = element;
    for (let up = element.parentElement; up && up !== within; up = up.parentElement) if (getComputedStyle(up).display !== "contents") top = up;
    return top;
  };
  const place = (elements: HTMLElement[], within: Element | null | undefined, rankOf: (element: HTMLElement) => number): HTMLElement[] => {
    const tops = Map.groupBy(elements, (element) => topOf(element, within));
    const best = (all: HTMLElement[]): number => Math.max(...all.map(rankOf));
    return [...tops]
      .sort(([, a], [, b]) => best(b) - best(a))
      .flatMap(([top, own]) => {
        placed.push(top);
        top.style.order = `${placed.length}`;
        return own;
      });
  };

  const reveal = (item: HTMLElement): void => {
    const at = shown.indexOf(item);
    if (groupOf(shown[at - 1]) !== groupOf(item)) groupOf(item)?.querySelector("[cmdk-group-heading]")?.scrollIntoView({ block: "nearest" });
    item.scrollIntoView({ block: "nearest" });
  };
  const center = (): void => {
    const list = find("list");
    if (!list || !current) return;
    const [inner, outer] = [current.getBoundingClientRect(), list.getBoundingClientRect()];
    if (inner.top < outer.top || inner.bottom > outer.bottom) list.scrollTop += inner.top - outer.top - (outer.height - inner.height) / 2;
    top = list.scrollTop;
  };
  const follow = (): void => {
    const value = root.dataset.value;
    const next = wanted?.isConnected && wanted.dataset.value === value ? wanted : value ? all("item").find((item) => item.dataset.value === value) : undefined;
    if (next !== current) {
      if (current) current.ariaSelected = "false";
      current = next;
    }
    if (next) {
      next.ariaSelected = "true";
      next.id ||= `${id}-${(named += 1)}`;
    }
    for (const element of [find("input"), find("list")]) {
      if (next) element?.setAttribute("aria-activedescendant", next.id);
      else element?.removeAttribute("aria-activedescendant");
    }
  };
  const choose = (item: HTMLElement | undefined, event?: Event, show = false): void => {
    const value = item?.dataset.value ?? "";
    if (value !== (root.dataset.value ?? "")) {
      const change: CommandChange = new CustomEvent("commandchange", { cancelable: true, detail: { value, event } });
      if (!root.dispatchEvent(change)) return;
      if (!controlled) root.dataset.value = value;
    }
    wanted = item;
    follow();
    if (show && item) reveal(item);
    if (document.activeElement === root) (find("input") ?? find("list"))?.focus({ preventScroll: true });
  };

  const refresh = (event?: Event): void => {
    const input = find<HTMLInputElement>("input");
    const typed = input?.dataset.search ?? input?.value ?? "";
    const search = filter ? typed : "";
    const searched = last !== undefined && typed !== last;
    last = typed;
    const items = all("item");
    const groups = all("group");
    for (const element of [...items, ...groups]) name(element);
    const sieve = { test: (value: string, wanted: string, keywords?: string[]): number => score(keywords ? `${value} ${keywords.join(" ")}` : value, wanted) };
    if (search) root.dispatchEvent(new CustomEvent("filter", { detail: sieve }));
    const ranks = new Map<Element | null, number>();
    let matches = 0;
    for (const item of items) {
      const { value, keywords } = item.dataset;
      const rank = search ? sieve.test(value!, search, keywords?.split("\n")) : 1;
      const group = groupOf(item);
      const stays = forced(item) || forced(group);
      ranks.set(item, rank);
      ranks.set(group, Math.max(ranks.get(group) ?? 0, rank));
      if (rank && !stays) matches += 1;
      hide(item, !rank && !stays);
    }
    for (const group of groups) hide(group, !!search && !ranks.get(group) && !forced(group));
    for (const separator of all("separator")) hide(separator, !!typed && !("alwaysRender" in separator.dataset));
    for (const empty of all("empty")) empty.hidden = matches > 0;

    for (const element of placed) element.style.order = "";
    placed = [];
    let order = items;
    if (search) {
      const within = find("list")?.firstElementChild;
      const rankOf = (element: HTMLElement): number => ranks.get(element) ?? 0;
      const own = Map.groupBy(items, groupOf);
      order = [
        ...place(own.get(null) ?? [], within, rankOf),
        ...place(groups, within, rankOf).flatMap((group) => place(own.get(group) ?? [], group.lastElementChild, rankOf)),
      ];
    }
    shown = order.filter((item) => item.ariaDisabled !== "true" && !item.hidden && !groupOf(item)?.hidden);
    if (searched || !root.dataset.value || (current && !shown.includes(current))) choose(shown[0], event, searched);
    else if (current && derived.has(current)) choose(current);
    else follow();

    const measured = find("list")?.firstElementChild;
    if (measured === sizer) return;
    sizer = measured;
    sizes.disconnect();
    if (measured) sizes.observe(measured);
  };
  const sizes = new ResizeObserver(([entry]) => {
    const inner = entry!.target as HTMLElement;
    inner.parentElement!.style.setProperty("--cmdk-list-height", `${inner.offsetHeight.toFixed(1)}px`);
    if (begun && last === begun) refresh();
    if (inner.parentElement!.scrollTop === top) center();
  });
  const changes = new MutationObserver((records) => {
    if (records.some(({ target }) => target !== root)) refresh();
    const before = current;
    follow();
    if (current && current !== before && current !== wanted) reveal(current);
  });

  const listen = <Name extends keyof HTMLElementEventMap>(to: EventTarget, type: Name, run: (event: HTMLElementEventMap[Name]) => void): void =>
    to.addEventListener(type, run as EventListener, stop);
  const itemOf = (event: Event): HTMLElement | undefined => {
    const item = (event.target as Element).closest<HTMLElement>(slot("item"));
    return item && item.ariaDisabled !== "true" ? item : undefined;
  };
  const run = (item: HTMLElement, event: Event): void => {
    choose(item, event);
    const detail = { value: item.dataset.value!, event };
    item.dispatchEvent(new CustomEvent("commandselect", { detail }) satisfies CommandChange);
  };

  listen(root, "input", (event) => {
    if (event.target === find("input") && !("search" in (event.target as HTMLElement).dataset)) refresh(event);
  });
  listen(root, "pointermove", (event) => {
    const item = itemOf(event);
    if (item && !still && item !== current) choose(item, event);
  });
  listen(root, "click", (event) => {
    const item = itemOf(event);
    if (item && !event.defaultPrevented) run(item, event);
  });
  listen(root, "keydown", (event) => {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
    const { key } = event;
    const plain = vim && event.ctrlKey;
    const step = key === "ArrowDown" || (plain && (key === "n" || key === "j")) ? 1 : key === "ArrowUp" || (plain && (key === "p" || key === "k")) ? -1 : 0;
    const at = current ? shown.indexOf(current) : -1;
    let to: HTMLElement | undefined;
    if (key === "Enter") {
      event.preventDefault();
      if (current && current.ariaDisabled !== "true") run(current, event);
      return;
    }
    if (key === "Home" || (step < 0 && event.metaKey)) to = shown[0];
    else if (key === "End" || (step > 0 && event.metaKey)) to = shown.at(-1);
    else if (step) {
      if (event.altKey && groupOf(current)) {
        const beyond = step > 0 ? shown.slice(at + 1) : shown.slice(0, at).reverse();
        const group = groupOf(beyond.find((item) => groupOf(item) && groupOf(item) !== groupOf(current)));
        to = group ? shown.find((item) => groupOf(item) === group) : undefined;
      }
      to ??= shown[at + step] ?? (loop ? shown.at(step > 0 ? 0 : -1) : undefined);
    } else return;
    event.preventDefault();
    if (to) choose(to, event, true);
  });

  const layer = root.closest<HTMLElement>("dialog,[popover]");
  if (layer) {
    listen(layer, "beforetoggle", (event) => {
      if (event.target !== layer || (event as ToggleEvent).newState !== "open") return;
      const input = find<HTMLInputElement>("input");
      if (input) input.autofocus = true;
      if (input && !("search" in input.dataset)) input.value = last = "";
      if (!controlled) {
        if (first) root.dataset.value = first;
        else delete root.dataset.value;
        if (current) current.ariaSelected = "false";
        wanted = current = undefined;
      }
      refresh();
    });
    listen(layer, "toggle", (event) => event.target === layer && center());
  }

  refresh();
  begun = last;
  center();
  changes.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: ["data-value", "data-keywords", "data-force-mount", "data-search", "aria-disabled"],
  });

  return () => {
    stop.abort();
    changes.disconnect();
    sizes.disconnect();
  };
};
