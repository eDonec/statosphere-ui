import { Command } from "commander";
import { highlighter } from "../../highlighter.ts";
import { logger } from "../../logger.ts";

export const mcp = new Command()
  .name("registry:mcp")
  .description("starts the registry MCP server [DEPRECATED]")
  .option("-c, --cwd <cwd>", "the working directory. defaults to the current directory.", process.cwd())
  .action(async () => {
    logger.warn(
      `The ${highlighter.info("stato-ui registry:mcp")} command is deprecated. Use the ${highlighter.info(
        "stato-ui mcp",
      )} command instead.`,
    );
    logger.break();
  });
