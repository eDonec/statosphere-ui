export type Installation = "cli" | "package" | "manual";

export const preferences = $store(
  { manager: "pnpm" as "pnpm" | "npm" | "yarn" | "bun", installation: "cli" as Installation },
  { persist: "local", key: "docs-preferences", version: 1, reflect: { manager: "data-manager", installation: "data-installation" } },
);
