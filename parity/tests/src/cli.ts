import { relative } from "node:path";
import { parseArgs } from "node:util";
import {
  type Entry,
  readEntryFile,
  readRows,
  referenceFolder,
  root,
  type Row,
  type State,
  stateOf,
  sync,
  writeEntryFile,
} from "./ledger.ts";
import { createVerifier } from "./results.ts";

const usage = `npm run parity:tests                               totals of every component
npm run parity:tests -- <component>                its open entries, by file
npm run parity:tests -- <component> --all          all its entries with their state
npm run parity:tests -- sync                       write the entry files again from .reference, keeping what is filled in
npm run parity:tests -- check [component]          fail for what is not done or not proved
npm run parity:tests -- check [component] --claims the same, without failing for open entries
npm run parity:tests -- set <component> --match <regex> [--file <regex>] <state> [--difference <text>] [--dry]

A state is one of
  --ported "<file> > <describe> > <test>"    --covered "<file> > <test>"
  --excluded "<reason>"                      --open ["docs/upstream/<slug>.md"]`;

const states: State[] = ["ported", "covered", "excluded", "later", "open"];

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    all: { type: "boolean" },
    claims: { type: "boolean" },
    dry: { type: "boolean" },
    help: { type: "boolean" },
    match: { type: "string" },
    file: { type: "string" },
    ported: { type: "string", multiple: true },
    covered: { type: "string", multiple: true },
    excluded: { type: "string" },
    open: { type: "string" },
    difference: { type: "string" },
  },
});

const [command, target] = positionals;
const print = (text: string) => process.stdout.write(`${text}\n`);

function fail(text: string): never {
  process.stderr.write(`${text}\n`);
  process.exit(1);
}

function rowsOf(component: string | undefined): Row[] {
  const rows = readRows();
  if (component === undefined) return rows;
  const own = rows.filter((row) => row.component === component);
  const names = [...new Set(rows.map((row) => row.component))].sort().join(", ");
  return own.length > 0 ? own : fail(`No component "${component}" in the ledger. There are: ${names}`);
}

function totals() {
  const rows = readRows();
  const counts = new Map<string, Record<State, number>>();
  const empty = (): Record<State, number> => ({ ported: 0, covered: 0, excluded: 0, later: 0, open: 0 });
  const sum = empty();
  for (const { component, entry } of rows) {
    const own = counts.get(component) ?? empty();
    own[stateOf(entry)] += 1;
    sum[stateOf(entry)] += 1;
    counts.set(component, own);
  }
  const line = (name: string, count: Record<State, number>) =>
    name.padEnd(20) + states.map((state) => String(count[state] || "-").padStart(10)).join("");
  print("component".padEnd(20) + states.map((state) => state.padStart(10)).join(""));
  for (const [name, count] of [...counts].sort(([a], [b]) => a.localeCompare(b))) print(line(name, count));
  print(line("total", sum));
  const due = rows.length - sum.later - sum.excluded;
  print(`\n${sum.ported + sum.covered} of ${due} done. ${sum.excluded} excluded, ${sum.later} later and not counted.`);
}

function list(component: string) {
  let path = "";
  const rows = rowsOf(component).filter((row) => values.all || stateOf(row.entry) === "open");
  for (const row of rows) {
    if (row.path !== path) {
      path = row.path;
      print(`\n${relative(root, path).replaceAll("\\", "/")}\n  from ${row.origin}: ${row.file}`);
    }
    const note = typeof row.entry === "string" ? "" : `   ${JSON.stringify(row.entry)}`;
    print(`  ${values.all ? `${stateOf(row.entry).padEnd(9)}` : ""}${row.name}${note}`);
  }
  print(`\n${rows.length} ${values.all ? "entries" : "open"}.`);
}

function givenState(): Entry {
  const { ported, covered, excluded, open, difference } = values;
  if ([ported, covered, excluded, open].filter((state) => state !== undefined).length !== 1) fail(usage);
  const single = (tests: string[]) => (tests.length === 1 ? (tests[0] as string) : tests);
  const note = difference === undefined ? {} : { difference };
  if (ported) return { ported: single(ported), ...note };
  if (covered) return { covered: single(covered), ...note };
  if (excluded !== undefined) return excluded.trim() === "" ? fail("An exclusion needs a reason.") : { excluded };
  return open ? { open } : "open";
}

function set(component: string | undefined) {
  if (component === undefined || values.match === undefined) fail(usage);
  const entry = givenState();
  const match = new RegExp(values.match);
  const file = new RegExp(values.file ?? "");
  const chosen = rowsOf(component).filter((row) => match.test(row.name) && file.test(row.file));
  const byPath = Map.groupBy(chosen, (row) => row.path);
  for (const [path, rows] of byPath) {
    const content = readEntryFile(path);
    if (Array.isArray(content.cases)) fail(`${content.source} is decided as a whole in parity/tests/src/sources.ts.`);
    for (const { name } of rows) content.cases[name] = entry;
    if (!values.dry) writeEntryFile(path, content);
  }
  for (const row of chosen) print(`${row.file} > ${row.name}`);
  print(`\n${chosen.length} ${values.dry ? "would be set" : "set"}.`);
}

function runSync() {
  const reference = referenceFolder() ?? fail("There is no .reference folder. docs/reference.json names what goes there.");
  for (const { origin, files, cases, added, dropped, unreached } of sync(reference, true)) {
    print(`${origin.padEnd(12)} ${files} files, ${cases} cases, ${added.length} new, ${dropped.length} gone`);
    for (const name of dropped) print(`  gone: ${name}`);
    for (const line of unreached) print(`  not listed, the parser cannot follow it: ${line}`);
  }
}

function check(component: string | undefined) {
  const verify = createVerifier();
  const problems: string[] = [];
  let open = 0;
  let later = 0;

  for (const { origin, file, name, entry } of rowsOf(component)) {
    const where = `${origin}: ${file} > ${name}`;
    const state = stateOf(entry);
    if (state === "open") open += 1;
    if (state === "later") later += 1;
    if (typeof entry === "string") {
      if (entry !== "open") problems.push(`${where}\n    unknown entry ${JSON.stringify(entry)}`);
      continue;
    }
    if (!states.includes(state)) problems.push(`${where}\n    unknown entry ${JSON.stringify(entry)}`);
    if ("excluded" in entry && entry.excluded.trim() === "") problems.push(`${where}\n    is excluded without a reason`);
    const tests = "ported" in entry ? entry.ported : "covered" in entry ? entry.covered : [];
    for (const test of [tests].flat()) {
      const problem = verify(test);
      if (problem) problems.push(`${where}\n    ${problem}`);
    }
    if (("ported" in entry || "covered" in entry) && [tests].flat().length === 0) problems.push(`${where}\n    names no test`);
  }

  const reference = component === undefined ? referenceFolder() : undefined;
  if (reference) {
    for (const { origin, added, dropped } of sync(reference, false)) {
      problems.push(...added.map((name) => `${origin}: ${name}\n    has no entry: npm run parity:tests -- sync`));
      problems.push(...dropped.map((name) => `${origin}: ${name}\n    is no longer in the source: npm run parity:tests -- sync`));
    }
  } else if (component === undefined) {
    print("Without .reference the entries are not compared with the sources.");
  }

  for (const problem of problems) print(problem);
  if (open > 0) print(`${open} open.`);
  if (later > 0) print(`${later} later: the port is not complete without them.`);
  if (problems.length > 0) print(`${problems.length} not proved.`);
  if (problems.length > 0 || (open + later > 0 && !values.claims)) process.exit(1);
  print("Every claim is proved.");
}

if (values.help) print(usage);
else if (command === undefined) totals();
else if (command === "sync") runSync();
else if (command === "check") check(target);
else if (command === "set") set(target);
else list(command);
