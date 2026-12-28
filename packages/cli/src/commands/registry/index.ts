import { Command } from "commander";
import { add } from "./add.ts";
import { validate } from "./validate.ts";

export const registry = new Command()
  .name("registry")
  .description("manage registries")
  .addCommand(add)
  .addCommand(validate);
