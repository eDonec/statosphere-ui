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

export const CHARTS = {
  "chart-area-interactive": { ".recharts-area-curve": 2 },
  "chart-bar-interactive": { ".recharts-bar-rectangle": 91 },
  "chart-line-default": { ".recharts-line-curve": 1 },
  "chart-pie-interactive": { ".recharts-pie-sector": 5 },
  "chart-pie-simple": { ".recharts-pie-sector": 5 },
  "chart-radar-default": { ".recharts-radar .recharts-polygon": 1, ".recharts-polar-angle-axis-tick": 6 },
  "chart-radial-simple": { ".recharts-radial-bar-sector": 5 },
  "chart-tooltip-default": { ".recharts-bar-rectangle": 12 },
};
