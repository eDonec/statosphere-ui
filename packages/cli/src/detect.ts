import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseJsonc } from "./tsconfig.ts";

const LOCKFILES: [file: string, agent: Agent][] = [
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
  ["deno.lock", "deno"],
  ["pnpm-lock.yaml", "pnpm"],
  ["pnpm-workspace.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["package-lock.json", "npm"],
  ["npm-shrinkwrap.json", "npm"],
];

export type Agent = "bun" | "deno" | "pnpm" | "yarn" | "npm";

const AGENTS: readonly string[] = ["bun", "deno", "pnpm", "yarn", "npm"] satisfies Agent[];

function readDeclared(folder: string): Agent | undefined {
  try {
    const { packageManager, devEngines } = parseJsonc(readFileSync(path.join(folder, "package.json"), "utf8"));
    const name = String(packageManager ?? devEngines?.packageManager?.name ?? "")
      .replace(/^\^/, "")
      .split("@")[0];
    return AGENTS.includes(name) ? (name as Agent) : undefined;
  } catch {
    return undefined;
  }
}

export async function detect({ cwd }: { cwd: string }): Promise<Agent | undefined> {
  for (let folder = path.resolve(cwd); ; folder = path.dirname(folder)) {
    const agent = LOCKFILES.find(([file]) => existsSync(path.join(folder, file)))?.[1];
    const found = readDeclared(folder) ?? agent;
    if (found || folder === path.dirname(folder)) {
      return found;
    }
  }
}
