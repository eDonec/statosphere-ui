import { site } from "../config";

export const texts = {
  site: { title: site.name, description: "Accessible, styled components for websites made with StatoSphere." },
  home: {
    title: "The Foundation for your Design System",
    description:
      "Accessible, styled components for websites made with StatoSphere. They become plain HTML, with a script only where one is needed. Ported from shadcn/ui, and yours to change.",
  },
  colors: {
    title: "Tailwind Colors in Every Format",
    description: "The complete Tailwind color palette in HEX, RGB, HSL, OKLCH, CSS variables, and classes. Ready to copy and paste into your project.",
  },
  examples: {
    title: "The Foundation for your Design System",
    description: "Whole pages made with the components: a dashboard, a list of tasks, a login.",
  },
  blocks: {
    title: "Building Blocks for the Web",
    description: "Sidebars, login and sign-up pages and a dashboard to copy into your site. Plain HTML, with a script only where a block needs one.",
  },
  charts: {
    title: "Beautiful Charts & Graphs",
    description: "Ready-to-use charts to copy into your site. They are drawn while the site is built, with a small script for the tooltip and for what a visitor changes.",
  },
} as const;
