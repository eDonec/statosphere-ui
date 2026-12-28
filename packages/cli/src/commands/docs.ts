import { Command } from "commander";
import { highlighter } from "../highlighter.ts";
import { logger } from "../logger.ts";
import { getBuiltinRegistryIndex } from "../registry/api.ts";
import { SITE_URL as PUBLIC_URL } from "../preset/site.ts";
import { SITE_URL } from "../registry/constants.ts";
import { handleError } from "../utils/handle-error.ts";



export const docs = new Command()
  .name("docs")
  .description("get docs, api references and usage examples for components")
  .argument("<components...>", "component names")
  .option("--json", "output as JSON.", false)
  .action(async (components, opts) => {
    try {
      const index = await getBuiltinRegistryIndex();

      if (!index) {
        logger.error("Failed to fetch the registry index.");
        process.exit(1);
      }

      const results: {
        component: string;
        links: Record<string, string>;
      }[] = [];

      for (const component of components) {
        const item = index.find((entry) => entry.name === component);

        if (!item) {
          logger.error(`Component ${highlighter.info(component)} not found in the registry.`);
          process.exit(1);
        }

        const links = item.meta?.links as Record<string, string> | undefined;

        if (!links || Object.keys(links).length === 0) {
          logger.warn(`No documentation links available for ${highlighter.info(component)}.`);
          continue;
        }

        results.push({
          component,
          links: normalizeLinks(links),
        });
      }

      if (opts.json) {
        console.log(JSON.stringify({ results }, null, 2));
        return;
      }

      const maxKeyLength = Math.max(...results.flatMap((r) => Object.keys(r.links).map((k) => k.length)));

      for (const { component, links } of results) {
        logger.log(highlighter.info(component));
        for (const [key, value] of Object.entries(links)) {
          logger.log(`  - ${key.padEnd(maxKeyLength + 2)}${value}`);
        }
        logger.break();
      }
    } catch (error) {
      handleError(error);
    }
  });

export function normalizeLinks(links: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(links).map(([key, value]) => [
      key,
      value === PUBLIC_URL || value.startsWith(`${PUBLIC_URL}/`)
        ? `${SITE_URL}${value.slice(PUBLIC_URL.length)}`
        : value,
    ]),
  );
}
