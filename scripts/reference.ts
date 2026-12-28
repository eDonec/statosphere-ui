import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

interface Source {
  repository: string;
  commit: string;
}

const root = resolve(import.meta.dirname, "..");
const { libraries, ...ui } = JSON.parse(readFileSync(`${root}/docs/reference.json`, "utf8")) as Source & { libraries: Record<string, Source> };
const wanted = process.argv.slice(2);
const all: [string, Source][] = [["ui", ui], ...Object.entries(libraries).map(([name, source]): [string, Source] => [`libs/${name}`, source])];

for (const [name, { repository, commit }] of all) {
  if (wanted.length > 0 && !wanted.includes(name)) continue;
  const folder = `${root}/.reference/${name}`;
  const git = (...args: string[]): string => execFileSync("git", ["-C", folder, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
  mkdirSync(folder, { recursive: true });
  if (!existsSync(`${folder}/.git`)) {
    git("init", "--quiet");
    git("remote", "add", "origin", repository);
  } else if (git("rev-parse", "HEAD") === commit) {
    console.log(`${name} is at ${commit}`);
    continue;
  }
  git("fetch", "--quiet", "--depth", "1", "origin", commit);
  git("checkout", "--quiet", "--detach", commit);
  console.log(`${name} is now at ${commit}`);
}
