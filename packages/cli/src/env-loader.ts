import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

const ENV_FILES = [".env.local", ".env.development.local", ".env.development", ".env"];

export async function loadEnvFiles(
  cwd: string = process.cwd(),
  options: { processEnv?: NodeJS.ProcessEnv } = {},
): Promise<NodeJS.ProcessEnv> {
  const env = options.processEnv ?? process.env;
  for (const file of ENV_FILES) {
    let content: string;
    try {
      content = readFileSync(join(cwd, file), "utf8");
    } catch {
      continue;
    }
    for (const [key, value] of Object.entries(parseEnv(content))) {
      env[key] ??= value?.replace(/\$\{(\w+)\}/g, (_, name) => env[name] ?? "");
    }
  }
  return env;
}
