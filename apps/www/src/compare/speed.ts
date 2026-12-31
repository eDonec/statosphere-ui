import { existsSync, readFileSync } from "node:fs";
import type { Interaction, Measured, Report, Unmeasured, Verdict } from "../../../../bench/src/speed/shape";

const file = "../../bench/speed.json";

export const checked = (report: Report, names: Iterable<string>, installed: Readonly<Record<string, string>>): Report => {
  const { samples, versions, machine } = report.conditions;
  if (!(samples > 0) || /fake/i.test(JSON.stringify([versions, machine]))) throw new Error("bench/speed.json holds no real measurement");
  for (const [name, version] of Object.entries(versions)) {
    if (installed[name] && installed[name] !== version) throw new Error(`bench/speed.json measures ${name} ${version}, bench/results.json ${installed[name]}`);
  }
  for (const name of names) {
    const found = report.components[name];
    if (!found || !("none" in found ? found.none : found.interactions.length)) throw new Error(`bench/speed.json has nothing about ${name}`);
  }
  return report;
};

export const load = (names: Iterable<string>, installed: Readonly<Record<string, string>>): Report | undefined => (existsSync(file) ? checked(JSON.parse(readFileSync(file, "utf8")) as Report, names, installed) : undefined);

export const isMeasured = (found: Measured | Unmeasured | undefined): found is Measured => found !== undefined && "interactions" in found;

export const headline = ({ results }: Interaction) => results.slowed.first;

export const tally = (report: Report, names: readonly string[]): Record<Verdict, number> => {
  const all = { faster: 0, tie: 0, slower: 0 };
  for (const name of names) {
    const found = report.components[name];
    if (isMeasured(found)) all[headline(found.interactions[0]!).verdict] += 1;
  }
  return all;
};
