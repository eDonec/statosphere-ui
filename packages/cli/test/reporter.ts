import type { Reporter, TestCase, TestModule } from "vitest/node";
import { record, repositoryPath, type Status, saveResults } from "../../../parity/tests/src/results.ts";

function pathOf(test: TestCase) {
  const path = [test.name];
  for (let parent = test.parent; parent.type === "suite"; parent = parent.parent) {
    path.unshift(parent.name);
  }
  return path;
}

export default class ParityReporter implements Reporter {
  onTestRunEnd(modules: readonly TestModule[]) {
    const results = new Map<string, Record<string, Status>>();
    for (const module of modules) {
      for (const test of module.children.allTests()) {
        const { state } = test.result();
        record(results, repositoryPath(module.moduleId), pathOf(test), state === "pending" ? "skipped" : state === "passed" && test.options.fails ? "failed" : state);
      }
    }
    saveResults(results);
  }
}
