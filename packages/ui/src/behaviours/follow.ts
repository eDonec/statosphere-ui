import { nameOf, triggersOf } from "./while-open";

export function follow(popup: HTMLElement, trigger: HTMLElement, names = true): void {
  const name = nameOf(popup);
  const triggers = triggersOf(popup);
  if (triggers.length < 2 && (trigger.id || !names)) return;
  for (const { style } of triggers) style.setProperty("--a-now", style.getPropertyValue("--a-now").replace(`${name},`, ""));
  trigger.style.setProperty("--a-now", `${trigger.style.getPropertyValue("--a-now")}${name},`);
  popup.style.setProperty("position-anchor", name);
  if (!names) return;
  if (document.getElementById(trigger.id) !== trigger) trigger.id = `${popup.id}-trigger-${[...triggers].indexOf(trigger)}`;
  popup.setAttribute("aria-labelledby", trigger.id);
}
