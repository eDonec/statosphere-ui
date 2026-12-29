import type { Children } from "statosphere";
import { changeOf } from "./change";
import { control, dialogOf, switchMode, toggleDialog } from "./controls";
import { codeOf } from "./design";
import { markHistory } from "./mark";
import { paint } from "./paint";
import { attempt, choose, create, follow, reset, set, shuffle, start, toggleLock, travel } from "./store";

const change = (field: string, value: string) => changeOf(field, value, create.design, create.solidAccent);

const act = (action: string): void => {
  const confirming = dialogOf("reset")?.open;
  if (action === "shuffle") shuffle();
  else if (action === "undo") travel(-1);
  else if (action === "redo") travel(1);
  else if (action === "mode") switchMode();
  else if (action === "confirm" || (action === "reset" && confirming)) {
    reset();
    dialogOf("reset")?.close();
  } else toggleDialog(action);
};

export function Designer({ class: look, children }: { class: string; children: Children }) {
  const root = $ref<HTMLDivElement>();
  let dark = $state(false);

  $effect(() => {
    start();
    const page = document.documentElement;
    page.removeAttribute("data-waiting");
    const watch = new MutationObserver(() => (dark = page.classList.contains("dark")));
    watch.observe(page, { attributeFilter: ["class"] });
    dark = page.classList.contains("dark");
    const stop = control(root, ["navigate", "open", "shuffle", "reset", "undo", "redo"], {
      act,
      choose: (field, value) => choose(change(field, value)),
      attempt: (field, value) => attempt(change(field, value)),
      settle: () => attempt(null),
      lock: (part) => toggleLock(part as Parameters<typeof toggleLock>[0]),
    });
    addEventListener("popstate", follow);
    return () => {
      stop();
      watch.disconnect();
      removeEventListener("popstate", follow);
    };
  });
  $effect(() => paint(root, create.design, create.locks, dark));
  $effect(() => markHistory(root, create.at, create.codes.length));
  $effect(() => {
    const frame = root.querySelector("iframe")!;
    const address = `/preview/${create.item}/`;
    if (frame.dataset.shown !== address) frame.contentWindow?.location.replace(address);
    frame.dataset.shown = address;
  });
  $effect(() => {
    const message = { preset: codeOf(create.trial ?? create.design), pointer: create.pointer };
    const frame = root.querySelector("iframe")!;
    const send = () => frame.contentWindow?.postMessage(message, location.origin);
    send();
    frame.addEventListener("load", send);
    return () => frame.removeEventListener("load", send);
  });

  return (
    <div data-slot="designer" class={look} ref={root}>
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
