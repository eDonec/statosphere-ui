import type { Naming } from "../lib/name-by";
import { keyOf, wordsOf } from "../lib/value";
import { write as patch } from "../lib/write";
import { ended } from "./ended";
import { partsOf } from "./parts";

export interface Choice {
  options(): HTMLElement[];
  keys(): string[];
  valueOf(key: string, option?: HTMLElement): unknown;
  labelOf(key: string, option?: HTMLElement): string;
  report(name: string, detail: unknown): boolean;
  ask(open: boolean): boolean;
  commit(next: readonly string[]): boolean;
  waits(): boolean;
  ready(run: () => void): void;
  draw(shown: HTMLElement, empty: readonly Node[]): void;
}

export const nameOf = (option: HTMLElement): string => (option.dataset.name ?? option.textContent).trim();
export const optionAt = (node: EventTarget | null): HTMLElement | null => (node as Element).closest<HTMLElement>("[role=option]");
export const isOff = (option: Element): boolean => option.ariaDisabled === "true";

export const idle = (run: () => void): unknown => (globalThis.requestIdleCallback ?? setTimeout)(run);

export interface ChoiceOptions {
  store: Naming;
  list: HTMLElement;
  signal: AbortSignal;
  render(): void;
  show(): void;
  hide(): void;
  isOpen(): boolean;
  fixed(): boolean;
  prune?: boolean;
  type?(text: string): void;
}

export function choice({ store, list, signal, render, show, hide, isOpen, fixed, prune, type }: ChoiceOptions): Choice {
  const options = (): HTMLElement[] => [...list.querySelectorAll<HTMLElement>("[role=option][data-value]")];
  const optionOf = (key: string): HTMLElement | undefined => options().find((option) => option.dataset.value === key);
  const keys = (): string[] => [...store.selectedOptions].map((option) => option.value);
  const labels = new Map([...store.options].map((option) => [option.value, option.label]));
  const jsons = new Map([...store.options].map((option) => [option.value, option.dataset.json]));
  let kept = keys();
  const first = kept;
  let had = new Set<string>();
  const late = list.querySelector<HTMLElement>("[data-late]");
  const hidden = late?.querySelector("template")?.content;
  const waiting: (() => void)[] = [];
  const waits = (): boolean => late?.dataset.late !== undefined;
  const ready = (run: () => void): void => {
    if (!waits() && !waiting.length) return run();
    waiting.push(run);
    if (waits()) late!.dispatchEvent(new Event("listcome"));
  };

  const write = (next: readonly string[]): void => {
    for (const key of next) {
      const option = [...store.options].find((other) => other.value === key) ?? store.appendChild(new Option("", key));
      if (store.multiple) store.append(option);
    }
    for (const option of store.options) option.selected = next.includes(option.value);
    if (!next.length) store.selectedIndex = -1;
    if (store.required) {
      store.required = false;
      store.required = true;
    }
    kept = keys();
  };
  const update = (): void => {
    kept = keys();
    for (const option of options()) option.ariaSelected = `${kept.includes(option.dataset.value!)}`;
    store.toggleAttribute("data-picked", !!kept.join(""));
    render();
  };
  const valueOf = (key: string, option = optionOf(key)): unknown => {
    const json = option?.dataset.json ?? jsons.get(key);
    return json ? JSON.parse(json) : key || (option ? "" : null);
  };
  const labelOf = (key: string, option = optionOf(key)): string => {
    if (!option) return labels.get(key) || key;
    return option.dataset.label === "" ? option.textContent : (option.dataset.label ?? key);
  };
  const report = (name: string, detail: unknown): boolean => store.dispatchEvent(new CustomEvent(name, { bubbles: name === "change", cancelable: true, detail }));
  const ask = (open: boolean): boolean => {
    const held = (): boolean => store.dataset.open === `${open}`;
    return held() || (report("beforetoggle", open) && (store.dataset.open === undefined || held()));
  };
  const given = (): unknown[] => {
    const wanted = JSON.parse(store.dataset.value!) as unknown;
    return (store.multiple ? wanted : [wanted]) as unknown[];
  };
  const known = (one: unknown): string | undefined => {
    const json = JSON.stringify(one);
    const key = options().find((option) => (option.dataset.json ?? JSON.stringify(option.dataset.value)) === json)?.dataset.value ?? [...jsons].find(([key, own]) => (own ?? (waits() ? JSON.stringify(key) : undefined)) === json)?.[0];
    return key ?? (one === null ? "" : undefined);
  };
  const take = (): void => {
    if (store.dataset.value === undefined) return;
    write(
      given().map((one) => {
        const json = JSON.stringify(one);
        const own = known(one);
        if (own !== undefined) return own;
        const { key = keyOf(one), label = wordsOf(one) } = store.naming?.(one) ?? {};
        jsons.set(key, json);
        labels.set(key, label);
        return key;
      }),
    );
  };
  const commit = (next: readonly string[]): boolean => {
    const values = next.map((key) => valueOf(key));
    const agreed = report("change", store.multiple ? values : (values[0] ?? null));
    if (agreed && store.dataset.value === undefined) write(next);
    else take();
    update();
    return agreed;
  };
  const fill = (): void => {
    const known = new Set([...store.options].map(({ value }) => value));
    const all = options();
    had = new Set(all.map((option) => option.dataset.value!));
    store.append(...all.filter(({ dataset }) => !known.has(dataset.value!) && known.add(dataset.value!)).map((option) => new Option(nameOf(option), option.dataset.value, false, false)));
  };

  store.addEventListener(
    "change",
    (event) => {
      if (event instanceof CustomEvent) return;
      event.stopImmediatePropagation();
      const next = keys();
      write(kept);
      if (!fixed()) commit(next);
    },
    { signal, capture: true },
  );
  store.form?.addEventListener("reset", () => setTimeout(update), { signal });

  const follow = new MutationObserver(() => {
    const { value, open, input } = store.dataset;
    if (value !== undefined) {
      const run = (): void => {
        take();
        update();
      };
      if (waits() && given().some((one) => known(one) === undefined)) ready(run);
      else run();
    } else render();
    if (input !== undefined) type?.(input);
    if (open !== undefined && (open === "true") !== isOpen()) (open === "true" ? show : hide)();
  });
  follow.observe(store, { attributeFilter: ["data-value", "data-open", "data-input", "data-limit"] });
  const early = new MutationObserver((changes) => {
    const gone = changes.flatMap(({ removedNodes }) => [...removedNodes]).filter((node): node is Element => node instanceof Element && !node.parentNode);
    if (!waits() && !gone.length) return;
    ready(() => {});
    late!.firstElementChild!.append(...gone);
    waiting.unshift(() => gone.forEach((node) => node.remove()));
  });
  if (hidden) early.observe(hidden, { childList: true, subtree: true, characterData: true });
  const rows = new MutationObserver((changes) => {
    if (changes.every(({ attributeName, oldValue, target }) => attributeName && oldValue === (target as Element).getAttribute(attributeName))) return;
    const gone = prune && kept.some((key) => key && had.has(key) && !optionOf(key));
    fill();
    if (gone) commit(store.multiple ? kept.filter(optionOf) : [first.find(optionOf) ?? ""]);
    else update();
    for (const run of waiting.splice(0)) run();
  });
  rows.observe(list, { childList: true, subtree: true, attributeFilter: ["data-label", "data-value"], attributeOldValue: true });
  const popup = list.closest<HTMLElement>("[popover]");
  popup?.addEventListener(
    "toggle",
    ({ target }) => {
      const shown = isOpen();
      if (target === popup)
        void ended(popup, () => shown === isOpen()).then((done) => done && report("toggle", shown));
    },
    { signal },
  );
  signal.addEventListener("abort", () => {
    follow.disconnect();
    early.disconnect();
    rows.disconnect();
  });
  fill();
  write(kept);
  if (waits()) {
    if (!hidden?.querySelector("[role=option]")) ready(() => {});
    else if (store.name) idle(() => signal.aborted || ready(() => {}));
  }

  return {
    options,
    keys,
    valueOf,
    labelOf,
    report,
    ask,
    commit,
    waits,
    ready,
    draw(shown, empty) {
      const templates = [...shown.parentElement!.querySelectorAll<HTMLTemplateElement>("template[data-for]")];
      const now = kept.length ? kept : [""];
      const next = now.flatMap((key, at): Node[] => {
        const template = templates.find((other) => other.dataset.for === key);
        const nodes = template ? [...template.content.cloneNode(true).childNodes] : key === "" && !optionOf(key) ? empty.map((node) => node.cloneNode(true)) : [new Text(labelOf(key))];
        return at ? [new Text(", "), ...nodes] : nodes;
      });
      patch(shown, next);
    },
  };
}

export function labelled(control: HTMLButtonElement | HTMLInputElement, list: HTMLElement, id: string, signal: AbortSignal): void {
  const around = control.closest<HTMLElement>("label:not([for])");
  for (const label of [...(around ? [around] : []), ...partsOf("for", control.id)]) {
    label.id ||= `${id}-label`;
    list.setAttribute("aria-labelledby", label.id);
    label.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        control.focus();
      },
      { signal },
    );
  }
}
