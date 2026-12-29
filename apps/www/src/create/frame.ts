import { attributesOf, designOf, readDesign } from "./design";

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
};

const show = (attributes: Record<string, string>): void => {
  root.classList.remove(`style-${root.dataset.style}`);
  for (const [name, value] of Object.entries(attributes)) root.setAttribute(name, value);
  root.classList.add(`style-${root.dataset.style}`);
  dress();
};

const point = (on: boolean): void => {
  root.classList.toggle("pointers", on);
};

show(attributesOf(readDesign(address)));
point(address.get("pointer") === "true");

addEventListener("DOMContentLoaded", () => {
  menus = [...document.querySelectorAll(".cn-menu-translucent")];
  dress();
});

if (embedded) {
  addEventListener("message", ({ source, data }) => {
    if (source !== parent) return;
    const design = designOf(data.preset);
    if (design) show(attributesOf(design));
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
