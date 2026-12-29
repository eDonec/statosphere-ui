import { lock } from "../behaviours/while-open";
import { MOBILE } from "../hooks/use-mobile";

export const beforePaint = `{let s=document.currentScript.parentNode.dataset,k=s.remember,v=k&&("; "+document.cookie).split("; "+k+"=")[1];if(v)s.state=v.startsWith("true")?"expanded":"collapsed";s.collapsible=s.state=="expanded"||matchMedia("${MOBILE}").matches?"":s.collapse}`;

const week = 60 * 60 * 24 * 7;

const sidebarsOf = (wrapper: HTMLElement): HTMLElement[] =>
  [...wrapper.querySelectorAll<HTMLElement>("[data-collapse]")].filter((sidebar) => sidebar.closest("[data-slot=sidebar-wrapper]") === wrapper);

export const recall = (wrapper: HTMLElement, otherwise: boolean): boolean => {
  const [first] = sidebarsOf(wrapper);
  return first ? first.dataset.state === "expanded" : otherwise;
};

export const remember = (name: string, open: boolean): void => {
  document.cookie = `${name}=${open}; path=/; max-age=${week}`;
};

export function paint(wrapper: HTMLElement, open: boolean, isMobile: boolean): void {
  for (const { dataset } of sidebarsOf(wrapper)) {
    dataset.state = open ? "expanded" : "collapsed";
    dataset.collapsible = open || isMobile ? "" : dataset.collapse;
  }
}

export const toggleOf = (event: Event, wrapper: HTMLElement): HTMLElement | null => {
  const button = (event.target as Element).closest<HTMLElement>("[data-sidebar=trigger], [data-sidebar=rail]");
  return button && !event.defaultPrevented && button.closest("[data-slot=sidebar-wrapper]") === wrapper ? button : null;
};

export const isShortcut = (event: KeyboardEvent): boolean => event.key === "b" && (event.metaKey || event.ctrlKey);

const sheetOf = (wrapper: HTMLElement): HTMLElement | null | undefined => sidebarsOf(wrapper)[0]?.querySelector("[data-slot=sidebar-container]");

const asSheet = {
  popover: "auto",
  role: "dialog",
  tabindex: "-1",
  "aria-modal": "true",
  "aria-label": "Sidebar",
  "aria-description": "Displays the mobile sidebar.",
  "data-modal": "",
  "data-mobile": "true",
};

export function present(wrapper: HTMLElement, closed: () => void): (() => void) | undefined {
  const sheet = sheetOf(wrapper);
  if (!sheet) return;
  const from = document.activeElement as HTMLElement | null;
  const outside: HTMLElement[] = [];
  const stop = new AbortController();
  const release = (): void => {
    lock(sheet, false);
    for (const element of outside.splice(0)) element.inert = false;
  };
  const leave = (event: ToggleEvent): void => {
    if (event.target !== sheet || event.newState === "open") return;
    release();
    if (event.type !== "toggle") return;
    if (document.activeElement === document.body) from?.focus();
    closed();
  };
  for (const [name, value] of Object.entries(asSheet)) sheet.setAttribute(name, value);
  sheet.addEventListener("beforetoggle", leave, stop);
  sheet.addEventListener("toggle", leave, stop);
  lock(sheet, true);
  sheet.showPopover();
  for (let inner: HTMLElement = sheet; inner !== document.body; inner = inner.parentElement!)
    for (const element of inner.parentElement!.children)
      if (element !== inner && element instanceof HTMLElement && !element.inert) {
        element.inert = true;
        outside.push(element);
      }
  sheet.focus();
  return () => {
    release();
    if (sheet.matches(":popover-open")) sheet.hidePopover();
    stop.abort();
  };
}

export function dismiss(wrapper: HTMLElement): void {
  for (const name of Object.keys(asSheet)) sheetOf(wrapper)?.removeAttribute(name);
}
