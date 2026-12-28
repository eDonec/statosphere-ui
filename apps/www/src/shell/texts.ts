import { site } from "../config";

export const texts = {
  site: { title: site.name, description: "The components of shadcn/ui, ported to StatoSphere." },
  home: {
    title: "The Foundation for your Design System",
    description:
      "The components of shadcn/ui, ported to StatoSphere. Composable, accessible, with thoughtful defaults, and no React. Build your own component library with code you can customize, extend, and make your own.",
  },
  colors: {
    title: "Tailwind Colors in Every Format",
    description: "The complete Tailwind color palette in HEX, RGB, HSL, OKLCH, CSS variables, and classes. Ready to copy and paste into your project.",
  },
  examples: {
    title: "The Foundation for your Design System",
    description: "A set of beautifully designed components that you can customize, extend, and build on. Start here then make it your own. Open Source. Open Code.",
  },
  blocks: {
    title: "Building Blocks for the Web",
    description: "Clean, modern building blocks. Copy and paste into your sites. Plain HTML, with script only where a block needs it. Open Source. Free forever.",
  },
} as const;
