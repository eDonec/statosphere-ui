export const managers = ["pnpm", "npm", "yarn", "bun"] as const;

export type Manager = (typeof managers)[number];
export type Commands = Record<Manager, string>;

const rules: readonly [prefix: string, from: string, to: Omit<Commands, "npm">][] = [
  ["npm install", "npm install", { yarn: "yarn add", pnpm: "pnpm add", bun: "bun add" }],
  ["npx create-stato-site", "npx create-", { yarn: "npx create-", pnpm: "pnpm create ", bun: "bunx --bun create-" }],
  ["npx create-", "npx create-", { yarn: "yarn create ", pnpm: "pnpm create ", bun: "bunx --bun create-" }],
  ["npm create", "npm create", { yarn: "yarn create", pnpm: "pnpm create", bun: "bun create" }],
  ["npx statosphere", "npx", { yarn: "yarn", pnpm: "pnpm exec", bun: "bunx" }],
  ["npx", "npx", { yarn: "yarn dlx", pnpm: "pnpm dlx", bun: "bunx --bun" }],
  ["npm run", "npm run", { yarn: "yarn", pnpm: "pnpm", bun: "bun run" }],
];
const folders: Omit<Commands, "npm"> = { yarn: "yarn --cwd $2 $1", pnpm: "pnpm --dir $2 $1", bun: "bun run --cwd $2 $1" };

const convert = (line: string, manager: Exclude<Manager, "npm">): string => {
  if (/^npm run \S+ --prefix /.test(line)) return line.replace(/^npm run (\S+) --prefix (\S+)/, folders[manager]);
  const rule = rules.find(([prefix]) => line.startsWith(prefix));
  const own = manager === "yarn" && line.startsWith("npx create-stato-site") ? " --pm yarn" : "";
  return rule ? line.replace(rule[1], rule[2][manager]) + own : line;
};

export function commands(code: string): Commands | undefined {
  if (!rules.some(([prefix]) => code.startsWith(prefix))) return undefined;
  const all = (manager: Exclude<Manager, "npm">) => code.split("\n").map((line) => convert(line, manager)).join("\n");
  return { npm: code, yarn: all("yarn"), pnpm: all("pnpm"), bun: all("bun") };
}
