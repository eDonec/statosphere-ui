import type { Project } from "./address";

const cli = "npx @statosphere/ui-cli@latest";

export const applyModes = [
  { value: "full", title: "Full preset", description: "Everything from the preset, including components, theme, and fonts." },
  { value: "theme", title: "Theme only", description: "Theme tokens only, like colors, radii, and shadows. Components stay as they are." },
  { value: "font", title: "Fonts only", description: "Only preset fonts for body and headings. Components stay as they are." },
] as const;

export type ApplyMode = (typeof applyModes)[number]["value"];

export const initCommand = (code: string, { monorepo, rtl, pointer }: Omit<Project, "item">): string =>
  `${cli} init --preset ${code} --template site${monorepo ? " --monorepo" : ""}${rtl ? " --rtl" : ""}${pointer ? " --pointer" : ""}`;

export const applyCommand = (code: string, mode: ApplyMode): string => `${cli} apply --preset ${code}${mode === "full" ? "" : ` --only ${mode}`}`;

export const promptOf = (command: string, monorepo: boolean): string =>
  [
    "Make sure the StatoSphere UI skill is installed. If not, install it with:",
    "npx skills add eDonec/statosphere-ui",
    `Then create a new StatoSphere ${monorepo ? "monorepo" : "site"} using the following command:`,
    command,
  ].join("\n\n");
