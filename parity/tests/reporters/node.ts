import { record, repositoryPath, saveResults, type Status } from "../src/results.ts";

interface TestEvent {
  type: string;
  data: { name: string; nesting: number; file?: string; skip?: unknown; todo?: unknown; details?: { type?: string } };
}

export default async function* parity(events: AsyncIterable<TestEvent>) {
  const results = new Map<string, Record<string, Status>>();
  const path: string[] = [];

  for await (const { type, data } of events) {
    if (type === "test:start") {
      path.length = data.nesting;
      path[data.nesting] = data.name;
    }
    if ((type === "test:pass" || type === "test:fail") && data.file && data.details?.type !== "suite") {
      const incomplete = data.skip !== undefined || data.todo !== undefined;
      const status = type === "test:fail" ? "failed" : incomplete ? "skipped" : "passed";
      record(results, repositoryPath(data.file), [...path.slice(0, data.nesting), data.name], status);
    }
  }

  saveResults(results);
  yield "";
}
