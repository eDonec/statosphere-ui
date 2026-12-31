import { readdirSync } from "node:fs";
import path from "node:path";

const EXAMPLES = path.resolve(import.meta.dirname, "../../../../apps/www/src/examples");

export const SITES = {
  nova: { style: "nova", icons: "lucide", rtl: false },
  maia: { style: "maia", icons: "hugeicons", rtl: true },
} as const;

export type SiteName = keyof typeof SITES;

const OPENING =
  /^(?:alert-dialog|combobox|context-menu|date-picker|dialog|drawer|dropdown-menu|hover-card|menubar|navigation-menu|popover|select|sheet|sonner|toast|tooltip)-/;
const NEEDS_MORE = /^(?:code-block-(?:demo|show-more|show-more-scroll|streaming|tabs|typeset)$|form-)/;

export const isOpening = (example: string) =>
  example === "corners" || (OPENING.test(example) && !example.endsWith("-disabled"));

export const getExamples = (site: SiteName) => [
  "corners",
  ...readdirSync(EXAMPLES)
    .map((file) => file.replace(/\.tsx$/, ""))
    .filter((name) => !NEEDS_MORE.test(name))
    .filter((name) =>
      SITES[site].rtl
        ? /-rtl$|-sides?$/.test(name)
        : !name.endsWith("-rtl") && (name.endsWith("-demo") || OPENING.test(name) || /^(?:scroll-|command-)/.test(name)),
    )
    .sort(),
];
