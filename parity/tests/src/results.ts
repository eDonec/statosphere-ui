import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createCollector } from "./collect.ts";
import { root } from "./ledger.ts";

export type Status = "passed" | "failed" | "skipped";

export interface FileResult {
  file: string;
  hash: string;
  tests: Record<string, Status>;
}

const folder = () => process.env.PARITY_RESULTS ?? join(root, "test-results/parity");
const hashOf = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 16);

export function repositoryPath(file: string): string {
  const path = file.startsWith("file:") ? fileURLToPath(file) : file;
  return relative(root, isAbsolute(path) ? path : resolve(path)).replaceAll("\\", "/");
}

export function saveResults(results: Map<string, Record<string, Status>>) {
  mkdirSync(folder(), { recursive: true });
  for (const [file, tests] of results) {
    const content: FileResult = { file, hash: hashOf(join(root, file)), tests };
    writeFileSync(join(folder(), `${file.replaceAll("/", "__")}.json`), `${JSON.stringify(content, null, 2)}\n`);
  }
}

export function record(results: Map<string, Record<string, Status>>, file: string, path: string[], status: Status) {
  const tests = results.get(file) ?? {};
  const name = path.map((part) => part.replace(/\s+/g, " ").trim()).join(" > ");
  const before = tests[name];
  tests[name] = before === undefined || before === "passed" ? status : status === "failed" ? status : before;
  results.set(file, tests);
}

export function createVerifier() {
  const results = new Map<string, FileResult>();
  if (existsSync(folder())) {
    for (const name of readdirSync(folder())) {
      const result: FileResult = JSON.parse(readFileSync(join(folder(), name), "utf8"));
      results.set(result.file, result);
    }
  }
  const collect = createCollector();
  const written = new Map<string, Set<string>>();

  function namesIn(file: string): Set<string> {
    const known = written.get(file);
    if (known) return known;
    const names = new Set(collect(join(root, file)).cases.map(({ name }) => name));
    written.set(file, names);
    return names;
  }

  return function verify(test: string): string | undefined {
    const cut = test.indexOf(" > ");
    const file = cut === -1 ? test : test.slice(0, cut);
    const name = cut === -1 ? "" : test.slice(cut + 3);
    if (name === "") return `"${test}" is not written as "<file> > <name of the test>"`;
    if (!existsSync(join(root, file))) return `${file} does not exist`;

    const result = results.get(file);
    const status = result?.tests[name];
    if (status === undefined && !namesIn(file).has(name)) return `${file} has no test "${name}"`;
    if (!result || status === undefined) return `"${test}" did not run`;
    if (result.hash !== hashOf(join(root, file))) return `${file} changed after its last run`;
    return status === "passed" ? undefined : `"${test}" ${status === "failed" ? "failed" : "was skipped"}`;
  };
}
