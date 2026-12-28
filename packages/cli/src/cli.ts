#!/usr/bin/env node
import { Command } from "commander";
import packageJson from "../package.json" with { type: "json" };
import { add } from "./commands/add.ts";
import { apply } from "./commands/apply.ts";
import { build } from "./commands/build.ts";
import { diff } from "./commands/diff.ts";
import { docs } from "./commands/docs.ts";
import { eject } from "./commands/eject.ts";
import { info } from "./commands/info.ts";
import { init } from "./commands/init.ts";
import { mcp } from "./commands/mcp.ts";
import { migrate } from "./commands/migrate.ts";
import { preset } from "./commands/preset.ts";
import { registry } from "./commands/registry/index.ts";
import { search } from "./commands/search.ts";
import { view } from "./commands/view.ts";

process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));

const program = new Command()
  .name("stato-ui")
  .description("build your component library")
  .version(packageJson.version, "-v, --version", "display the version number");

for (const command of [
  init,
  apply,
  add,
  diff,
  docs,
  view,
  search,
  migrate,
  eject,
  info,
  build,
  mcp,
  preset,
  registry,
]) {
  program.addCommand(command);
}

program.parse();
