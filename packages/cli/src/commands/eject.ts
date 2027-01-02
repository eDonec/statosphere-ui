import { promises as fs } from "node:fs";
import path from "node:path";
import { Command } from "commander";
import prompts from "prompts";
import fsExtra from "../fs.ts";
import { getConfig } from "../get-config.ts";
import { formatMonorepoMessage, getMonorepoTargets, isMonorepoRoot } from "../get-monorepo-info.ts";
import { getPackageInfo } from "../get-package-info.ts";
import { getPackageManager } from "../get-package-manager.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { SITE_URL } from "../registry/constants.ts";
import { execa } from "../run.ts";
import { runPackageManager } from "../run-package-manager.ts";
import { z } from "../schema/z.ts";
import { spinner } from "../spinner.ts";
import { handleError } from "../utils/handle-error.ts";

export const TAILWIND_IMPORT = /@import\s+["']@statosphere\/ui-cli\/tailwind\.css["'];?\s*\n?/;

export const ejectOptionsSchema = z.object({
  cwd: z.string(),
  yes: z.boolean(),
  silent: z.boolean(),
});

export const eject = new Command()
  .name("eject")
  .description("inline @statosphere/ui-cli/tailwind.css and remove the @statosphere/ui-cli dependency")
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .option("-y, --yes", "skip confirmation prompt.", false)
  .option("-s, --silent", "mute output.", false)
  .action(async (opts) => {
    try {
      const options = ejectOptionsSchema.parse({
        cwd: path.resolve(opts.cwd),
        yes: opts.yes,
        silent: opts.silent,
      });

      await runEject(options);
    } catch (error) {
      handleError(error);
    }
  });

export async function runEject(options: z.infer<typeof ejectOptionsSchema>) {
  if (!fsExtra.existsSync(path.resolve(options.cwd, "components.json"))) {
    if (await isMonorepoRoot(options.cwd)) {
      const targets = await getMonorepoTargets(options.cwd);
      if (targets.length > 0) {
        formatMonorepoMessage("eject", targets);
        process.exit(1);
      }
    }

    logger.break();
    logger.error(`No ${highlighter.info("components.json")} found. Run ${highlighter.info("stato-ui init")} first.`);
    logger.error(`Learn more at ${highlighter.info(`${SITE_URL}/docs/components-json`)}.`);
    logger.break();
    process.exit(1);
  }

  const config = await getConfig(options.cwd);
  if (!config?.resolvedPaths.tailwindCss) {
    logger.break();
    logger.error("Could not resolve the Tailwind CSS file from components.json.");
    logger.break();
    process.exit(1);
  }

  const cssFilepath = config.resolvedPaths.tailwindCss;
  const cssFilepathRelative = path.relative(options.cwd, cssFilepath);
  let cssContent = await fs.readFile(cssFilepath, "utf8");

  if (!TAILWIND_IMPORT.test(cssContent)) {
    logger.break();
    logger.error(
      `Could not find ${highlighter.info('@import "@statosphere/ui-cli/tailwind.css"')} in ${highlighter.info(cssFilepathRelative)}.`,
    );
    logger.error("Nothing to eject.");
    logger.break();
    process.exit(1);
  }

  const packageInfo = getPackageInfo(options.cwd, false);
  const version = getCliVersion(packageInfo);
  const cssPath = resolveCliTailwindCss(options.cwd);
  const ejectedCss = await fs.readFile(cssPath, "utf8");

  if (!options.silent) {
    logger.break();
    logger.warn("This action is not reversible. Future CLI updates to tailwind.css will not apply automatically.");
    logger.break();
  }

  if (!options.yes) {
    logger.log("This will:");
    logger.log(
      `  - Inline ${highlighter.info("@statosphere/ui-cli/tailwind.css")} into ${highlighter.info(cssFilepathRelative)}`,
    );
    logger.log(`  - Remove the ${highlighter.info("@statosphere/ui-cli")} dependency`);
    logger.break();

    const { proceed } = await prompts({
      type: "confirm",
      name: "proceed",
      message: "Proceed?",
      initial: false,
    });

    if (!proceed) {
      process.exit(0);
    }
  }

  const ejectSpinner = spinner(`Inlining ${highlighter.info("@statosphere/ui-cli/tailwind.css")}.`, {
    silent: options.silent,
  })?.start();

  cssContent = cssContent.replace(
    TAILWIND_IMPORT,
    () => `/* ejected from @statosphere/ui-cli@${version} */\n${ejectedCss.trim()}\n\n`,
  );

  await fs.writeFile(cssFilepath, cssContent, "utf8");
  ejectSpinner?.succeed();

  if (hasCliDependency(packageInfo)) {
    const removeSpinner = spinner(`Removing ${highlighter.info("@statosphere/ui-cli")}.`, {
      silent: options.silent,
    })?.start();

    await removeCliDependency(options.cwd);
    removeSpinner?.succeed();
  } else if (!options.silent) {
    logger.warn(
      `The ${highlighter.info("@statosphere/ui-cli")} package was not found in package.json. Skipped removal.`,
    );
  }

  logger.break();
  logger.log(
    `Ejected ${highlighter.info("@statosphere/ui-cli/tailwind.css")} into ${highlighter.info(cssFilepathRelative)}.`,
  );
  logger.break();
}

function getCliVersion(packageInfo: ReturnType<typeof getPackageInfo>) {
  if (!packageInfo) {
    return "unknown";
  }

  return (
    packageInfo.dependencies?.["@statosphere/ui-cli"] ??
    packageInfo.devDependencies?.["@statosphere/ui-cli"] ??
    "unknown"
  )
    .replace(/^[\^~]/, "")
    .trim();
}

function hasCliDependency(packageInfo: ReturnType<typeof getPackageInfo>) {
  if (!packageInfo) {
    return false;
  }

  return Boolean(
    packageInfo.dependencies?.["@statosphere/ui-cli"] || packageInfo.devDependencies?.["@statosphere/ui-cli"],
  );
}

function resolveCliTailwindCss(cwd: string) {
  const projectCss = path.join(cwd, "node_modules/@statosphere/ui-cli/dist/tailwind.css");
  if (fsExtra.existsSync(projectCss)) {
    return projectCss;
  }

  const cliRoot = process.argv[1] ? path.dirname(path.resolve(process.argv[1])) : cwd;

  for (const candidate of [
    path.join(cliRoot, "tailwind.css"),
    path.join(cliRoot, "dist", "tailwind.css"),
    path.join(import.meta.dirname, "tailwind.css"),
    path.join(import.meta.dirname, "../../dist/tailwind.css"),
  ]) {
    if (fsExtra.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error("Could not resolve @statosphere/ui-cli/tailwind.css.");
}

async function removeCliDependency(cwd: string) {
  const packageManager = await getPackageManager(cwd);

  switch (packageManager) {
    case "npm":
      await execa("npm", ["uninstall", "@statosphere/ui-cli"], { cwd });
      break;
    case "pnpm":
      await runPackageManager("pnpm", ["remove", "@statosphere/ui-cli"], { cwd });
      break;
    case "yarn":
      await execa("yarn", ["remove", "@statosphere/ui-cli"], { cwd });
      break;
    case "bun":
      await execa("bun", ["remove", "@statosphere/ui-cli"], { cwd });
      break;
    case "deno": {
      const packageJsonPath = path.join(cwd, "package.json");
      const packageJson = await fsExtra.readJson(packageJsonPath);

      for (const field of ["dependencies", "devDependencies"] as const) {
        if (packageJson[field]?.["@statosphere/ui-cli"]) {
          delete packageJson[field]["@statosphere/ui-cli"];
        }
      }

      await fsExtra.writeJson(packageJsonPath, packageJson, { spaces: 2 });
      break;
    }
  }
}
