import type { Children } from "statosphere";
import { changeOf } from "./change";
import { codeOf } from "./design";
import { paint } from "./paint";
import { attempt, choose, create, follow, reset, set, shuffle, start, toggleLock, travel } from "./store";

const field = "input, textarea, select, [contenteditable]:not([contenteditable=false])";

const dialogOf = (name: string): HTMLDialogElement | null | undefined => document.querySelector(`[data-dialog=${name}]`)?.closest("dialog");

const toggle = (name: string): void => {
  const dialog = (innerWidth < 768 && dialogOf(`${name}-narrow`)) || dialogOf(name);
  if (dialog?.open) dialog.close();
  else dialog?.showModal();
};

const act = (action: string): void => {
  if (action === "shuffle") shuffle();
  else if (action === "undo") travel(-1);
  else if (action === "redo") travel(1);
  else if (action === "mode") document.querySelector<HTMLElement>("[data-switch=mode]")?.click();
  else if (action === "confirm") {
    reset();
    dialogOf("reset")?.close();
  } else toggle(action);
};

const actionOf = (event: KeyboardEvent): string | undefined => {
  const { key, shiftKey, altKey } = event;
  const command = event.metaKey || event.ctrlKey;
  const name = key.toLowerCase();
  if (altKey) return undefined;
  if (command && name === "p") return "navigate";
  if ((event.target as Element).closest(field)) return undefined;
  if (command) return (name === "z" && shiftKey) || (name === "y" && event.ctrlKey) ? "redo" : name === "z" ? "undo" : undefined;
  if (name === "r") return !shiftKey ? "shuffle" : dialogOf("reset")?.open ? "confirm" : "reset";
  return name === "o" && !shiftKey ? "open" : undefined;
};

export function Designer({ class: look, children }: { class: string; children: Children }) {
  const root = $ref<HTMLDivElement>();
  let dark = $state(false);
  let wait = $state(0);

  const send = () => {
    root.querySelector("iframe")?.contentWindow?.postMessage({ preset: codeOf(create.trial ?? create.design), pointer: create.pointer }, location.origin);
  };
  const narrow = () => innerWidth < 768;
  const settle = () => {
    clearTimeout(wait);
    if (create.trial) attempt(null);
  };
  const consider = (target: EventTarget | null) => {
    const item = (target as Element).closest<HTMLElement>("[data-value]");
    if (!item || narrow() || item.ariaDisabled === "true") return;
    clearTimeout(wait);
    wait = window.setTimeout(() => attempt(changeOf(item.closest<HTMLElement>("[data-field]")!.dataset.field!, item.dataset.value!, create.design, create.solidAccent)), 50);
  };

  $effect(() => {
    start();
    document.documentElement.removeAttribute("data-waiting");
    const page = document.documentElement;
    const watch = new MutationObserver(() => (dark = page.classList.contains("dark")));
    watch.observe(page, { attributeFilter: ["class"] });
    dark = page.classList.contains("dark");
    if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)) for (const keys of root.querySelectorAll<HTMLElement>("[data-mac]")) keys.textContent = keys.dataset.mac!;

    const press = (event: KeyboardEvent) => {
      const action = actionOf(event);
      if (!action) return;
      event.preventDefault();
      act(action);
    };
    const click = (event: MouseEvent) => {
      const action = (event.target as Element).closest<HTMLElement>("[data-action]");
      if (action && action.ariaDisabled !== "true") act(action.dataset.action!);
    };
    document.addEventListener("keydown", press);
    document.addEventListener("click", click);
    addEventListener("popstate", follow);
    return () => {
      watch.disconnect();
      document.removeEventListener("keydown", press);
      document.removeEventListener("click", click);
      removeEventListener("popstate", follow);
    };
  });
  $effect(() => paint(root, create.design, create.locks, dark));
  $effect(() => {
    for (const [action, off] of [["undo", create.at === 0], ["redo", create.at === create.codes.length - 1]] as const) {
      root.querySelector(`[data-action=${action}]`)!.ariaDisabled = off ? "true" : null;
    }
  });
  $effect(() => send());
  $effect(() => {
    const frame = root.querySelector("iframe")!;
    const address = `/preview/${create.item}/`;
    if (frame.dataset.shown !== address) frame.contentWindow?.location.replace(address);
    frame.dataset.shown = address;
  });

  return (
    <div
      data-slot="designer"
      class={look}
      ref={root}
      onClick={(event) => {
        const target = event.target as Element;
        const lock = target.closest<HTMLElement>("[data-lock]");
        const item = target.closest<HTMLElement>("[data-value]");
        if (lock) toggleLock(lock.dataset.lock as Parameters<typeof toggleLock>[0]);
        if (!item || item.ariaDisabled === "true") return;
        clearTimeout(wait);
        choose(changeOf(item.closest<HTMLElement>("[data-field]")!.dataset.field!, item.dataset.value!, create.design, create.solidAccent));
        if (narrow()) item.closest<HTMLElement>("[role=menu]")!.hidePopover();
      }}
      onPointerMove={(event) => consider(event.target)}
      onFocusIn={(event) => consider(event.target)}
      onPointerOutCapture={(event) => {
        const menu = (event.target as Element).closest("[role=menu]");
        if (menu && !menu.contains(event.relatedTarget as Node | null)) settle();
      }}
      onToggleCapture={(event) => {
        if ((event as ToggleEvent).newState === "closed") settle();
      }}
      onLoadCapture={send}
    >
      {children}
    </div>
  );
}

export function Switcher({ items }: { items: readonly { label: string; name: string }[] }) {
  return (
    <div class="dark absolute right-3 bottom-3 z-20 flex items-center gap-1 rounded-xl bg-card/90 p-1 shadow-xl backdrop-blur-xl" hidden={!create.item.startsWith("preview")}>
      {items.map(({ label, name }) => (
        <button
          type="button"
          aria-label={`Preview ${label}`}
          aria-pressed={create.item === name}
          class="h-7 min-w-8 cursor-pointer rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted/50 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
          onClick={() => set({ item: name })}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
