import { SITE_URL } from "./registry/constants.ts";

export const FRAMEWORKS = {
  statosphere: {
    name: "statosphere",
    label: "StatoSphere",
    links: {
      installation: `${SITE_URL}/docs/installation/manual`,
      tailwind: "https://www.statosphere.dev/docs/styles",
    },
  },
  manual: {
    name: "manual",
    label: "Manual",
    links: {
      installation: `${SITE_URL}/docs/installation/manual`,
      tailwind: "https://tailwindcss.com/docs/installation",
    },
  },
} as const;

export type Framework = (typeof FRAMEWORKS)[keyof typeof FRAMEWORKS];
