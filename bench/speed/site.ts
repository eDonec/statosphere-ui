import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { chromium, type Page } from "@playwright/test";
import { probe } from "./probe.ts";
import { median, quantile, type TraceEvent } from "./trace.ts";

const root = resolve(import.meta.dirname, "../..");
const name = process.argv[2] ?? "ours";
const live = name === "shadcn";
const flag = (key: string, fallback: string): string => {
  const at = process.argv.indexOf(`--${key}`);
  return at > 0 ? process.argv[at + 1]! : fallback;
};
const loads = Number(flag("loads", "15"));
const rates = flag("cpu", "1,4").split(",").map(Number);
const latency = Number(flag("latency", "0"));
const out = resolve(root, `bench/speed/results/${flag("as", name)}-site${latency ? `-${latency}ms` : ""}.json`);
const path = (page: string): string => (live ? `/docs/components/base/${page}` : `/docs/components/${page}/`);

let origin = "https://ui.shadcn.com";
let server: ReturnType<typeof spawn> | undefined;
if (!live) {
  const port = String(47_800 + Math.floor(Math.random() * 90));
  server = spawn(process.execPath, [resolve(root, "packages/ui/test/serve.ts"), port, resolve(root, flag("folder", "apps/www/dist"))], { stdio: "ignore" });
  origin = `http://localhost:${port}`;
  await wait(1000);
}

const nav = async (page: Page): Promise<{ shown: number; document: boolean } | undefined> => {
  for (let tries = 0; tries < 200; tries += 1) {
    const found = await page.evaluate(() => (window as unknown as { speedNav?: { shown: number; input: number; document: unknown } }).speedNav).catch(() => undefined);
    if (found) return { shown: found.shown - found.input, document: found.document === true };
    await wait(50);
  }
  return undefined;
};

const results: Record<string, number[]> = {};
const add = (key: string, value: number | undefined): void => {
  if (value !== undefined && Number.isFinite(value)) (results[key] ??= []).push(Math.round(value * 10) / 10);
};
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
try {
  for (const rate of rates)
    for (let load = 0; load < loads; load += 1) {
      const page = await context.newPage();
      try {
        await page.addInitScript(probe);
        const session = await context.newCDPSession(page);
        if (latency) await session.send("Network.emulateNetworkConditions", { offline: false, latency, downloadThroughput: 1_250_000, uploadThroughput: 625_000 });
        await page.goto(`${origin}${path("button")}`, { waitUntil: "load", timeout: 90_000 });
        await wait(live ? 4000 : 1500);
        await session.send("Emulation.setCPUThrottlingRate", { rate });
        const from = await page.evaluate(() => location.pathname.replace(/\/$/, ""));
        const link = page.locator("a").filter({ hasText: /^Badge$/ }).filter({ visible: true }).first();
        await link.scrollIntoViewIfNeeded();
        const to = await link.evaluate((element) => new URL((element as HTMLAnchorElement).href).pathname.replace(/\/$/, ""));
        const box = (await link.boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await wait(700);
        await page.evaluate(([target]) => (window as unknown as { speedNavArm: (path: string, title: string) => void }).speedNavArm(target!, "Badge"), [to]);
        await page.mouse.down();
        await page.mouse.up();
        const forward = await nav(page);
        add(`link|${rate}`, forward?.shown);
        if (load === 0) console.log(`link x${rate}: ${forward?.document ? "new document" : "same document"}`);
        await wait(1200);
        await page.evaluate(([target]) => {
          (window as unknown as { speedNavArm: (path: string, title: string) => void }).speedNavArm(target!, "Button");
          sessionStorage.setItem("speed-input", String(performance.timeOrigin + performance.now()));
          history.back();
        }, [from]);
        add(`back|${rate}`, (await nav(page))?.shown);
        await wait(1200);

        await page.goto(`${origin}${path("combobox")}`, { waitUntil: "load", timeout: 90_000 });
        await wait(live ? 4000 : 1500);
        await page.mouse.move(700, 500);
        await browser.startTracing(page, { categories: ["-*", "devtools.timeline", "disabled-by-default-devtools.timeline.frame"] });
        await page.evaluate(() => {
          const frames: number[] = [];
          (window as unknown as { speedFrames: number[] }).speedFrames = frames;
          const tick = (at: number): void => {
            frames.push(at);
            if (frames.length < 2000) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
        const start = Date.now();
        while (Date.now() - start < 2000) {
          await page.mouse.wheel(0, 100);
          await wait(12);
        }
        const frames = await page.evaluate(() => (window as unknown as { speedFrames: number[] }).speedFrames);
        const trace = JSON.parse((await browser.stopTracing()).toString("utf8")) as { traceEvents: TraceEvent[] };
        const gaps = frames.slice(1).map((at, index) => at - frames[index]!);
        add(`scroll frames over 25 ms|${rate}`, gaps.filter((gap) => gap > 25).length);
        add(`scroll longest frame ms|${rate}`, Math.max(...gaps));
        add(`scroll frames|${rate}`, frames.length);
        add(`scroll dropped (compositor)|${rate}`, trace.traceEvents.filter((event) => event.name === "DroppedFrame").length);
        add(`scroll distance px|${rate}`, await page.evaluate(() => scrollY));
      } catch (error) {
        console.log(`x${rate} load ${load}: ${String(error).split("\n")[0]!.slice(0, 160)}`);
        await browser.stopTracing().catch(() => undefined);
      } finally {
        await page.close();
      }
    }
} finally {
  await browser.close();
  server?.kill();
}
mkdirSync(resolve(out, ".."), { recursive: true });
const before = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
writeFileSync(out, `${JSON.stringify({ ...before, ...results })}\n`);
for (const [key, list] of Object.entries(results)) console.log(`${key}\tmedian ${median(list)}\tp10-p90 ${quantile(list, 0.1)}-${quantile(list, 0.9)}\tn ${list.length}`);
