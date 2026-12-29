import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { type Browser, type BrowserContext, chromium, type Page } from "@playwright/test";
import { probe, type Seen, type Watch } from "./probe.ts";
import { type Scenario, scenarios, type Step } from "./scenarios.ts";
import { marks, type Split, split, type TraceEvent } from "./trace.ts";

export interface Sample {
  shown: number;
  settled: number;
  already?: boolean;
  event: number;
  frames: number;
  split?: Split;
}

export type Results = Record<string, Sample[]>;

const root = resolve(import.meta.dirname, "../..");
const targets: Record<string, { folder?: string; origin?: string; path: (page: string) => string; scope: string; settle: number }> = {
  ours: { folder: "apps/www/dist", path: (page) => `/docs/components/${page}/`, scope: "[data-slot=preview] ", settle: 1500 },
  shadcn: { origin: "https://ui.shadcn.com", path: (page) => `/docs/components/base/${page}`, scope: "[data-slot=preview] ", settle: 4000 },
  "pair-ours": { folder: "bench/site/dist", path: (page) => `/${page}/`, scope: "", settle: 800 },
  "pair-shadcn": { folder: "bench/speed/dist", path: (page) => `/${page}/`, scope: "", settle: 800 },
};

const flag = (name: string, fallback: string): string => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1]! : fallback;
};
const name = process.argv[2] ?? "ours";
const target = targets[name]!;
const only = flag("only", "").split(",").filter(Boolean);
const loads = Number(flag("loads", "8"));
const later = Number(flag("later", "2"));
const rates = flag("cpu", "1,4").split(",").map(Number);
const budget = Number(flag("seconds", "190")) * 1000;
const out = resolve(root, flag("out", `bench/speed/results/${flag("as", name)}.json`));
const categories = ["-*", "devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.frame", "blink.user_timing"];
const input = { click: "pointerdown", key: "keydown", hover: "pointermove", leave: "pointermove", type: "keydown" } as const;

async function act(page: Page, act: Step["act"], scope: string): Promise<() => Promise<void>> {
  if (act.kind === "key") return () => page.keyboard.press(act.key);
  if (act.kind === "leave") return () => page.mouse.move(3, 500);
  const selector = act.target
    .split(", ")
    .map((part) => (part.startsWith("header") ? part : `${scope}${part}`))
    .join(", ");
  const found = page.locator(selector).filter({ visible: true }).nth("nth" in act ? (act.nth ?? 0) : 0);
  await found.scrollIntoViewIfNeeded({ timeout: 5000 });
  const box = (await found.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  if (act.kind === "hover") {
    await page.mouse.move(3, 500);
    return () => page.mouse.move(x, y);
  }
  await page.mouse.move(x, y);
  await wait(100);
  if (act.kind === "type") {
    await page.mouse.click(x, y);
    await wait(150);
    return () => page.keyboard.press(act.text);
  }
  return async () => {
    await page.mouse.down({ button: act.button ?? "left" });
    await page.mouse.up({ button: act.button ?? "left" });
  };
}

async function visit(browser: Browser, context: BrowserContext, url: string, scenario: Scenario, rate: number): Promise<Map<string, Sample>> {
  const page = await context.newPage();
  const samples = new Map<string, Sample>();
  try {
    await page.addInitScript(probe);
    await page.goto(url, { waitUntil: "load", timeout: 90_000 });
    await wait(target.settle);
    if (scenario.signature) await page.evaluate(`window.speedSignature = ${scenario.signature}`);
    const session = await context.newCDPSession(page);
    await browser.startTracing(page, { categories });
    const seen: Seen[] = [];
    const plan = [[rate, 1] as const, ...rates.map((value) => [value, later] as const)];
    let use = 0;
    for (const [speed, count] of plan) {
      await session.send("Emulation.setCPUThrottlingRate", { rate: speed });
      for (let round = 0; round < count; round += 1, use += 1)
        for (const step of scenario.steps) {
          const doing = step.odd && use % 2 === 1 ? step.odd : step.act;
          const run = await act(page, doing, target.scope);
          const watch: Watch = { label: `${step.name}#${use === 0 ? "first" : "later"}#${speed}#${use}`, mode: step.mode, selector: step.selector ?? "", input: input[doing.kind], limit: 6000 };
          await page.evaluate((value) => (window as unknown as { speedArm: (watch: Watch) => void }).speedArm(value), watch);
          if (await page.evaluate(() => (window as unknown as { speedSeen: Seen }).speedSeen.already)) {
            seen.push(await page.evaluate(() => (window as unknown as { speedSeen: Seen }).speedSeen));
            continue;
          }
          await run();
          await page.waitForFunction(() => {
            const state = (window as unknown as { speedSeen?: Seen }).speedSeen;
            return !!state && (state.settled > 0 || state.timedOut);
          }, null, { timeout: 30_000, polling: 50 });
          seen.push(await page.evaluate(() => (window as unknown as { speedSeen: Seen }).speedSeen));
          await wait(80);
        }
    }
    const trace = JSON.parse((await browser.stopTracing()).toString("utf8")) as { traceEvents: TraceEvent[] };
    const found = marks(trace.traceEvents);
    for (const state of seen) {
      const end = found?.at.get(`speed:shown:${state.label}`);
      const long = state.events.filter(({ start }) => start >= state.input - 1).map(({ duration }) => duration);
      samples.set(state.label, {
        already: state.already || undefined,
        shown: state.shown && state.input ? state.shown - state.input : Number.NaN,
        settled: state.settled && state.input ? state.settled - state.input : Number.NaN,
        event: long.length > 0 ? Math.max(...long) : 0,
        frames: state.frames.length,
        split: found && end && state.input ? split(trace.traceEvents, found.thread, found.offset + state.input * 1000, end) : undefined,
      });
    }
  } catch (error) {
    await browser.stopTracing().catch(() => undefined);
    throw error;
  } finally {
    await page.close();
  }
  return samples;
}

const save = (results: Results): void => {
  mkdirSync(resolve(out, ".."), { recursive: true });
  const before: Results = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
  writeFileSync(out, `${JSON.stringify({ ...before, ...results })}\n`);
};

const started = Date.now();
let origin = target.origin ?? "";
let server: ReturnType<typeof spawn> | undefined;
const folder = flag("folder", target.folder ?? "");
if (folder) {
  const port = String(47_900 + Math.floor(Math.random() * 90));
  server = spawn(process.execPath, [resolve(root, "packages/ui/test/serve.ts"), port, resolve(root, folder)], { stdio: "ignore" });
  origin = `http://localhost:${port}`;
  await wait(1000);
}
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
const wanted = scenarios.filter((scenario) => (only.length === 0 || only.includes(scenario.name)) && (name.startsWith("pair") ? scenario.pair !== false : true));
try {
  const done: Results = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
  let left = 0;
  for (const scenario of wanted) {
    if (Object.keys(done).some((key) => key.startsWith(`${scenario.name}|`))) continue;
    if (Date.now() - started > budget) {
      left += 1;
      continue;
    }
    const results: Results = {};
    let failed = "";
    for (let load = 0; load < loads; load += 1) {
      try {
        for (const [label, sample] of await visit(browser, context, `${origin}${target.path(scenario.page)}`, scenario, rates[load % rates.length]!)) {
          const [step, use, rate] = label.split("#");
          (results[`${scenario.name}|${step}|${rate}|${use}`] ??= []).push(sample);
        }
      } catch (error) {
        failed = String(error).split("\n")[0]!.slice(0, 160);
        await browser.stopTracing().catch(() => undefined);
        break;
      }
    }
    if (failed) results[`${scenario.name}|failed|${failed}`] = [];
    save(results);
    const shown = Object.entries(results).map(([key, list]) => `${key.split("|").slice(1).join(" ")} ${list.map(({ shown }) => Math.round(shown)).join(",")}`);
    console.log(`${scenario.name}: ${shown.join(" | ")}`);
  }
  console.log(left > 0 ? `left ${left}` : "all done");
} finally {
  await browser.close();
  server?.kill();
}
console.log(`${Math.round((Date.now() - started) / 1000)} s`);
