import path from "node:path";
import fs from "./fs.ts";
import { getPackageInfo } from "./get-package-info.ts";
import { getPackageManager, type PackageManager } from "./get-package-manager.ts";
import { highlighter } from "./highlighter.ts";
import { logger } from "./logger.ts";
import { withNeededVersion } from "./needed-versions.ts";
import { NEEDED_STATOSPHERE } from "./registry/constants.ts";

const UI_PACKAGE = "@statosphere/ui";

const UPGRADES: Record<PackageManager, string> = {
  npm: "npm install",
  pnpm: "pnpm add",
  yarn: "yarn add",
  bun: "bun add",
  deno: "deno add",
};

export function isTooOld(range: string, needed = NEEDED_STATOSPHERE) {
  const [, major, minor, patch, more] = /^[\^~=v]*(\d+)(?:\.(\d+))?(?:\.(\d+))?(.*)$/.exec(range.trim()) ?? [];
  if (major === undefined || /\s|\|\|/.test(more)) {
    return false;
  }

  const [neededMajor, neededMinor, neededPatch] = needed.split(".").map(Number);
  if (Number(major) !== neededMajor) {
    return Number(major) < neededMajor;
  }

  if (minor === undefined || Number(minor) !== neededMinor) {
    return minor !== undefined && Number(minor) < neededMinor;
  }

  const isExact = /^[=v]*\d/.test(range.trim());
  return isExact && patch !== undefined && Number(patch) < neededPatch;
}

export async function findOldStatosphere(cwd: string) {
  const packageInfo = getPackageInfo(cwd, false);
  const isDev = !packageInfo?.dependencies?.statosphere && !!packageInfo?.devDependencies?.statosphere;
  const range = packageInfo?.dependencies?.statosphere ?? packageInfo?.devDependencies?.statosphere;
  if (!range || !isTooOld(range)) {
    return null;
  }

  const manager = await getPackageManager(cwd);
  const wanted = `"${manager === "deno" ? "npm:" : ""}${withNeededVersion("statosphere")}"`;
  const installed = getInstalledVersion(cwd);
  return {
    version: installed && isTooOld(installed) ? installed : range,
    command: [UPGRADES[manager], ...(isDev ? ["-D"] : []), wanted].join(" "),
  };
}

export async function requireStatosphere(folders: string[], dependencies: string[] = [UI_PACKAGE]) {
  const isNeeded = dependencies.some((name) => name === UI_PACKAGE || name.startsWith(`${UI_PACKAGE}@`));

  for (const cwd of new Set(folders)) {
    const old =
      isNeeded || getPackageInfo(cwd, false)?.dependencies?.[UI_PACKAGE] ? await findOldStatosphere(cwd) : null;
    if (!old) {
      continue;
    }

    logger.break();
    logger.error(
      `The site at ${highlighter.info(cwd)} has StatoSphere ${highlighter.info(old.version)}, and ${highlighter.info(
        UI_PACKAGE,
      )} needs ${highlighter.info(NEEDED_STATOSPHERE)} or later.`,
    );
    logger.error(`Raise it there, then run this command again:\n\n  ${highlighter.info(old.command)}`);
    logger.break();
    process.exit(1);
  }
}

function getInstalledVersion(cwd: string) {
  for (let folder = path.resolve(cwd); ; folder = path.dirname(folder)) {
    const manifest = path.join(folder, "node_modules/statosphere/package.json");
    if (fs.existsSync(manifest)) {
      return getPackageInfo(path.dirname(manifest), false)?.version;
    }
    if (folder === path.dirname(folder)) {
      return undefined;
    }
  }
}
