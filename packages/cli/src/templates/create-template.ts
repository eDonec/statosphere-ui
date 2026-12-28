import path from "node:path";
import fs from "../fs.ts";
import type { Config } from "../get-config.ts";
import { parsePnpmWorkspacePackages } from "../get-monorepo-info.ts";
import { execa } from "../run.ts";
import type { RegistryItem } from "../schema/schema.ts";
import { spinner } from "../spinner.ts";
import { handleError } from "../utils/handle-error.ts";

const TEMPLATES_DIR = "templates";

export interface TemplateOptions {
  projectPath: string;
  packageManager: string;
  cwd: string;
}

export interface TemplateInitOptions {
  projectPath: string;
  components: string[];
  registryBaseConfig?: Record<string, unknown>;
  rtl: boolean;
  menuColor?: string;
  menuAccent?: string;
  iconLibrary?: string;
  silent: boolean;
}

export interface TemplateConfig {
  name: string;
  title: string;
  description?: string;
  defaultProjectName: string;
  templateDir: string;
  frameworks?: string[];
  scaffold?: (options: TemplateOptions) => Promise<void>;
  init?: (options: TemplateInitOptions) => Promise<Config>;
  files?: RegistryItem["files"];
  postInit?: (options: { projectPath: string }) => Promise<void>;
  monorepo?: {
    templateDir: string;
    defaultProjectName?: string;
    init?: (options: TemplateInitOptions) => Promise<Config>;
    files?: RegistryItem["files"];
  };
}

export function createTemplate(config: TemplateConfig) {
  return {
    ...config,
    frameworks: config.frameworks ?? [],
    scaffold:
      config.scaffold ??
      defaultScaffold({
        title: config.title,
        templateDir: config.templateDir,
      }),
    postInit: config.postInit ?? defaultPostInit,
  };
}

export function resolveTemplate(template: ReturnType<typeof createTemplate>, { monorepo }: { monorepo?: boolean }) {
  if (!monorepo || !template.monorepo) {
    return template;
  }

  const m = template.monorepo;
  const resolved = {
    ...template,
    templateDir: m.templateDir,
    defaultProjectName: m.defaultProjectName ?? m.templateDir,
    init: m.init ?? template.init,
    files: m.files ?? template.files,
  };

  resolved.scaffold = defaultScaffold({
    title: template.title,
    templateDir: m.templateDir,
  });

  return resolved;
}

export function getInstallArgs(packageManager: string): string[] {
  switch (packageManager) {
    case "pnpm":
      return ["--no-frozen-lockfile"];
    case "yarn":
      return ["--no-immutable"];
    case "npm":
      return ["--no-audit", "--no-fund"];
    default:
      return [];
  }
}

export async function adaptWorkspaceConfig(projectPath: string, packageManager: string) {
  if (packageManager === "pnpm") {
    return;
  }

  const pnpmWorkspacePath = path.join(projectPath, "pnpm-workspace.yaml");
  const packageJsonPath = path.join(projectPath, "package.json");

  const lockFilePath = path.join(projectPath, "pnpm-lock.yaml");
  if (fs.existsSync(lockFilePath)) {
    await fs.remove(lockFilePath);
  }

  const hasPnpmWorkspaceConfig = fs.existsSync(pnpmWorkspacePath);
  const workspacePatterns = hasPnpmWorkspaceConfig
    ? parsePnpmWorkspacePackages(await fs.readFile(pnpmWorkspacePath, "utf8"))
    : [];
  const isMonorepo = workspacePatterns.length > 0;

  if (fs.existsSync(packageJsonPath)) {
    const packageJsonContent = await fs.readFile(packageJsonPath, "utf8");
    const packageJson = JSON.parse(packageJsonContent);

    if (isMonorepo) {
      packageJson.packageManager = await getPackageManagerVersion(packageManager);
    } else {
      delete packageJson.packageManager;
    }

    if (isMonorepo) {
      packageJson.workspaces = workspacePatterns;
    }

    await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + "\n");
  }

  if (hasPnpmWorkspaceConfig) {
    await fs.remove(pnpmWorkspacePath);
  }

  if (isMonorepo && packageManager === "npm") {
    await rewriteWorkspaceProtocol(projectPath);
  }
}

async function getPackageManagerVersion(packageManager: string) {
  try {
    const { stdout } = await execa(packageManager, ["--version"]);
    return `${packageManager}@${stdout.trim()}`;
  } catch {
    return `${packageManager}@*`;
  }
}

export async function rewriteWorkspaceProtocol(dir: string) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === "node_modules") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await rewriteWorkspaceProtocol(fullPath);
    } else if (entry.name === "package.json") {
      const content = await fs.readFile(fullPath, "utf8");
      if (!content.includes("workspace:")) continue;
      const pkg = JSON.parse(content);
      let changed = false;
      for (const depKey of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
        const deps = pkg[depKey];
        if (!deps) continue;
        for (const [name, version] of Object.entries(deps)) {
          if (typeof version === "string" && version.startsWith("workspace:")) {
            deps[name] = "*";
            changed = true;
          }
        }
      }
      if (changed) {
        await fs.writeFile(fullPath, JSON.stringify(pkg, null, 2) + "\n");
      }
    }
  }
}

function findTemplatesDir() {
  if (process.env.STATO_UI_TEMPLATE_DIR) {
    return path.resolve(process.env.STATO_UI_TEMPLATE_DIR);
  }

  let dir = import.meta.dirname;
  while (!fs.existsSync(path.join(dir, TEMPLATES_DIR, "site")) && path.dirname(dir) !== dir) {
    dir = path.dirname(dir);
  }
  return path.join(dir, TEMPLATES_DIR);
}

function defaultScaffold({ title, templateDir }: { title: string; templateDir: string }) {
  return async ({ projectPath, packageManager }: TemplateOptions) => {
    const createSpinner = spinner(`Creating a new ${title} project. This may take a few minutes.`).start();

    try {
      const templatePath = path.join(findTemplatesDir(), templateDir);
      await fs.copy(templatePath, projectPath, {
        filter: (src) => !path.relative(templatePath, src).includes("node_modules"),
      });
      const gitignore = path.join(projectPath, "_gitignore");
      if (fs.existsSync(gitignore)) {
        await fs.move(gitignore, path.join(projectPath, ".gitignore"));
      }

      await adaptWorkspaceConfig(projectPath, packageManager);

      const installArgs = getInstallArgs(packageManager);
      const args = ["install", ...installArgs];
      await execa(packageManager, args, {
        cwd: projectPath,
      });

      const packageJsonPath = path.join(projectPath, "package.json");
      if (fs.existsSync(packageJsonPath)) {
        const packageJsonContent = await fs.readFile(packageJsonPath, "utf8");
        const packageJson = JSON.parse(packageJsonContent);
        packageJson.name = path.basename(projectPath);
        await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + "\n");
      }

      createSpinner?.succeed(`Creating a new ${title} project.`);
    } catch (error) {
      createSpinner?.fail(`Something went wrong creating a new ${title} project.`);
      handleError(error);
    }
  };
}

async function defaultPostInit({ projectPath }: { projectPath: string }) {
  try {
    await execa("git", ["init"], { cwd: projectPath });
    await execa("git", ["add", "-A"], { cwd: projectPath });
    await execa("git", ["commit", "-m", "feat: initial commit"], {
      cwd: projectPath,
    });
  } catch {}
}
