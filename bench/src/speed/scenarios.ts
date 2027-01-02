import type { Seen } from "./observer.ts";
import type { Turn } from "./shape.ts";

export interface Target {
  on: string;
  name?: string;
  nth?: number;
}

export type Act = ({ do: "press"; button?: "right" } & Target) | ({ do: "enter" } & Target) | { do: "key"; key: string } | { do: "drag"; by: readonly [number, number] };
export type Ready = ({ do: "press" | "hold" | "focus" } & Target) | { do: "release" | "away" | "dismiss" } | { do: "key"; key: string };

export interface Step {
  id: string;
  action: string;
  input: string;
  from: "click" | "pointerdown" | "keydown" | "pointerover" | "pointermove";
  note?: string;
  before?: readonly Ready[];
  act: Act | Readonly<Record<Turn, Act>>;
  seen: Seen | Readonly<Record<Turn, Seen>>;
  after?: readonly Ready[];
}

const slot = (name: string): string => `[data-slot=${name}]`;
const here = "[data-example]";
const button = (name: string): Target => ({ on: `${here} button`, name });
const press = (target: Target): Act => ({ do: "press", ...target });
const shown = (selector: string, text?: string): Seen => (text ? { kind: "shown", selector, text } : { kind: "shown", selector });
const leaving = (selector: string): Seen => ({ kind: "leaving", selector });
const looks = (...properties: string[]): Seen => ({ kind: "styled", selector: "@", properties });
const key = (name: string): Act & Ready => ({ do: "key", key: name });
const again = (target: Target): Ready[] => [{ do: "press", ...target }, { do: "away" }];

const inert = "On our side the browser itself keeps the rest of the page out of use while this is open, and works out the styles of the whole page again when it closes.";
const placed = "On our side the browser places the popup, with CSS anchor positioning, and tries its places again while it closes.";

const open = (what: string, target: Target, content: string, from: Step["from"] = "click"): Step => ({ id: "open", action: `Open the ${what}`, input: "mouse press", from, act: press(target), seen: shown(slot(content)) });
const escape = (what: string, content: string): Step => ({ id: "close", action: `Close the ${what}`, input: "Escape", from: "keydown", act: key("Escape"), seen: leaving(slot(content)), note: placed });
const cancel = (what: string, content: string, name: string): Step => ({ id: "close", action: `Close the ${what}`, input: "mouse press", from: "click", act: press({ on: `${slot(content)} button`, name }), seen: leaving(slot(content)), note: inert });
const section = (target: Target, content: string, text: string): Step[] => [
  { id: "open", action: "Open a section", input: "mouse press", from: "click", act: press(target), seen: { kind: "unfolded", selector: slot(content), text } },
  { id: "close", action: "Close it again", input: "mouse press", from: "click", act: press(target), seen: { kind: "moved", selector: "[data-below]" } },
];

const days = `${slot("calendar")} td:not([data-outside]) button`;
const toggles = { on: slot("toggle-group-item"), nth: 0 };
const bookmark = { on: slot("toggle"), nth: 0 };
const collapse = { on: slot("sidebar-trigger"), nth: 0 };

export const scenarios: Readonly<Record<string, readonly Step[]>> = {
  accordion: section({ on: slot("accordion-trigger"), name: "What is your return policy?" }, "accordion-content", "Returns accepted"),
  "alert-dialog": [open("alert dialog", button("Show Dialog"), "alert-dialog-content"), cancel("alert dialog", "alert-dialog-content", "Cancel")],
  calendar: [
    { id: "previous", action: "Show the month before", input: "mouse press", from: "click", act: press({ on: `${slot("calendar")} button[aria-label*="Previous Month"]`, nth: 0 }), seen: { kind: "changed", selector: `${slot("calendar")} tbody` } },
    { id: "choose", action: "Choose a day", input: "mouse press", from: "click", act: { first: press({ on: days, name: "15" }), later: press({ on: days, name: "18" }) }, seen: { first: { kind: "styled", selector: days, properties: ["background-color"], text: "15" }, later: { kind: "styled", selector: days, properties: ["background-color"], text: "18" } } },
  ],
  carousel: [{ id: "next", action: "Show the next slide", input: "mouse press", from: "click", act: press({ on: slot("carousel-next") }), seen: { kind: "moved", selector: slot("carousel-item") } }],
  chart: [
    { id: "tooltip", action: "Show the tooltip", input: "pointer enters", from: "pointerover", act: { do: "enter", on: slot("chart"), nth: 0 }, seen: shown(".recharts-tooltip-wrapper", "Page Views"), after: [{ do: "away" }] },
    { id: "choose", action: "Show the other series", input: "mouse press", from: "click", act: { first: press({ on: `${here} button`, nth: 1 }), later: press({ on: `${here} button`, nth: 0 }) }, seen: { kind: "redrawn", selector: ".recharts-bar-rectangle .recharts-rectangle" } },
  ],
  checkbox: [{ id: "toggle", action: "Tick the box", input: "mouse press", from: "click", act: press({ on: slot("checkbox"), nth: 0 }), seen: looks("background-color"), after: again({ on: slot("checkbox"), nth: 0 }) }],
  collapsible: section(button("Toggle details"), "collapsible-content", "Shipping address"),
  combobox: [
    open("list", { on: `${here} input`, nth: 0 }, "combobox-content", "pointerdown"),
    { id: "type", action: "Type a letter that filters the list", input: "key", from: "keydown", before: [key("Control+a"), key("Delete")], act: key("g"), seen: { kind: "count", selector: slot("combobox-item"), count: 1 } },
    { id: "choose", action: "Choose an option", input: "mouse press", from: "click", act: press({ on: slot("combobox-item"), name: "Grapes" }), seen: { kind: "value", selector: `${here} input`, text: "Grapes" } },
  ],
  command: [
    { id: "type", action: "Type a letter that filters the list", input: "key", from: "keydown", before: [{ do: "focus", on: `${here} input`, nth: 0 }], act: key("b"), seen: { kind: "count", selector: slot("command-item"), count: 1 }, after: [key("Backspace")] },
  ],
  "context-menu": [{ ...open("menu", { on: slot("context-menu-trigger"), nth: 0 }, "context-menu-content", "pointerdown"), input: "right mouse button", act: { do: "press", button: "right", on: slot("context-menu-trigger"), nth: 0 } }, escape("menu", "context-menu-content")],
  dialog: [open("dialog", button("Open Dialog"), "dialog-content"), cancel("dialog", "dialog-content", "Cancel")],
  drawer: [open("drawer", button("Open Drawer"), "drawer-content"), cancel("drawer", "drawer-content", "Cancel")],
  "dropdown-menu": [open("menu", button("Open"), "dropdown-menu-content", "pointerdown"), escape("menu", "dropdown-menu-content")],
  "hover-card": [
    { id: "open", action: "Open the card", input: "pointer enters", from: "pointerover", note: "The example waits 10 ms before it opens, on both sides. The number includes them.", act: { do: "enter", ...button("Hover Here") }, seen: shown(slot("hover-card-content")), after: [{ do: "away" }] },
  ],
  "input-otp": [
    { id: "type", action: "Type a digit", input: "key", from: "keydown", before: [{ do: "focus", on: `${here} input`, nth: 0 }, key("End"), key("Backspace")], act: key("7"), seen: { kind: "text", selector: slot("input-otp-slot"), text: "7" } },
  ],
  menubar: [
    { id: "open", action: "Open a menu", input: "mouse press", from: "pointerdown", act: press({ on: slot("menubar-trigger"), nth: 0 }), seen: shown("[role=menu]", "New Window") },
    { id: "next", action: "Go to the menu beside it", input: "ArrowRight", from: "keydown", act: key("ArrowRight"), seen: shown("[role=menu]", "Undo"), after: [{ do: "dismiss" }] },
  ],
  "navigation-menu": [
    { id: "open", action: "Open a panel", input: "pointer enters", from: "pointerover", act: { do: "enter", on: slot("navigation-menu-trigger"), nth: 0 }, seen: shown(slot("navigation-menu-link"), "Re-usable components"), after: [{ do: "away" }] },
  ],
  popover: [open("popover", button("Open popover"), "popover-content"), escape("popover", "popover-content")],
  "radio-group": [
    { id: "choose", action: "Choose an option", input: "mouse press", from: "click", act: { first: press({ on: slot("radio-group-item"), nth: 2 }), later: press({ on: slot("radio-group-item"), nth: 0 }) }, seen: looks("background-color") },
  ],
  resizable: [
    { id: "drag", action: "Drag the handle by one step", input: "mouse move", from: "pointermove", before: [{ do: "hold", on: slot("resizable-handle"), nth: 0 }], act: { do: "drag", by: [12, 0] }, seen: { kind: "moved", selector: slot("resizable-panel"), nth: 1 }, after: [{ do: "release" }] },
  ],
  select: [
    { ...open("list", { on: slot("select-trigger"), nth: 0 }, "select-content", "pointerdown") },
    { id: "choose", action: "Choose an option", input: "mouse press", from: "click", act: { first: press({ on: slot("select-item"), name: "Banana" }), later: press({ on: slot("select-item"), name: "Grapes" }) }, seen: { first: { kind: "text", selector: slot("select-value"), text: "Banana" }, later: { kind: "text", selector: slot("select-value"), text: "Grapes" } } },
  ],
  sheet: [open("sheet", button("Open"), "sheet-content"), cancel("sheet", "sheet-content", "Close")],
  sidebar: [{ id: "toggle", action: "Collapse the sidebar", input: "mouse press", from: "click", act: press(collapse), seen: { kind: "moved", selector: slot("sidebar-inset") }, after: again(collapse) }],
  slider: [
    { id: "drag", action: "Drag the thumb by one step", input: "mouse move", from: "pointermove", before: [{ do: "hold", on: slot("slider-thumb"), nth: 0 }], act: { do: "drag", by: [-24, 0] }, seen: { kind: "moved", selector: slot("slider-thumb") }, after: [{ do: "release" }] },
    { id: "key", action: "Move the thumb with a key", input: "ArrowRight", from: "keydown", before: [{ do: "focus", on: `${slot("slider-thumb")} input`, nth: 0 }], act: key("ArrowRight"), seen: { kind: "moved", selector: slot("slider-thumb") } },
  ],
  sonner: [{ id: "show", action: "Show a toast", input: "mouse press", from: "click", act: press(button("Show Toast")), seen: { first: { kind: "count", selector: "[data-sonner-toast]", count: 1 }, later: { kind: "count", selector: "[data-sonner-toast]", count: 2 } } }],
  switch: [{ id: "toggle", action: "Turn the switch on", input: "mouse press", from: "click", act: press({ on: slot("switch"), nth: 0 }), seen: looks("background-color"), after: again({ on: slot("switch"), nth: 0 }) }],
  tabs: [
    { id: "choose", action: "Show another tab", input: "mouse press", from: "click", act: { first: press({ on: slot("tabs-trigger"), name: "Analytics" }), later: press({ on: slot("tabs-trigger"), name: "Reports" }) }, seen: { first: shown(slot("tabs-content"), "Page views"), later: shown(slot("tabs-content"), "You have 5 reports") } },
  ],
  toast: [{ id: "show", action: "Show a toast", input: "mouse press", from: "click", act: press(button("Show Toast")), seen: { first: { kind: "count", selector: slot("toast"), count: 1 }, later: { kind: "count", selector: slot("toast"), count: 2 } } }],
  toggle: [{ id: "toggle", action: "Press the toggle", input: "mouse press", from: "click", act: press(bookmark), seen: { kind: "styled", selector: `${slot("toggle")} svg`, properties: ["fill"] }, after: again(bookmark) }],
  "toggle-group": [
    { id: "toggle", action: "Press one of the toggles", input: "Enter", from: "keydown", note: "With the Enter key, because a toggle under the pointer looks the same pressed and not pressed.", before: [{ do: "focus", ...toggles }], act: key("Enter"), seen: { kind: "styled", selector: slot("toggle-group-item"), properties: ["background-color"] }, after: [key("Enter")] },
  ],
  tooltip: [{ id: "open", action: "Open the tooltip", input: "pointer enters", from: "pointerover", note: "Neither side waits before it opens.", act: { do: "enter", on: `${here} button`, nth: 0 }, seen: shown(slot("tooltip-content")), after: [{ do: "away" }] }],
};

const still = "Nothing in it reacts to the visitor.";
const native = "The browser does the work on both sides, so there is nothing of either library to time.";
export const none: Readonly<Record<string, string>> = {
  alert: still,
  "aspect-ratio": still,
  avatar: "It changes when its picture has loaded, not when the visitor does something.",
  badge: still,
  breadcrumb: "It is links. The menu in the example is timed under Dropdown Menu.",
  button: "A press does what the page wants. The button itself does nothing more.",
  "button-group": "It is buttons beside each other. The menu in the example is timed under Dropdown Menu.",
  card: still,
  direction: "It only says in which direction the text runs.",
  empty: still,
  field: "It places labels and texts around a control. The controls are timed on their own.",
  input: native,
  "input-group": "It places icons and texts around a field, and the browser does the typing.",
  item: still,
  kbd: still,
  label: "The browser hands a press on a label to its control, on both sides.",
  "native-select": native,
  pagination: "It is links, and a press loads another page.",
  progress: "It follows a value of the page, not the visitor.",
  "scroll-area": "The browser scrolls, on both sides, without waiting for a script.",
  separator: still,
  skeleton: still,
  spinner: still,
  table: still,
  textarea: native,
};
