import { writeSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";
import { highlighter } from "./highlighter.ts";
import { execa, type RunOptions } from "./run.ts";

const waiting = new Set<string>();

export function readIgnoredBuilds(output: string) {
  const text = stripVTControlCharacters(output);
  if (!text.includes("ERR_PNPM_IGNORED_BUILDS")) {
    return null;
  }
  const list = text.match(/Ignored build scripts:([\s\S]*?)(?:\n\s*\n|\n\s*help:|$)/)?.[1] ?? "";
  return list
    .split(/[\s,│]+/)
    .filter(Boolean)
    .map((name) => name.replace(/(?<=.)@.*$/, ""));
}

export function ignoredBuildsNotice(names: string[]) {
  const scripts = names.length ? `the build scripts of ${names.join(", ")}` : "some build scripts";
  const allow = names.length ? `, or ${highlighter.info(`pnpm approve-builds ${names.join(" ")}`)} to allow them` : "";
  return [
    highlighter.warn(`The packages are installed, but pnpm did not run ${scripts}: you have not allowed them yet.`),
    `Run ${highlighter.info("pnpm approve-builds")} to choose${allow}.`,
    "Until then pnpm ends each install with an error, and may refuse to run the scripts of this project.",
  ].join("\n");
}

function tellAtTheEnd(names: string[]) {
  if (!waiting.size) {
    process.once("exit", () => {
      const named = [...waiting].filter(Boolean);
      waiting.clear();
      writeSync(2, `\n${ignoredBuildsNotice(named)}\n`);
    });
  }
  for (const name of names.length ? names : [""]) {
    waiting.add(name);
  }
}

export async function runPackageManager(packageManager: string, args: string[], options: RunOptions = {}) {
  try {
    await execa(packageManager, args, options);
  } catch (error) {
    const { stdout = "", stderr = "" } = error as { stdout?: string; stderr?: string };
    const ignored = packageManager === "pnpm" ? readIgnoredBuilds(`${stdout}\n\n${stderr}`) : null;
    if (!ignored) {
      throw error;
    }
    tellAtTheEnd(ignored);
  }
}
