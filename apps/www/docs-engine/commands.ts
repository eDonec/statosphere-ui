export const managers = ["pnpm", "npm", "yarn", "bun"] as const;

export type Manager = (typeof managers)[number];
export type Commands = Record<Manager, string>;

const rules: readonly [prefix: string, from: string, to: Omit<Commands, "npm">][] = [
  ["npm install", "npm install", { yarn: "yarn add", pnpm: "pnpm add", bun: "bun add" }],
  ["npx create-", "npx create-", { yarn: "yarn create ", pnpm: "pnpm create ", bun: "bunx --bun create-" }],
  ["npm create", "npm create", { yarn: "yarn create", pnpm: "pnpm create", bun: "bun create" }],
  ["npx", "npx", { yarn: "yarn dlx", pnpm: "pnpm dlx", bun: "bunx --bun" }],
  ["npm run", "npm run", { yarn: "yarn", pnpm: "pnpm", bun: "bun" }],
];

const convert = (line: string, manager: Exclude<Manager, "npm">): string => {
  const rule = rules.find(([prefix]) => line.startsWith(prefix));
  return rule ? line.replace(rule[1], rule[2][manager]) : line;
};

export function commands(code: string): Commands | undefined {
  if (!rules.some(([prefix]) => code.startsWith(prefix))) return undefined;
  const all = (manager: Exclude<Manager, "npm">) => code.split("\n").map((line) => convert(line, manager)).join("\n");
  return { npm: code, yarn: all("yarn"), pnpm: all("pnpm"), bun: all("bun") };
}
