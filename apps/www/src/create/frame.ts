import { attributesOf, type Design, designOf, readDesign } from "./design";
import { titleOf } from "./names";

const root = document.documentElement;
const embedded = parent !== self;
const address = new URLSearchParams((embedded ? parent : self).location.search);
let menus: Element[] = [];

const dress = (): void => {
  const menu = root.dataset.menu ?? "";
  for (const popup of menus) {
    popup.classList.toggle("dark", menu.startsWith("inverted"));
    popup.classList.toggle("cn-menu-translucent", menu.endsWith("translucent"));
  }
  const { style = "", font = "", heading = "" } = root.dataset;
  const names: Record<string, string> = { style, font, body: font, heading: heading === "inherit" ? font : heading };
  for (const place of document.querySelectorAll<HTMLElement>("[data-design]")) place.textContent = titleOf(names[place.dataset.design!]!);
};

const show = (design: Design): void => {
  root.classList.remove(`style-${root.dataset.style}`);
  for (const [name, value] of Object.entries(attributesOf(design))) root.setAttribute(name, value);
  root.classList.add(`style-${root.dataset.style}`);
  dress();
};

const point = (on: boolean): void => {
  root.classList.toggle("pointers", on);
};

show(readDesign(address));
point(address.get("pointer") === "true");

addEventListener("DOMContentLoaded", () => {
  menus = [...document.querySelectorAll(".cn-menu-translucent")];
  dress();
});

if (embedded) {
  addEventListener("message", ({ source, data }) => {
    if (source !== parent) return;
    const design = designOf(data.preset);
    if (design) show(design);
    point(data.pointer);
  });
  addEventListener("keydown", (event) => {
    const { key, ctrlKey, metaKey, shiftKey, altKey, target } = event;
    const command = ctrlKey || metaKey;
    const name = key.toLowerCase();
    const isNavigation = command && (name === "k" || name === "p");
    if (altKey || event.defaultPrevented || !(isNavigation || (command ? "zy" : "ord").includes(name))) return;
    if (!isNavigation && (target as Element).closest("input, textarea, select, [contenteditable]:not([contenteditable=false])")) return;
    event.preventDefault();
    parent.document.body.dispatchEvent(new (parent as typeof globalThis & Window).KeyboardEvent("keydown", { key, ctrlKey, metaKey, shiftKey, bubbles: true, cancelable: true }));
  });
}
