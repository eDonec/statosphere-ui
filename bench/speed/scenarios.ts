export type Act =
  | { kind: "click"; target: string; button?: "right"; nth?: number; label?: string }
  | { kind: "key"; key: string }
  | { kind: "hover"; target: string; label?: string }
  | { kind: "leave" }
  | { kind: "type"; target: string; text: string };

export interface Step {
  name: string;
  act: Act;
  mode: "visible" | "hidden" | "change";
  selector?: string;
  odd?: Act;
}

export interface Scenario {
  name: string;
  page: string;
  steps: Step[];
  signature?: string;
  site?: boolean;
  pair?: boolean;
}

const slot = (name: string): string => `[data-slot=${name}]`;

const popup = (name: string, options: { trigger?: string; content?: string; open?: Act; page?: string; close?: Act; label?: string } = {}): Scenario => {
  const content = options.content ?? slot(`${name}-content`);
  return {
    name,
    page: options.page ?? name,
    steps: [
      { name: "open", act: options.open ?? { kind: "click", target: options.trigger ?? slot(`${name}-trigger`), label: options.label }, mode: "visible", selector: content },
      { name: "close", act: options.close ?? { kind: "key", key: "Escape" }, mode: "hidden", selector: content },
    ],
  };
};

export const pressed = (act: Extract<Act, { target: string }>, scope: string): string =>
  scope && "label" in act && act.label
    ? `${scope}button:text-is(${JSON.stringify(act.label)})`
    : act.target
        .split(", ")
        .map((part) => (part.startsWith("header") ? part : `${scope}${part}`))
        .join(", ");

const change = (name: string, act: Act, signature: string, page = name, step = "use", odd?: Act): Scenario => ({ name, page, steps: [{ name: step, act, mode: "change", odd }], signature });

const scope = "(document.querySelector('[data-slot=preview]') ?? document.body)";
const states = (selector: string): string =>
  `() => [...${scope}.querySelectorAll(${JSON.stringify(selector)})].map((e) => [e.getAttribute("aria-expanded"), e.getAttribute("aria-checked"), e.getAttribute("aria-selected"), e.checked, e.hasAttribute("data-checked"), e.hasAttribute("data-open"), e.closest("details")?.open, e.checkVisibility()].join()).join("|")`;

export const scenarios: Scenario[] = [
  popup("dialog", { label: "Open Dialog" }),
  popup("alert-dialog", { label: "Show Dialog" }),
  popup("sheet", { label: "Open" }),
  popup("drawer", { label: "Open Left Drawer" }),
  popup("popover", { label: "Open popover" }),
  popup("select"),
  popup("dropdown-menu"),
  popup("context-menu", { open: { kind: "click", target: slot("context-menu-trigger"), button: "right" } }),
  popup("menubar"),
  popup("navigation-menu"),
  popup("combobox", { trigger: `${slot("combobox")} input, ${slot("combobox-input")} input, input${slot("combobox-input")}, ${slot("combobox-trigger")}` }),
  popup("tooltip", { open: { kind: "hover", target: slot("tooltip-trigger"), label: "Hover" }, close: { kind: "leave" } }),
  popup("hover-card", { open: { kind: "hover", target: slot("hover-card-trigger"), label: "Hover Here" }, close: { kind: "leave" } }),
  {
    name: "toast",
    page: "sonner",
    steps: [{ name: "show", act: { kind: "click", target: "button" }, mode: "visible", selector: "[data-sonner-toast], [data-slot=toast], [data-slot=sonner] li" }],
  },
  change("accordion", { kind: "click", target: slot("accordion-trigger") }, states("[data-slot=accordion-trigger], [data-slot=accordion-content]")),
  change("collapsible", { kind: "click", target: slot("collapsible-trigger") }, states("[data-slot=collapsible-trigger], [data-slot=collapsible-content]")),
  change("tabs", { kind: "click", target: slot("tabs-trigger"), nth: 1 }, states("[data-slot=tabs-trigger], [data-slot=tabs-content]"), "tabs", "use", { kind: "click", target: slot("tabs-trigger") }),
  change("switch", { kind: "click", target: slot("switch") }, states("[data-slot=switch]")),
  change("checkbox", { kind: "click", target: slot("checkbox") }, states("[data-slot=checkbox]")),
  change("calendar-month", { kind: "click", target: `${slot("calendar")} button[class*=next], ${slot("calendar")} button[aria-label*=next i]` }, `() => [...${scope}.querySelectorAll("[data-slot=calendar] td")].slice(0, 9).map((e) => e.textContent).join()`, "calendar", "next"),
  change(
    "calendar-day",
    { kind: "click", target: `${slot("calendar")} td:not([data-outside]):not([data-selected]) button:not([disabled])`, nth: 9 },
    `() => [...${scope}.querySelectorAll("[data-slot=calendar] [aria-selected=true], [data-slot=calendar] [data-selected=true], [data-slot=calendar] [data-selected-single=true]")].map((e) => e.textContent).join()`,
    "calendar",
    "pick",
  ),
  change("carousel", { kind: "click", target: slot("carousel-next") }, `() => String(Math.round(${scope}.querySelector("[data-slot=carousel-item]")?.getBoundingClientRect().x ?? 0))`, "carousel", "next", { kind: "click", target: slot("carousel-previous") }),
  change("input", { kind: "type", target: `${slot("input")}`, text: "a" }, `() => ${scope}.querySelector("[data-slot=input]")?.value ?? ""`, "input", "key"),
  change("command", { kind: "type", target: slot("command-input"), text: "c" }, `() => String([...${scope}.querySelectorAll("[data-slot=command-item]")].filter((e) => e.checkVisibility()).length)`, "command", "key", { kind: "type", target: slot("command-input"), text: "Backspace" }),
  { ...change("table-sort", { kind: "click", target: "thead button" }, `() => (${scope}.querySelector("tbody tr")?.textContent ?? "").slice(0, 80)`, "data-table", "sort"), pair: false },
  { ...change("table-filter", { kind: "type", target: "input[placeholder*=ilter]", text: "k" }, `() => String([...${scope}.querySelectorAll("tbody tr")].filter((e) => e.checkVisibility()).length)`, "data-table", "key", { kind: "type", target: "input[placeholder*=ilter]", text: "Backspace" }), pair: false },
  { ...change("theme", { kind: "click", target: "header button[title*=theme i], header button[data-switch=mode], header button:has(> span.sr-only)" }, `() => document.documentElement.className + document.documentElement.style.colorScheme`, "button", "toggle"), pair: false },
  {
    name: "search",
    page: "button",
    pair: false,
    steps: [
      { name: "open", act: { kind: "key", key: "Control+k" }, mode: "visible", selector: slot("command-input") },
      { name: "close", act: { kind: "key", key: "Escape" }, mode: "hidden", selector: slot("command-input") },
    ],
  },
];
