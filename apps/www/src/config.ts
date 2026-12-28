export const site = {
  name: "StatoSphere UI",
  url: "https://ui.statosphere.dev",
  description:
    "The components of shadcn/ui, ported to StatoSphere. Composable, accessible, and yours to change: plain HTML, with a small script only where a component needs one.",
  links: {
    github: "https://github.com/eDonec/statosphere-ui",
    shadcn: "https://twitter.com/shadcn",
    original: "https://ui.shadcn.com",
    contributors: "https://github.com/shadcn-ui/ui/graphs/contributors",
    statosphere: "https://www.statosphere.dev",
  },
} as const;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/docs/installation/", label: "Docs" },
  { href: "/docs/components/", label: "Components" },
  { href: "/blocks/", label: "Blocks" },
  { href: "/charts/area/", label: "Charts" },
  { href: "/typeset/", label: "Typeset" },
  { href: "/create/", label: "Create" },
] as const;

export const sections = [
  { href: "/docs/", label: "Introduction" },
  { href: "/docs/components/", label: "Components" },
  { href: "/docs/installation/", label: "Installation" },
  { href: "/docs/theming/", label: "Theming" },
  { href: "/docs/cli/", label: "CLI" },
  { href: "/docs/rtl/", label: "RTL" },
  { href: "/docs/skills/", label: "Skills" },
  { href: "/docs/mcp/", label: "MCP Server" },
  { href: "/docs/registry/", label: "Registry" },
  { href: "/docs/forms/", label: "Forms" },
  { href: "/docs/changelog/", label: "Changelog" },
] as const;

export const themeColors = { light: "#ffffff", dark: "#0a0a0a" } as const;
