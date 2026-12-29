import path from "node:path";
import fs from "./fs.ts";
import fg from "./glob.ts";
import { highlighter } from "./highlighter.ts";
import { logger } from "./logger.ts";

const FRAMEWORK_CONFIG_FILES = [
  "stato.config.*",
  "next.config.*",
  "vite.config.*",
  "astro.config.*",
  "remix.config.*",
  "nuxt.config.*",
  "svelte.config.*",
  "gatsby-config.*",
  "angular.json",
];

export async function isMonorepoRoot(cwd: string) {
  if (fs.existsSync(path.resolve(cwd, "pnpm-workspace.yaml"))) {
    return true;
  }

  const packageJsonPath = path.resolve(cwd, "package.json");
  if (fs.existsSync(packageJsonPath)) {
    try {
      const packageJson = await fs.readJson(packageJsonPath);
      if (packageJson.workspaces) {
        return true;
      }
    } catch {}
  }

  if (fs.existsSync(path.resolve(cwd, "lerna.json"))) {
    return true;
  }

  if (fs.existsSync(path.resolve(cwd, "nx.json"))) {
    return true;
  }

  return false;
}

async function dependsOnStatosphere(folder: string) {
  try {
    const {
      dependencies,
      devDependencies,
      statosphere: isLibrary,
    } = await fs.readJson(path.resolve(folder, "package.json"));
    return !isLibrary && Boolean(dependencies?.statosphere ?? devDependencies?.statosphere);
  } catch {
    return false;
  }
}

export async function getMonorepoTargets(cwd: string) {
  const patterns = await getWorkspacePatterns(cwd);

  if (!patterns.length) {
    return [];
  }

  const dirs = await fg(patterns, {
    cwd,
    onlyDirectories: true,
    ignore: ["**/node_modules/**"],
    suppressErrors: true,
  });

  const targets: { name: string; hasConfig: boolean }[] = [];

  for (const dir of dirs) {
    const fullPath = path.resolve(cwd, dir);

    if (!fs.existsSync(path.resolve(fullPath, "package.json"))) {
      continue;
    }

    const hasComponentsJson = fs.existsSync(path.resolve(fullPath, "components.json"));

    const hasFrameworkConfig = FRAMEWORK_CONFIG_FILES.some((pattern) => {
      const matches = fg.sync(pattern, {
        cwd: fullPath,
        dot: true,
      });
      return matches.length > 0;
    });

    if (hasComponentsJson || hasFrameworkConfig || (await dependsOnStatosphere(fullPath))) {
      targets.push({
        name: dir,
        hasConfig: hasComponentsJson,
      });
    }
  }

  return targets;
}

export function formatMonorepoMessage(
  command: string,
  targets: { name: string; hasConfig: boolean }[],
  options?: {
    cwdFlag?: string;
  },
) {
  const cwdFlag = options?.cwdFlag ?? "-c";

  logger.break();
  logger.log(`It looks like you are running ${highlighter.info(command)} from a monorepo root.`);
  logger.log(`To use the components in a specific workspace, use the ${highlighter.info(cwdFlag)} flag:`);
  logger.break();

  for (const target of targets) {
    logger.log(`  stato-ui ${command} ${cwdFlag} ${target.name}`);
  }

  logger.break();
}

export async function getWorkspacePatterns(cwd: string) {
  const patterns: string[] = [];

  const pnpmWorkspacePath = path.resolve(cwd, "pnpm-workspace.yaml");
  if (fs.existsSync(pnpmWorkspacePath)) {
    const content = await fs.readFile(pnpmWorkspacePath, "utf8");
    patterns.push(...parsePnpmWorkspacePackages(content));
  }

  const packageJsonPath = path.resolve(cwd, "package.json");
  if (fs.existsSync(packageJsonPath)) {
    try {
      const packageJson = await fs.readJson(packageJsonPath);
      const workspaces = Array.isArray(packageJson.workspaces)
        ? packageJson.workspaces
        : packageJson.workspaces?.packages;
      if (Array.isArray(workspaces)) {
        patterns.push(...workspaces.filter((w: string) => !w.startsWith("!")));
      }
    } catch {}
  }

  return Array.from(new Set(patterns));
}

export function parsePnpmWorkspacePackages(content: string) {
  const patterns: string[] = [];
  let inPackages = false;
  let packagesIndent = 0;

  for (const line of content.split("\n")) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const keyMatch = line.match(/^(\s*)([A-Za-z0-9_-]+)\s*:/);
    if (keyMatch) {
      packagesIndent = keyMatch[1].length;
      inPackages = keyMatch[2] === "packages";
      continue;
    }

    if (!inPackages) {
      continue;
    }

    const itemMatch = line.match(/^(\s*)-\s*(.+?)\s*(?:#.*)?$/);
    if (!itemMatch || itemMatch[1].length <= packagesIndent) {
      continue;
    }

    patterns.push(itemMatch[2].trim().replace(/^["']|["']$/g, ""));
  }

  return patterns;
}
