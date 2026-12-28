import { detect } from "./detect.ts";

export type PackageManager = "yarn" | "pnpm" | "bun" | "npm" | "deno";

export async function getPackageManager(
  targetDir: string,
  { withFallback }: { withFallback?: boolean } = {
    withFallback: false,
  },
): Promise<PackageManager> {
  const packageManager = await detect({ cwd: targetDir });

  if (packageManager === "bun") return "bun";
  if (packageManager === "deno") return "deno";
  if (!withFallback) {
    return packageManager ?? "npm";
  }

  return getPackageManagerFromUserAgent() ?? "npm";
}

export function getPackageManagerFromUserAgent(
  userAgent = process.env.npm_config_user_agent || "",
): PackageManager | null {
  if (userAgent.startsWith("yarn")) {
    return "yarn";
  }

  if (userAgent.startsWith("pnpm")) {
    return "pnpm";
  }

  if (userAgent.startsWith("bun")) {
    return "bun";
  }

  if (userAgent.startsWith("deno")) {
    return "deno";
  }

  if (userAgent.startsWith("npm")) {
    return "npm";
  }

  return null;
}

export function getPackageRunnerCommand(packageManager: PackageManager | null) {
  if (packageManager === "pnpm") return "pnpm dlx";

  if (packageManager === "bun") return "bunx";

  return "npx";
}

export async function getPackageRunner(cwd: string) {
  const packageManager = await getPackageManager(cwd);

  return getPackageRunnerCommand(packageManager);
}
