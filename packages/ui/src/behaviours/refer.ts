import { follow } from "./follow";
import { reflect, triggersOf } from "./popup";

export function refer(popup: HTMLElement): void {
  const named = document.getElementById(popup.dataset.trigger ?? "");
  if (!named || !popup.dispatchEvent(new Event("follow", { cancelable: true })) || popup.localName === "dialog") return;
  const menu = popup.role === "menu";
  follow(popup, named, menu);
  reflect(popup, true);
  if (!menu) for (const trigger of triggersOf(popup)) trigger.toggleAttribute("data-popup-open", trigger === named);
}
