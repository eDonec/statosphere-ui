import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { cpus, release, totalmem } from "node:os";
import { setTimeout as wait } from "node:timers/promises";
import { parseArgs } from "node:util";
import type { Browser } from "@playwright/test";
import { shadcn, today, versions } from "../conditions.ts";
import { bench, example, ported, root } from "../examples.ts";
import { start } from "./browser.ts";
import { outside, Watch } from "./load.ts";
import { buildPages, made } from "./pages.ts";
import { type Side, slowdown, type Taken, viewport, visit } from "./sample.ts";
import { none, scenarios, type Step } from "./scenarios.ts";
import { serve } from "./server.ts";
import type { Conditions, Interaction, Report, Speed, Turn } from "./shape.ts";
import { compare, confidence } from "./stats.ts";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { samples: { type: "string", default: "26" }, try: { type: "boolean", default: false }, built: { type: "boolean", default: false }, resume: { type: "boolean", default: false }, software: { type: "boolean", default: false } },
});

const calm = 0.5;
const loud = 1;
const samples = Number(values.samples);
const names = positionals.length > 0 ? positionals : Object.keys(scenarios);
const isWhole = positionals.length === 0 && !values.try && !process.env.OURS;
const raw = `${root}/.tmp/speed-raw`;
const speeds: readonly Speed[] = ["slowed", "full"];
const turns: readonly Turn[] = ["first", "later"];

for (const name of names) if (!scenarios[name]) throw new Error(none[name] ? `${name} is not timed: ${none[name]}` : `there is no component ${name}`);
if (!Number.isInteger(samples) || samples % 2 || (isWhole && samples < 26)) throw new Error("--samples is an even number, 26 or more for the whole run");

type Sides = Record<Side["name"], Taken[]>;
type Raw = Record<Speed, Sides>;
interface Part {
  key: string;
  at: string;
  load: { start: number; highest: number; end: number; repeated: number };
  taken: Sides;
}

async function quiet(): Promise<number> {
  if (values.try) return outside(1);
  for (let tries = 0; tries < 60; tries += 1) {
    const cores = await outside(2);
    if (cores < calm) return cores;
    console.log(`other programs use ${cores.toFixed(1)} cores: waiting`);
    await wait(10_000);
  }
  throw new Error("the machine is too busy to measure: run again with --resume");
}

async function measure(browser: Browser, sides: Record<Side["name"], Side>, name: string, speed: Speed, steps: readonly Step[], key: string): Promise<Part> {
  const taken: Sides = { ours: [], theirs: [] };
  const load = { start: await quiet(), highest: 0, end: 0, repeated: 0 };
  const watch = new Watch();
  for (let block = 0; block < samples / 2; ) {
    const order = block % 2 ? (["theirs", "ours", "ours", "theirs"] as const) : (["ours", "theirs", "theirs", "ours"] as const);
    const own: Sides = { ours: [], theirs: [] };
    for (const side of order) own[side].push(...(await visit(browser, sides[side], name, speed, steps)));
    const cores = watch.take();
    if (cores > loud && !values.try) {
      load.repeated += 1;
      console.log(`${name} ${speed}: other programs used ${cores.toFixed(1)} cores, these four pages are measured again`);
      if (load.repeated > 10) throw new Error(`${name}: the machine is too busy to measure: run again with --resume`);
      await quiet();
      watch.take();
      continue;
    }
    load.highest = Math.max(load.highest, cores);
    load.end = cores;
    taken.ours.push(...own.ours);
    taken.theirs.push(...own.theirs);
    block += 1;
  }
  watch.stop();
  return { key, at: new Date().toISOString(), load, taken };
}

const kept = (file: string, key: string): Part | undefined => {
  if (!values.resume || !existsSync(file)) return undefined;
  const part = JSON.parse(readFileSync(file, "utf8")) as Part;
  return part.key === key ? part : undefined;
};

const interactions = (steps: readonly Step[], taken: Raw): Interaction[] =>
  steps.map(({ id, action, input, from, note }) => {
    const of = (side: Side["name"], speed: Speed, turn: Turn): number[] => taken[speed][side].filter((one) => one.id === id && one.turn === turn).map(({ took }) => took);
    const cell = (speed: Speed, turn: Turn) => compare(of("ours", speed, turn), of("theirs", speed, turn));
    return { id, action, input, from, ...(note ? { note } : {}), results: { slowed: { first: cell("slowed", "first"), later: cell("slowed", "later") }, full: { first: cell("full", "first"), later: cell("full", "later") } } };
  });

function machine(): Conditions["machine"] {
  const info = readFileSync("/proc/cpuinfo", "utf8");
  const places = new Set(info.split("\n\n").flatMap((part) => (part.trim() ? [`${/physical id\s*: (\d+)/.exec(part)?.[1]}-${/core id\s*: (\d+)/.exec(part)?.[1]}`] : [])));
  const system = /^PRETTY_NAME="?([^"\n]+)/m.exec(readFileSync("/etc/os-release", "utf8"))?.[1] ?? "Linux";
  return { processor: cpus()[0]!.model.trim(), cores: places.size, threads: cpus().length, memory: `${Math.round(totalmem() / 2 ** 30)} GB`, system: `${system}, Linux ${release().split("-")[0]}` };
}

if (!values.built) await buildPages(ported());
mkdirSync(raw, { recursive: true });
const pages = createHash("sha256");
for (const path of readdirSync(made, { recursive: true, encoding: "utf8" }).sort()) if (statSync(`${made}/${path}`).isFile()) pages.update(path).update(readFileSync(`${made}/${path}`));
const print = pages.digest("hex");
const servers = { ours: await serve(`${made}/ours`), theirs: await serve(`${made}/theirs`) };
const sides = { ours: { name: "ours", address: servers.ours.address }, theirs: { name: "theirs", address: servers.theirs.address } } as const;
const timed: Report["components"] = {};
const parts: Part[] = [];
let version = "";
let graphics = "";

try {
  for (const name of names) {
    const steps = scenarios[name]!;
    const began = Date.now();
    const started = await start(values.software);
    const { browser } = started;
    version = browser.version();
    graphics = started.graphics;
    try {
      const taken = {} as Raw;
      for (const speed of speeds) {
        const file = `${raw}/${name}-${speed}.json`;
        const key = JSON.stringify([print, machine(), versions(), version, graphics, samples, speed, steps]);
        const part = kept(file, key) ?? (await measure(browser, sides, name, speed, steps, key));
        writeFileSync(file, JSON.stringify(part));
        parts.push(part);
        taken[speed] = part.taken;
      }
      const found = interactions(steps, taken);
      timed[name] = { example: example(name).file, interactions: found };
      for (const { id, results } of found)
        for (const speed of speeds)
          for (const turn of turns) {
            const { ours, theirs, difference, verdict } = results[speed][turn];
            console.log(`${name} ${id}`.padEnd(26), `${speed} ${turn}`.padEnd(13), `ours ${ours.median} (${ours.p95})`.padEnd(22), `shadcn ${theirs.median} (${theirs.p95})`.padEnd(24), `${difference.median} [${difference.low}, ${difference.high}]`.padEnd(24), verdict);
          }
      console.log(`${name}: ${Math.round((Date.now() - began) / 1000)} s`);
    } finally {
      await browser.close();
    }
  }
} finally {
  servers.ours.stop();
  servers.theirs.stop();
}

if (isWhole) {
  const cores = (value: number): number => Math.round(value * 100) / 100;
  const inOrder = parts.toSorted((a, b) => a.at.localeCompare(b.at));
  const conditions: Conditions = {
    machine: machine(),
    browser: { name: "Chromium", version, mode: "headless", graphics },
    viewport,
    versions: versions(),
    shadcn: shadcn(),
    slowdown,
    samples,
    confidence,
    load: {
      start: cores(inOrder[0]!.load.start),
      end: cores(inOrder.at(-1)!.load.end),
      highest: cores(Math.max(...parts.map(({ load }) => load.highest))),
      repeated: parts.reduce((sum, { load }) => sum + load.repeated, 0),
    },
  };
  const components = Object.fromEntries(ported().map((name) => [name, timed[name] ?? { none: none[name]! }]));
  writeFileSync(`${bench}/speed.json`, `${JSON.stringify({ shape: 1, date: today(), conditions, components } satisfies Report, null, 2)}\n`);
}
