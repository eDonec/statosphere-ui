import type { SiteName } from "./pages.ts";

const SAME_IN_SHADCN = "a site made with shadcn's CLI shows the same, since the classes are the same there";

export const SAME_AS_SHADCN: { rule: string; sites: SiteName[]; reason: string }[] = [
  {
    rule: ".cn-button-size-sm, .cn-toggle-size-sm { line-height: inherit; }",
    sites: ["nova"],
    reason: `cn() takes text-sm away beside text-[0.8rem], and its line height with it: ${SAME_IN_SHADCN}`,
  },
  {
    rule: ":is([data-variant=legend], [data-variant=legend] + template) + .cn-field-description { margin-top: calc(var(--spacing) * -1.5); }",
    sites: ["nova", "maia"],
    reason: `The look for the text below a legend is more specific than nth-last-2:-mt-1: ${SAME_IN_SHADCN}`,
  },
  {
    rule: ".cn-button.px-2\\.5:has([data-icon=inline-start]) { padding-inline-start: calc(var(--spacing) * 2); }",
    sites: ["nova"],
    reason: `The page gives px-2.5, the look has a class of its own for a button with an icon: ${SAME_IN_SHADCN}`,
  },
  {
    rule: ".cn-input.bg-background:is(.dark *) { background-color: color-mix(in oklab, var(--input) 30%, transparent); }",
    sites: ["nova"],
    reason: `The page gives bg-background, the look has a class of its own for dark pages: ${SAME_IN_SHADCN}`,
  },
  {
    rule: ".cn-menubar-content:is(.dark *), .cn-menubar-sub-content:is(.dark *) { --tw-ring-color: color-mix(in oklab, var(--foreground) 10%, transparent); }",
    sites: ["maia"],
    reason: `The look of Dropdown Menu below it has a class of its own for dark pages: ${SAME_IN_SHADCN}`,
  },
];

const CENTRED = "It is centred, from the other edge: the box is compared too, and is the same when it shows";

const ACCEPTED: { site: SiteName; element: RegExp; property: RegExp; reason: string }[] = [
  { site: "maia", element: /^div\[alert-dialog-content\]/, property: /^(?:left|right|inset-inline-\w+|translate)$/, reason: CENTRED },
  {
    site: "maia",
    element: /^div\[resizable-handle\]/,
    property: /^::after(?:left|right|inset-inline-\w+|translate)$/,
    reason: CENTRED,
  },
  {
    site: "maia",
    element: /^input\[input-otp\]/,
    property: /^(?:::placeholder)?text-align$/,
    reason: "--rtl writes text-start for text-left. The input lies unseen over the boxes that show its digits",
  },
  {
    site: "maia",
    element: /^div\[sheet-content\]/,
    property: /^translate$/,
    reason: "--rtl turns the last 40 px of the way in round, also for a side that is named left or right, as shadcn's does",
  },
  {
    site: "maia",
    element: /^button\[sidebar-rail\]/,
    property: /^(?:::after)?cursor$/,
    reason: "--rtl swaps the two pointers, also for a side that is named left or right, as shadcn's does",
  },
];

export const isAccepted = (site: SiteName, element: string, property: string) =>
  ACCEPTED.some((one) => one.site === site && one.element.test(element) && one.property.test(property));
