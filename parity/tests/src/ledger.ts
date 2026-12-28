import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { createCollector } from "./collect.ts";
import { ruleOf, type Source, type Standing, sources } from "./sources.ts";

export type Entry =
  | "open"
  | { open: string }
  | { ported: string | string[]; difference?: string }
  | { covered: string | string[]; difference?: string }
  | { excluded: string };

export interface EntryFile {
  source: string;
  standing?: Standing;
  cases: Record<string, Entry> | string[];
}

export interface Row {
  origin: string;
  file: string;
  path: string;
  name: string;
  component: string;
  entry: Entry | { later: string };
}

export type State = "open" | "ported" | "covered" | "excluded" | "later";

export const root = resolve(import.meta.dirname, "../../..");
export const ledgerFolder = resolve(import.meta.dirname, "..");
export const typesCase = "types";

export const stateOf = (entry: Row["entry"]): State =>
  typeof entry === "string" ? entry : (Object.keys(entry).find((key) => key !== "difference") as State);

export function referenceFolder(): string | undefined {
  const shared = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: root, encoding: "utf8" });
  return [process.env.PARITY_REFERENCE, join(root, ".reference"), join(dirname(shared.trim()), ".reference")]
    .filter((path) => path !== undefined)
    .find((path) => existsSync(path));
}

function entryPath(origin: string, source: Source, file: string) {
  const short = source.strip && file.startsWith(source.strip) ? file.slice(source.strip.length) : file;
  return join(ledgerFolder, origin, `${short}.json`);
}

export const readEntryFile = (path: string): EntryFile => JSON.parse(readFileSync(path, "utf8"));

export function writeEntryFile(path: string, content: EntryFile) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(content, null, 2)}\n`);
}

export function entryFiles(): { origin: string; path: string }[] {
  return Object.keys(sources).flatMap((origin) => {
    const folder = join(ledgerFolder, origin);
    if (!existsSync(folder)) return [];
    return readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((item) => item.isFile() && item.name.endsWith(".json"))
      .map((item) => ({ origin, path: join(item.parentPath, item.name) }))
      .sort((a, b) => (a.path < b.path ? -1 : 1));
  });
}

export function readRows(): Row[] {
  return entryFiles().flatMap(({ origin, path }) => {
    const { source: file, standing, cases } = readEntryFile(path);
    const source = sources[origin] as Source;
    const entries: [string, Row["entry"]][] = Array.isArray(cases)
      ? cases.map((name) => [name, standing ?? "open"])
      : Object.entries(cases);
    return entries.map(([name, entry]) => ({ origin, file, path, name, entry, component: ruleOf(source, file, name).component }));
  });
}

function initialEntry(name: string, skipped: boolean, standing?: Standing): Entry {
  if (standing && "excluded" in standing) return standing;
  if (skipped) return { excluded: "The source skips this case itself." };
  if (/(?:^| > )ref > attaches the ref$/.test(name)) return { excluded: "Tests the forwarding of a React ref." };
  return "open";
}

export interface SyncReport {
  origin: string;
  files: number;
  cases: number;
  added: string[];
  dropped: string[];
  unreached: string[];
}

export function sync(reference: string, write: boolean): SyncReport[] {
  return Object.entries(sources).map(([origin, source]) => {
    const folder = join(reference, source.folder);
    if (!existsSync(folder)) throw new Error(`${folder} is missing. docs/reference.json names the commit to check out there.`);
    const listed = execFileSync("git", ["ls-files", "-z"], { cwd: folder, encoding: "utf8", maxBuffer: 1e9 }).split("\0");
    const files = listed.filter((file) => source.tests.test(file) && !source.leftOut?.some((rule) => rule.files.test(file)));
    const collect = createCollector(source.alias?.(folder));
    const report: SyncReport = { origin, files: files.length, cases: 0, added: [], dropped: [], unreached: [] };
    const kept = new Set<string>();

    for (const file of files) {
      const path = entryPath(origin, source, file);
      kept.add(path);
      const { cases, unreached } = collect(join(folder, file));
      const found = cases.length > 0 ? cases : [{ name: typesCase, skipped: false }];
      report.cases += found.length;
      report.unreached.push(...unreached.map((line) => `${file}:${line}`));

      const known = existsSync(path) ? readEntryFile(path) : undefined;
      const before: Record<string, Entry> = Array.isArray(known?.cases)
        ? Object.fromEntries(known.cases.map((name) => [name, "open"]))
        : (known?.cases ?? {});
      const names = new Set(found.map(({ name }) => name));
      report.added.push(...[...names].filter((name) => !(name in before)).map((name) => `${file} > ${name}`));
      report.dropped.push(...Object.keys(before).filter((name) => !names.has(name)).map((name) => `${file} > ${name}`));

      const { standing, cases: limited } = ruleOf(source, file, found[0]?.name);
      const whole = standing !== undefined && limited === undefined;
      const next: EntryFile = whole
        ? { source: file, standing, cases: [...names] }
        : {
            source: file,
            cases: Object.fromEntries(
              found.map(({ name, skipped }) => {
                const own = Array.isArray(known?.cases) ? undefined : before[name];
                return [name, own ?? initialEntry(name, skipped, ruleOf(source, file, name).standing)];
              }),
            ),
          };
      if (write && JSON.stringify(known) !== JSON.stringify(next)) writeEntryFile(path, next);
    }

    for (const entry of entryFiles().filter((candidate) => candidate.origin === origin && !kept.has(candidate.path))) {
      report.dropped.push(relative(ledgerFolder, entry.path).replaceAll("\\", "/"));
      if (write) rmSync(entry.path);
    }
    return report;
  });
}
