export const preferences = $store(
  { manager: "pnpm" as "pnpm" | "npm" | "yarn" | "bun", installation: "cli" as "cli" | "manual" },
  { persist: "local", key: "docs-preferences", version: 1, reflect: { manager: "data-manager", installation: "data-installation" } },
);
