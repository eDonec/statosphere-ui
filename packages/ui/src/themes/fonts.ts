import { FONT_DEFINITIONS, type FontDefinition } from "./font-definitions.ts";

const item = (role: "body" | "heading") => (definition: FontDefinition) => ({
  name: role === "body" ? `font-${definition.name}` : `font-heading-${definition.name}`,
  title: role === "body" ? definition.title : `${definition.title} (Heading)`,
  type: "registry:font" as const,
  font: {
    family: definition.family,
    provider: definition.provider,
    variable: role === "body" ? definition.registryVariable : ("--font-heading" as const),
    ...(definition.weight ? { weight: [...definition.weight] } : {}),
    subsets: [...definition.subsets],
    import: definition.import,
    dependency: definition.dependency,
  },
});

export const bodyFonts = FONT_DEFINITIONS.map(item("body"));
export const headingFonts = FONT_DEFINITIONS.map(item("heading"));
export const fonts = [...bodyFonts, ...headingFonts];
