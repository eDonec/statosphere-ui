import { record, repositoryPath, saveResults, type Status } from "../src/results.ts";

interface PlaywrightSuite {
  allTests(): PlaywrightTest[];
}

interface PlaywrightTest {
  titlePath(): string[];
  outcome(): "skipped" | "expected" | "unexpected" | "flaky";
  expectedStatus: string;
  location: { file: string };
}

export default class ParityReporter {
  #suite: PlaywrightSuite | undefined;

  onBegin(_config: unknown, suite: PlaywrightSuite) {
    this.#suite = suite;
  }

  onEnd() {
    const results = new Map<string, Record<string, Status>>();
    for (const test of this.#suite?.allTests() ?? []) {
      const passed = test.outcome() === "expected" && test.expectedStatus === "passed";
      const status = passed ? "passed" : test.outcome() === "skipped" ? "skipped" : "failed";
      record(results, repositoryPath(test.location.file), test.titlePath().slice(3), status);
    }
    saveResults(results);
  }

  printsToStdio() {
    return false;
  }
}
