import { existsSync, readFileSync } from "node:fs";
import type { FullConfig, FullResult, Reporter, Suite, TestCase } from "@playwright/test/reporter";

interface Waiting {
  engines?: string[];
  tests: string[];
}

const reports = new URL("../../../docs/upstream/", import.meta.url);
const list: Record<string, Waiting> = JSON.parse(readFileSync(new URL("waiting.json", reports), "utf8"));
for (const report of Object.keys(list)) if (!existsSync(new URL(report, reports))) throw new Error(`docs/upstream/waiting.json names ${report}, which is not in docs/upstream`);

export const nameOf = (titles: readonly string[]): string => titles.map((title) => title.replaceAll("\\", "/")).filter(Boolean).join(" > ");

export const reportOf = (name: string, engine: string): string | undefined =>
  Object.keys(list).find((report) => list[report]!.tests.includes(name) && (list[report]!.engines ?? [engine]).includes(engine));

export default class WaitingReporter implements Reporter {
  #tests: TestCase[] = [];
  #engines: string[] = [];
  #whole = false;

  onBegin(config: FullConfig, suite: Suite) {
    this.#tests = suite.allTests();
    this.#engines = suite.suites.map(({ title }) => title);
    this.#whole = String(config.grep) === "/.*/" && !config.grepInvert && !config.shard;
  }

  onEnd(): Pick<FullResult, "status"> | undefined {
    const names = new Map(this.#tests.map((test) => [nameOf(test.titlePath().slice(1)), test]));
    const files = new Set([...names.keys()].map((name) => name.split(" > ").slice(0, 2).join(" > ")));
    let wrong = false;
    for (const [report, { engines, tests }] of Object.entries(list)) {
      let failed = 0;
      for (const engine of this.#engines) {
        if (engines && !engines.includes(engine)) continue;
        for (const name of tests) {
          const test = names.get(`${engine} > ${name}`);
          if (!test) {
            if (!this.#whole || !files.has(`${engine} > ${name.split(" > ")[0]}`)) continue;
            console.log(`\ndocs/upstream/waiting.json: ${report} names a test that does not exist: ${name}`);
            wrong = true;
          } else if (test.results.at(-1)?.status === "passed") {
            console.log(`\ndocs/upstream/waiting.json: ${engine} passes now, take it off the list of ${report}: ${name}`);
            wrong = true;
          } else if (test.outcome() === "expected") failed += 1;
        }
      }
      if (failed) console.log(`\n  ${failed} failed as expected, waiting for docs/upstream/${report}`);
    }
    return wrong ? { status: "failed" } : undefined;
  }

  printsToStdio() {
    return false;
  }
}
