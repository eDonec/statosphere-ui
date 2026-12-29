export interface Controls {
  act(action: string): void;
  choose(field: string, value: string): void;
  attempt(field: string, value: string): void;
  settle(): void;
  lock(part: string): void;
}

const field = "input, textarea, select, [contenteditable]:not([contenteditable=false])";

const actionOf = (event: KeyboardEvent): string | undefined => {
  const { key, shiftKey, altKey } = event;
  const command = event.metaKey || event.ctrlKey;
  const name = key.toLowerCase();
  if (altKey) return undefined;
  if (command && name === "p") return "navigate";
  if ((event.target as Element).closest(field)) return undefined;
  if (command) return (name === "z" && shiftKey) || (name === "y" && event.ctrlKey) ? "redo" : name === "z" ? "undo" : undefined;
  if (name === "r") return shiftKey ? "reset" : "shuffle";
  return name === "o" && !shiftKey ? "open" : undefined;
};

export const isNarrow = (): boolean => innerWidth < 768;

export const dialogOf = (name: string): HTMLDialogElement | null | undefined =>
  (isNarrow() && document.querySelector(`[data-dialog=${name}-narrow]`)?.closest("dialog")) || document.querySelector(`[data-dialog=${name}]`)?.closest("dialog");

export function toggleDialog(name: string): void {
  const dialog = dialogOf(name);
  if (dialog?.open) dialog.close();
  else dialog?.showModal();
}

export const switchMode = (): void => document.querySelector<HTMLElement>("[data-switch=mode]")?.click();

export function control(root: HTMLElement, actions: readonly string[], { act, choose, attempt, settle, lock }: Controls): () => void {
  let wait = 0;
  const stop = new AbortController();
  const { signal } = stop;
  const itemOf = (target: EventTarget | null) => {
    const item = (target as Element).closest<HTMLElement>("[data-value]");
    const group = item?.closest<HTMLElement>("[data-field]");
    return item && group && item.ariaDisabled !== "true" ? { item, field: group.dataset.field!, value: item.dataset.value! } : undefined;
  };
  const end = () => {
    clearTimeout(wait);
    settle();
  };
  const consider = ({ target }: Event) => {
    const chosen = itemOf(target);
    if (!chosen || isNarrow()) return;
    clearTimeout(wait);
    wait = window.setTimeout(() => attempt(chosen.field, chosen.value), 50);
  };

  if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)) for (const keys of root.querySelectorAll<HTMLElement>("[data-mac]")) keys.textContent = keys.dataset.mac!;

  document.addEventListener(
    "keydown",
    (event) => {
      const action = actionOf(event);
      if (!action || !actions.includes(action)) return;
      event.preventDefault();
      act(action);
    },
    { signal },
  );
  document.addEventListener(
    "click",
    ({ target }) => {
      const action = (target as Element).closest<HTMLElement>("[data-action]");
      if (action && action.ariaDisabled !== "true") act(action.dataset.action!);
    },
    { signal },
  );
  root.addEventListener(
    "click",
    ({ target }) => {
      const locked = (target as Element).closest<HTMLElement>("[data-lock]");
      if (locked) lock(locked.dataset.lock!);
      const chosen = itemOf(target);
      if (!chosen) return;
      clearTimeout(wait);
      choose(chosen.field, chosen.value);
      if (isNarrow()) chosen.item.closest<HTMLElement>("[role=menu]")!.hidePopover();
    },
    { signal },
  );
  root.addEventListener("pointermove", consider, { signal });
  root.addEventListener("focusin", consider, { signal });
  root.addEventListener(
    "pointerout",
    ({ target, relatedTarget }) => {
      const menu = (target as Element).closest("[role=menu]");
      if (menu && !menu.contains(relatedTarget as Node | null)) end();
    },
    { signal },
  );
  root.addEventListener("toggle", (event) => event.newState === "closed" && end(), { signal, capture: true });

  return () => {
    clearTimeout(wait);
    stop.abort();
  };
}
