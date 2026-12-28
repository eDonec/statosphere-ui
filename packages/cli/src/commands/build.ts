import * as fs from "node:fs/promises";
import * as path from "node:path";
import { Command } from "commander";
import { logger } from "../logger.ts";
import { preFlightBuild } from "../preflights/preflight-build.ts";
import { createRegistryCatalog, createRegistryItem, readRegistryWithIncludes } from "../registry/loader.ts";
import { z } from "../schema/z.ts";
import { spinner } from "../spinner.ts";
import { handleError } from "../utils/handle-error.ts";

export const buildOptionsSchema = z.object({
  cwd: z.string(),
  registryFile: z.string(),
  outputDir: z.string(),
});

export const build = new Command()
  .name("build")
  .description("build components for a stato-ui registry")
  .argument("[registry]", "path to registry.json file", "./registry.json")
  .option("-o, --output <path>", "destination directory for json files", "./public/r")
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .action(async (registryFile: string, opts) => {
    try {
      const options = buildOptionsSchema.parse({
        cwd: path.resolve(opts.cwd),
        registryFile,
        outputDir: opts.output,
      });

      const { resolvePaths } = await preFlightBuild(options);
      const registryResult = await readRegistryWithIncludes(resolvePaths.registryFile, {
        cwd: resolvePaths.cwd,
      });
      const resolvedRegistry = registryResult.registry;
      const registryRootDir = registryResult.usesInclude ? path.dirname(resolvePaths.registryFile) : resolvePaths.cwd;
      const registryCatalog = createRegistryCatalog(registryResult, registryRootDir, resolvePaths.cwd);

      const buildSpinner = spinner("Building registry...");
      for (const registryItem of resolvedRegistry.items) {
        buildSpinner.start(`Building ${registryItem.name}...`);

        const registryItemForBuild = await createRegistryItem(
          registryItem,
          registryResult,
          registryRootDir,
          resolvePaths.cwd,
        );

        const outputPath = path.resolve(resolvePaths.outputDir, `${registryItemForBuild.name}.json`);
        await fs.mkdir(path.dirname(outputPath), { recursive: true });
        await fs.writeFile(outputPath, JSON.stringify(registryItemForBuild, null, 2));
      }

      if (registryResult.usesInclude) {
        await fs.writeFile(
          path.resolve(resolvePaths.outputDir, "registry.json"),
          JSON.stringify(registryCatalog, null, 2),
        );
      } else {
        await fs.copyFile(resolvePaths.registryFile, path.resolve(resolvePaths.outputDir, "registry.json"));
      }

      buildSpinner.succeed("Building registry.");
    } catch (error) {
      logger.break();
      handleError(error);
    }
  });
