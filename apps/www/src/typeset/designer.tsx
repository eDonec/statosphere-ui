import type { Children } from "statosphere";
import { control, switchMode, toggleDialog } from "../create/controls";
import { mark, markHistory } from "../create/mark";
import { type Param, searchOf } from "./params";
import { attempt, choose, reset, settle, shuffle, start, toggleLock, travel, typeset } from "./store";

const act = (action: string): void => {
  if (action === "shuffle") shuffle();
  else if (action === "reset") reset();
  else if (action === "undo") travel(-1);
  else if (action === "redo") travel(1);
  else if (action === "mode") switchMode();
  else toggleDialog(action);
};

export function Designer({ class: look, children }: { class: string; children: Children }) {
  const root = $ref<HTMLDivElement>();

  $effect(() => {
    start();
    document.documentElement.removeAttribute("data-waiting");
    return control(root, ["shuffle", "reset", "undo", "redo"], {
      act,
      choose: (field, value) => choose(field as Param, value),
      attempt: (field, value) => attempt(field as Param, value),
      settle,
      lock: (part) => toggleLock(part as Param),
    });
  });
  $effect(() => mark(root, typeset.params, { body: "body", locks: typeset.locks }));
  $effect(() => markHistory(root, typeset.at, typeset.entries.length));
  $effect(() => {
    const { item } = typeset.params;
    const address = `/preview/typeset/${item}/`;
    for (const pill of root.querySelectorAll<HTMLElement>("[data-item]")) pill.ariaPressed = `${pill.dataset.item === item}`;
    root.querySelector<HTMLAnchorElement>("[data-tab]")!.href = address + searchOf(typeset.params);
    const frame = root.querySelector("iframe")!;
    if (frame.dataset.shown !== address) frame.contentWindow?.location.replace(address);
    frame.dataset.shown = address;
  });
  $effect(() => {
    const message = { typeset: searchOf(typeset.trial ?? typeset.params) };
    const frame = root.querySelector("iframe")!;
    const send = () => frame.contentWindow?.postMessage(message, location.origin);
    send();
    frame.addEventListener("load", send);
    return () => frame.removeEventListener("load", send);
  });

  return (
    <div
      data-slot="designer"
      class={look}
      ref={root}
      onClick={(event) => {
        const pill = (event.target as Element).closest<HTMLElement>("[data-item]");
        if (pill) choose("item", pill.dataset.item!);
      }}
    >
      {children}
    </div>
  );
}
