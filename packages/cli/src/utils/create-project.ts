import path from "node:path";
import prompts from "prompts";
import type { initOptionsSchema } from "../commands/init.ts";
import fs from "../fs.ts";
import { getPackageManager } from "../get-package-manager.ts";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import type { z } from "../schema/z.ts";
import { resolveTemplate, templates } from "../templates/index.ts";

export async function createProject(
  options: Pick<z.infer<typeof initOptionsSchema>, "cwd" | "name" | "force" | "template" | "monorepo">,
) {
  let template: keyof typeof templates =
    options.template && options.template in templates ? (options.template as keyof typeof templates) : "site";

  const resolved = resolveTemplate(templates[template], {
    monorepo: options.monorepo,
  });
  let projectName: string = options.name ?? resolved.defaultProjectName;

  if (!options.force) {
    const { type, name } = await prompts([
      {
        type: options.template || Object.keys(templates).length === 1 ? null : "select",
        name: "type",
        message: `The path ${highlighter.info(
          options.cwd,
        )} does not contain a package.json file.\n  Would you like to start a new project?`,
        choices: Object.entries(templates).map(([key, t]) => ({
          title: t.title,
          value: key,
          description: t.description,
        })),
        initial: 0,
      },
      {
        type: options.name ? null : "text",
        name: "name",
        message: "What is your project named?",
        initial: projectName,
        format: (value: string) => value.trim(),
        validate: (value: string) => (value.length > 128 ? `Name should be less than 128 characters.` : true),
      },
    ]);

    template = type ?? template;
    projectName = name ?? projectName;
  }

  const effectiveTemplate = resolveTemplate(templates[template], {
    monorepo: options.monorepo,
  });

  const packageManager = await getPackageManager(options.cwd, {
    withFallback: true,
  });

  const projectPath = path.join(options.cwd, projectName);

  try {
    await fs.access(options.cwd, fs.constants.W_OK);
  } catch (_error) {
    logger.break();
    logger.error(`The path ${highlighter.info(options.cwd)} is not writable.`);
    logger.error(
      `It is likely you do not have write permissions for this folder or the path ${highlighter.info(
        options.cwd,
      )} does not exist.`,
    );
    logger.break();
    process.exit(1);
  }

  if (fs.existsSync(path.resolve(options.cwd, projectName, "package.json"))) {
    logger.break();
    logger.error(`A project with the name ${highlighter.info(projectName)} already exists.`);
    logger.error(`Please choose a different name and try again.`);
    logger.break();
    process.exit(1);
  }

  await effectiveTemplate.scaffold({
    projectPath,
    packageManager,
    cwd: options.cwd,
  });

  return {
    projectPath,
    projectName,
    template,
  };
}
