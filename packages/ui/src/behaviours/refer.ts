import { follow } from "./follow";
import { reflect } from "./popup";
import { triggersOf } from "./while-open";

export function refer(popup: HTMLElement): void {
  const named = document.getElementById(popup.dataset.trigger ?? "");
  if (!named) return;
  const menu = popup.role === "menu";
  if (!popup.matches(":popover-open,[open]")) return menu ? follow(popup, named) : undefined;
  if (!popup.dispatchEvent(new Event("follow", { cancelable: true })) || popup.localName === "dialog") return;
  follow(popup, named, menu);
  reflect(popup, true);
  if (!menu) for (const trigger of triggersOf(popup)) trigger.toggleAttribute("data-popup-open", trigger === named);
}
