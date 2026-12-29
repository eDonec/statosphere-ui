import { leave } from "../behaviours/while-open";

export type Interaction = "" | "keyboard" | "mouse" | "pen" | "touch";
export type FocusFunction = (interaction: Interaction) => HTMLElement | string | boolean | null | undefined | void;
export type FocusWish = string | false | FocusFunction;

export function FocusBy({ id, first, last }: { id: string; first?: FocusFunction; last?: FocusFunction }) {
  $effect(() => {
    const popup = document.getElementById(id)!;
    const stop = new AbortController();
    const options = { signal: stop.signal, capture: true };
    let interaction: Interaction = "";
    document.addEventListener("pointerdown", ({ pointerType }) => (interaction = pointerType as Interaction), options);
    document.addEventListener("keydown", () => (interaction = "keyboard"), options);
    document.addEventListener(
      "toggle",
      (event) => {
        if (event.target !== popup) return;
        const shown = event.newState === "open";
        const ask = shown ? first : last;
        if (!ask || (shown && "hovered" in popup.dataset)) return;
        const wish = ask(interaction);
        const own = wish === true || wish === null;
        if (shown) popup.toggleAttribute("data-unfocused", !own);
        if (own) return;
        setTimeout(() => {
          const element = typeof wish === "string" ? document.getElementById(wish) : wish || null;
          if (element) element.focus({ preventScroll: true });
          else if (!shown) leave(false, (document.activeElement as Element).closest(`[popovertarget="${id}"],[commandfor="${id}"]`));
          else if (popup.localName === "dialog") (popup.popover ? document.querySelector<HTMLElement>(`[commandfor="${id}"][data-popup-open]`) : popup)?.focus({ preventScroll: true });
        });
      },
      options,
    );
    return () => stop.abort();
  });
  return <span hidden />;
}
