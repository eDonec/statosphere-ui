import type { CommandGroup, CommandItem, Kind } from "../command/data";

interface Page {
  title: string;
  url: string;
  description: string;
  headings: { id: string; title: string }[];
  text: string;
}

const actions: Record<Kind, string> = { result: "Go to Page", page: "Go to Page", component: "Go to Page", block: "Go to Block", color: "Copy OKLCH", style: "Open in Create" };
const runners: Record<string, string> = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };
const titleHeight = 32;
const rowHeight = 36;
const typing = "input, textarea, select, [contenteditable]:not([contenteditable=false])";

const read = async <Data>(path: string): Promise<Data> => {
  const answer = await fetch(path);
  if (!answer.ok) throw new Error(`The server answered ${answer.status}`);
  return answer.json();
};

export default (panel: HTMLElement) => {
  const stop = new AbortController();
  const dialog = panel.closest("dialog")!;
  const input = panel.querySelector("input")!;
  const list = panel.querySelector("[data-slot=command-list] > div")!;
  const empty = list.firstElementChild!;
  const action = panel.querySelector("[data-action]")!;
  const copied = panel.querySelector("[data-copy]")!;
  const items = new WeakMap<Element, { kind: Kind; item: CommandItem }>();
  const texts = new WeakMap<Element, string>();
  let loading: Promise<Page[]> | undefined;
  let groups: HTMLElement[][] = [];
  let timer = 0;
  let filtered = "";

  const clone = (name: string): HTMLElement => (panel.querySelector<HTMLTemplateElement>(name)!.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
  const payload = ({ copy = "" }: CommandItem): string => copy.replace(/^npx /, `${runners[document.documentElement.dataset.manager ?? ""] ?? "pnpm dlx"} `);

  const row = (kind: Kind, item: CommandItem, heading: string): HTMLElement => {
    const { label, note = "", icon, words = "" } = item;
    const line = clone(`[data-row=${kind}]`);
    line.dataset.value = `${heading} ${label}`;
    texts.set(line, `${heading} ${label} ${words}`.toLowerCase());
    line.querySelector("[data-label]")!.textContent = label;
    line.querySelector("[data-note]")!.textContent = note;
    if (icon) line.querySelector("path")!.setAttribute("d", icon);
    if (kind === "color") line.style.setProperty("--color", note);
    items.set(line, { kind, item });
    return line;
  };
  const group = ({ heading, kind, items: own }: CommandGroup): HTMLElement[] => {
    const box = clone("[data-group]");
    const title = box.querySelector("[data-slot=command-group-heading]")!;
    title.textContent = heading;
    title.removeAttribute("id");
    const rows = box.lastElementChild!;
    rows.removeAttribute("aria-labelledby");
    rows.ariaLabel = heading;
    return [box, ...own.map((item) => row(kind, item, heading))];
  };
  const filled = ([box, ...rows]: HTMLElement[]): HTMLElement[] => {
    if (!box || !rows.length) return [];
    box.lastElementChild!.replaceChildren(...rows);
    box.style.containIntrinsicBlockSize = `${titleHeight + rows.length * rowHeight}px`;
    return [box];
  };
  const filter = () => {
    const words = input.value.trim().toLowerCase();
    filtered = words;
    list.replaceChildren(empty, ...groups.flatMap(([box, ...rows]) => filled([box!, ...rows.filter((line) => texts.get(line)!.includes(words))])));
  };

  const lighten = () => {
    panel.toggleAttribute("data-opening", true);
    requestAnimationFrame(() => setTimeout(() => panel.removeAttribute("data-opening")));
  };
  const load = (): Promise<Page[]> => {
    if (loading) return loading;
    panel.ariaBusy = "true";
    loading = Promise.all([read<CommandGroup[]>("/command.json"), read<Page[]>("/docs/search.json")])
      .then(([known, pages]) => {
        groups = known.map(group);
        lighten();
        filter();
        return pages;
      })
      .finally(() => (panel.ariaBusy = null));
    loading.catch(() => (loading = undefined));
    return loading;
  };

  const look = async () => {
    const words = input.value.trim().toLowerCase();
    const pages = words ? await load() : [];
    if (words !== input.value.trim().toLowerCase()) return;
    const hits = pages.flatMap(({ title, url, description, headings, text }) => {
      const sections = headings.filter(({ title: name }) => name.toLowerCase().includes(words)).map(({ id, title: name }) => ({ label: `${title}: ${name}`, href: `${url}#${id}` }));
      const at = text.toLowerCase().indexOf(words);
      const line = description.toLowerCase().includes(words) ? description : at < 0 ? "" : text.slice(text.lastIndexOf(" ", Math.max(0, at - 30)) + 1, at + 90);
      return line ? [...sections, { label: `${title}: ${line}`, href: url }] : sections;
    });
    list.append(...filled(group({ heading: "Search Results", kind: "result", items: hits.slice(0, 20) })));
  };

  const current = () => {
    const line = panel.querySelector("[data-slot=command-item][aria-selected=true]");
    return line ? items.get(line) : undefined;
  };
  const tell = new MutationObserver(() => {
    const chosen = current();
    action.textContent = chosen ? actions[chosen.kind] : "";
    copied.textContent = chosen ? (chosen.kind === "color" ? chosen.item.label : payload(chosen.item)) : "";
  });
  tell.observe(panel.querySelector("[data-slot=command]")!, { attributes: true, attributeFilter: ["data-value"] });

  const { signal } = stop;
  dialog.addEventListener(
    "beforetoggle",
    (event) => {
      if (event.newState !== "open") return;
      clearTimeout(timer);
      input.value = "";
      if (filtered) filter();
      lighten();
      load().catch(() => {});
    },
    { signal },
  );
  input.addEventListener(
    "input",
    () => {
      filter();
      clearTimeout(timer);
      timer = window.setTimeout(() => look().catch(() => {}), 200);
    },
    { signal },
  );
  list.addEventListener(
    "commandselect",
    (event) => {
      const chosen = items.get(event.target as Element);
      if (!chosen) return;
      dialog.close();
      if (chosen.item.href) location.assign(chosen.item.href);
      else navigator.clipboard.writeText(payload(chosen.item));
    },
    { signal, capture: true },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      const modified = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (modified && key === "c" && dialog.open && copied.textContent && input.selectionStart === input.selectionEnd) {
        event.preventDefault();
        navigator.clipboard.writeText(copied.textContent);
        dialog.close();
        return;
      }
      if (!(modified && key === "k") && !(key === "/" && !modified && !event.altKey)) return;
      if ((event.target as Element).closest?.(typing) && !(dialog.open && modified)) return;
      event.preventDefault();
      if (dialog.open) dialog.close();
      else if (!document.querySelector("dialog:modal")) dialog.showModal();
    },
    { signal },
  );
  if (!/mac|iphone|ipad/i.test(navigator.platform)) panel.querySelector("[data-modifier]")!.textContent = "Ctrl";

  return () => {
    stop.abort();
    tell.disconnect();
    clearTimeout(timer);
  };
};
