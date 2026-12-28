import { createTemplate } from "./create-template.ts";
import { fontsourceMonorepoInit } from "./monorepo.ts";

export type { TemplateInitOptions, TemplateOptions } from "./create-template.ts";
export { createTemplate, resolveTemplate } from "./create-template.ts";

export const templates = {
  site: createTemplate({
    name: "site",
    title: "StatoSphere",
    description: "A site with Tailwind CSS and the components set up",
    defaultProjectName: "stato-site",
    templateDir: "site",
    frameworks: ["statosphere"],
    monorepo: {
      templateDir: "site-monorepo",
      init: fontsourceMonorepoInit,
    },
  }),
};

export function getTemplateForFramework(frameworkName?: string) {
  if (!frameworkName) {
    return undefined;
  }

  for (const [key, template] of Object.entries(templates)) {
    if (template.frameworks.includes(frameworkName)) {
      return key;
    }
  }

  return undefined;
}
