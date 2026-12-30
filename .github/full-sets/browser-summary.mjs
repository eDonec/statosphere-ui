import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { jobs } from "./browser-plan.mjs";

const [folder, title] = process.argv.slice(2);
const read = (file) => {
  const found = [];
  if (!existsSync(file)) return;
  const report = JSON.parse(readFileSync(file, "utf8"));
  const walk = (suite, path) => {
    for (const spec of suite.specs ?? []) for (const test of spec.tests) found.push({ id: `${test.projectName} > ${[...path, spec.title].join(" > ")}`, status: test.status, error: test.results.flatMap(({ errors }) => errors.map(({ message }) => message)).join("\n") });
    for (const inner of suite.suites ?? []) walk(inner, [...path, inner.title]);
  };
  for (const suite of report.suites) walk(suite, [suite.title]);
  return { found, errors: report.errors.map(({ message }) => message) };
};
const clean = (text) => text.replace(/\u001b\[[0-9;]*m/g, "").slice(0, 2500);
const lines = [`# ${title}`, "", "| Job | Passed | Failed | Skipped |", "| --- | --- | --- | --- |"];
const details = [];
let findings = 0;
for (const { name } of jobs) {
  const at = `${folder}/browser-${name.replaceAll(" ", "-")}`;
  const first = read(`${at}/first.json`);
  if (first === undefined) {
    findings++;
    lines.push(`| ${name} | no result | | |`);
    continue;
  }
  const count = (status) => first.found.filter((one) => one.status === status).length;
  const failed = first.found.filter(({ status }) => status === "unexpected" || status === "flaky");
  const alone = read(`${at}/alone.json`);
  lines.push(`| ${name} | ${count("expected")} | ${failed.length} | ${count("skipped")} |`);
  for (const error of first.errors) { findings++; details.push(`### ${name}: error outside a test`, "", "```", clean(error), "```", ""); }
  for (const { id, error } of failed) {
    findings++;
    const again = alone?.found.find((one) => one.id === id)?.status;
    details.push(`### ${id} (${name})`, "", `Alone: ${again === "expected" ? "passes" : again === "unexpected" ? "fails again" : "no result"}`, "", "```", clean(error), "```", "");
  }
}
const text = [...lines, "", `Findings: ${findings}`, "", ...details].join("\n");
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text.slice(0, 900_000));
if (findings > 0) process.exit(1);
