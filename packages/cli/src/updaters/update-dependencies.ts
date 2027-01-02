import path from "node:path";
import fsExtra from "../fs.ts";
import type { Config } from "../get-config.ts";
import { getPackageInfo } from "../get-package-info.ts";
import { getPackageManager } from "../get-package-manager.ts";
import { withNeededVersion } from "../needed-versions.ts";
import { execa } from "../run.ts";
import { runPackageManager } from "../run-package-manager.ts";
import type { RegistryItem } from "../schema/schema.ts";
import { spinner } from "../spinner.ts";

const NPM_FLAGS = ["--no-audit", "--no-fund"];

export async function updateDependencies(
  dependencies: RegistryItem["dependencies"],
  devDependencies: RegistryItem["devDependencies"],
  config: Config,
  options: {
    silent?: boolean;
  },
) {
  const packageInfo = getPackageInfo(config.resolvedPaths.cwd, false);
  const packageManager = await getUpdateDependenciesPackageManager(config);

  const skipInstalled = packageManager !== "expo";
  dependencies = normalizeDependencyRequests(dependencies, packageInfo, {
    skipInstalled,
  });
  devDependencies = normalizeDependencyRequests(devDependencies, packageInfo, {
    skipInstalled,
  });

  if (!dependencies?.length && !devDependencies?.length) {
    return;
  }

  options = {
    silent: false,
    ...options,
  };

  const dependenciesSpinner = spinner(`Installing dependencies.`, {
    silent: options.silent,
  })?.start();

  await installWithPackageManager(packageManager, dependencies, devDependencies, config.resolvedPaths.cwd);

  dependenciesSpinner?.succeed();
}

export async function installDependencies(cwd: string, dependencies: string[], devDependencies: string[] = []) {
  const packageInfo = getPackageInfo(cwd, false);
  dependencies = normalizeDependencyRequests(dependencies, packageInfo);
  devDependencies = normalizeDependencyRequests(devDependencies, packageInfo);

  if (!dependencies.length && !devDependencies.length) {
    return;
  }

  await installWithPackageManager(await getPackageManager(cwd), dependencies, devDependencies, cwd);
}

export async function removeDependencies(cwd: string, dependencies: string[]) {
  assertSafeDependencies(dependencies);
  const packageInfo = getPackageInfo(cwd, false);
  dependencies = dependencies.filter((dependency) => hasDeclaredDependency(packageInfo, dependency));

  if (!dependencies.length) {
    return;
  }

  const packageManager = await getPackageManager(cwd);
  if (packageManager === "npm") {
    await execa("npm", ["uninstall", ...NPM_FLAGS, "--", ...dependencies], {
      cwd,
    });
    return;
  }

  if (packageManager === "deno") {
    const packageJsonPath = path.resolve(cwd, "package.json");
    const packageJson = await fsExtra.readJson(packageJsonPath);
    for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
      for (const dependency of dependencies) {
        delete packageJson[field]?.[dependency];
      }
    }
    await fsExtra.writeJson(packageJsonPath, packageJson, { spaces: 2 });
    return;
  }

  await runPackageManager(packageManager, ["remove", "--", ...dependencies], { cwd });
}

function normalizeDependencyRequests(
  dependencies: RegistryItem["dependencies"] = [],
  packageInfo: ReturnType<typeof getPackageInfo>,
  { skipInstalled = true }: { skipInstalled?: boolean } = {},
) {
  const installedDependencies = new Set([
    ...Object.keys(packageInfo?.dependencies ?? {}),
    ...Object.keys(packageInfo?.devDependencies ?? {}),
    ...Object.keys(packageInfo?.optionalDependencies ?? {}),
    ...Object.keys(packageInfo?.peerDependencies ?? {}),
  ]);

  const installRequests = new Map<string, { dependency: string; hasSpecifier: boolean }>();

  for (const dependency of dependencies) {
    const packageRequest = parsePackageRequest(dependency);

    if (!packageRequest) {
      installRequests.set(dependency, { dependency, hasSpecifier: true });
      continue;
    }

    if (skipInstalled && !packageRequest.hasSpecifier && installedDependencies.has(packageRequest.name)) {
      continue;
    }

    const existing = installRequests.get(packageRequest.name);
    if (!existing || (!existing.hasSpecifier && packageRequest.hasSpecifier)) {
      installRequests.set(packageRequest.name, {
        dependency,
        hasSpecifier: packageRequest.hasSpecifier,
      });
    }
  }

  return Array.from(installRequests.values()).map(({ dependency }) => withNeededVersion(dependency));
}

function parsePackageRequest(dependency: string) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(dependency)) {
    return null;
  }

  const match = dependency.startsWith("@")
    ? dependency.match(/^(@[^/]+\/[^@/]+)(@.+)?$/)
    : dependency.match(/^([^@/]+)(@.+)?$/);

  if (!match) {
    return null;
  }

  return {
    name: match[1],
    hasSpecifier: Boolean(match[2]),
  };
}

function hasDeclaredDependency(packageInfo: ReturnType<typeof getPackageInfo>, dependency: string) {
  return Boolean(
    packageInfo?.dependencies?.[dependency] ??
      packageInfo?.devDependencies?.[dependency] ??
      packageInfo?.optionalDependencies?.[dependency] ??
      packageInfo?.peerDependencies?.[dependency],
  );
}

async function getUpdateDependenciesPackageManager(config: Config) {
  const expoVersion = getPackageInfo(config.resolvedPaths.cwd, false)?.dependencies?.expo;

  if (expoVersion) {
    return "expo";
  }

  return getPackageManager(config.resolvedPaths.cwd);
}

export function assertSafeDependencies(deps: string[]) {
  for (const dep of deps) {
    if (dep.trim().startsWith("-")) {
      throw new Error(`Invalid dependency "${dep}": dependency names cannot start with "-".`);
    }
  }
}

async function installWithPackageManager(
  packageManager: Awaited<ReturnType<typeof getUpdateDependenciesPackageManager>>,
  dependencies: string[],
  devDependencies: string[],
  cwd: string,
) {
  if (packageManager === "npm") {
    return installWithNpm(dependencies, devDependencies, cwd);
  }

  if (packageManager === "deno") {
    return installWithDeno(dependencies, devDependencies, cwd);
  }

  if (packageManager === "expo") {
    return installWithExpo(dependencies, devDependencies, cwd);
  }

  assertSafeDependencies(dependencies);
  assertSafeDependencies(devDependencies);

  if (dependencies.length) {
    await runPackageManager(packageManager, ["add", "--", ...dependencies], {
      cwd,
    });
  }

  if (devDependencies.length) {
    await runPackageManager(packageManager, ["add", "-D", "--", ...devDependencies], {
      cwd,
    });
  }
}

async function installWithNpm(dependencies: string[], devDependencies: string[], cwd: string) {
  assertSafeDependencies(dependencies);
  assertSafeDependencies(devDependencies);

  if (dependencies.length) {
    await execa("npm", ["install", ...NPM_FLAGS, "--", ...dependencies], { cwd });
  }

  if (devDependencies.length) {
    await execa("npm", ["install", ...NPM_FLAGS, "-D", "--", ...devDependencies], {
      cwd,
    });
  }
}

async function installWithDeno(dependencies: string[], devDependencies: string[], cwd: string) {
  if (dependencies.length) {
    await execa("deno", ["add", ...dependencies.map((dep) => `npm:${dep}`)], {
      cwd,
    });
  }

  if (devDependencies.length) {
    await execa("deno", ["add", "-D", ...devDependencies.map((dep) => `npm:${dep}`)], { cwd });
  }
}

async function installWithExpo(dependencies: string[], devDependencies: string[], cwd: string) {
  assertSafeDependencies(dependencies);
  assertSafeDependencies(devDependencies);

  if (dependencies.length) {
    await execa("npx", ["expo", "install", "--", ...dependencies], { cwd });
  }

  if (devDependencies.length) {
    await execa("npx", ["expo", "install", "-- -D", "--", ...devDependencies], {
      cwd,
    });
  }
}
