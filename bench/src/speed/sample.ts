import { setTimeout as wait } from "node:timers/promises";
import type { Browser, CDPSession, Locator, Page } from "@playwright/test";
import { install, type Sample, type Seen } from "./observer.ts";
import type { Act, Ready, Step, Target } from "./scenarios.ts";
import type { Speed, Turn } from "./shape.ts";

export const viewport = { width: 1280, height: 800 } as const;
export const slowdown = 4;
export const hold = 50;
export const still = 50;

const corner = [4, viewport.height - 4] as const;

export interface Side {
  name: "ours" | "theirs";
  address: string;
}

export interface Taken extends Sample {
  id: string;
  turn: Turn;
}

const turned = <Value extends object>(value: Value | Readonly<Record<Turn, Value>>, turn: Turn): Value => ("first" in value ? value[turn] : (value as Value));

const locate = (page: Page, { on, name, nth }: Target): Locator => {
  const all = page.locator(on).filter({ visible: true });
  const named = name === undefined ? all : all.filter({ hasText: new RegExp(`^\\s*${name.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`) });
  return named.nth(nth ?? 0);
};

const calls = new WeakMap<Page, { open: number; all: number }>();

const count = (page: Page): void => {
  const own = { open: 0, all: 0 };
  calls.set(page, own);
  page.on("request", () => {
    own.open += 1;
    own.all += 1;
  });
  const over = (): void => void (own.open -= 1);
  page.on("requestfinished", over);
  page.on("requestfailed", over);
};

const quiet = (still: number): Promise<boolean> =>
  new Promise((done) => {
    const from = performance.now();
    let last = from;
    let since = from;
    const changes = new MutationObserver(() => (since = performance.now()));
    changes.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    const moves = (): boolean => document.getAnimations().some(({ playState, effect }) => playState === "running" && Number.isFinite(Number(effect?.getComputedTiming().endTime)));
    const look = (): void => {
      const now = performance.now();
      if (now - last > 40 || moves()) since = now;
      last = now;
      if (now - since < still && now - from < 5000) return void setTimeout(look, 10);
      changes.disconnect();
      done(now - since >= still);
    };
    setTimeout(look, 10);
  });

const settle = async (page: Page): Promise<void> => {
  const own = calls.get(page)!;
  for (let tries = 0; tries < 20; tries += 1) {
    const before = own.all;
    if ((await page.evaluate(quiet, still)) && own.open === 0 && own.all === before) return;
  }
  throw new Error("the page does not come to rest");
};

const middle = async (locator: Locator): Promise<[number, number]> => {
  await locator.scrollIntoViewIfNeeded({ timeout: 5000 });
  const box = await locator.boundingBox({ timeout: 5000 });
  if (!box) throw new Error("the target has no box");
  return [box.x + box.width / 2, box.y + box.height / 2];
};

async function prepare(page: Page, ready: Ready): Promise<void> {
  if ("on" in ready) {
    if (ready.do === "focus") await locate(page, ready).focus();
    else {
      await page.mouse.move(...(await middle(locate(page, ready))));
      await page.mouse.down();
      if (ready.do === "press") await page.mouse.up();
    }
  } else if (ready.do === "key") await page.keyboard.press(ready.key);
  else if (ready.do === "release") await page.mouse.up();
  else if (ready.do === "away") await page.mouse.move(...corner);
  else await page.mouse.click(...corner);
  await settle(page);
}

async function act(page: Page, input: Act, at: [number, number] | undefined): Promise<void> {
  if (input.do === "key") return page.keyboard.press(input.key, { delay: hold });
  if (!at) throw new Error("no place to press");
  if (input.do === "press") {
    const button = input.button ?? "left";
    await page.mouse.down({ button });
    await wait(hold);
    return page.mouse.up({ button });
  }
  return page.mouse.move(...at);
}

let pointer: [number, number] = [0, 0];

export async function take(page: Page, step: Step, turn: Turn, isLast = false): Promise<Taken> {
  for (const ready of step.before ?? []) {
    await prepare(page, ready);
    if (ready.do === "hold") pointer = await middle(locate(page, ready));
  }
  const input = turned<Act>(step.act, turn);
  const seen = turned<Seen>(step.seen, turn);
  let at: [number, number] | undefined;
  if (input.do === "press" || input.do === "enter") {
    const target = locate(page, input);
    at = await middle(target);
    await target.evaluate((element) => void (window.target = element as HTMLElement));
    if (input.do === "press") {
      await page.mouse.move(...at);
      await settle(page);
    }
  } else if (input.do === "drag") at = [pointer[0] + input.by[0], pointer[1] + input.by[1]];
  const arm = (): Promise<string | null> => page.evaluate((ask) => window.observer.arm(ask), { from: step.from, seen });
  let refused = await arm();
  for (let tries = 0; refused && tries < 20; tries += 1) {
    await settle(page);
    refused = await arm();
  }
  if (refused) throw new Error(refused);
  await wait(30 + Math.random() * 17);
  await act(page, input, at);
  const sample = await page.evaluate(() => Promise.race([window.observer.sample(), new Promise<string>((done) => setTimeout(done, 8000, "no input arrived"))]));
  if (typeof sample === "string") throw new Error(sample);
  if (!isLast) {
    await settle(page);
    for (const ready of step.after ?? []) await prepare(page, ready);
  }
  return { ...sample, id: step.id, turn };
}

export const slow = async (page: Page, speed: Speed): Promise<CDPSession> => {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: speed === "slowed" ? slowdown : 1 });
  return session;
};

const hydrated = (): boolean => {
  const inside = document.querySelector("#root > *");
  return inside !== null && Object.keys(inside).some((key) => key.startsWith("__reactFiber"));
};

export async function open(browser: Browser, side: Side, name: string, speed: Speed): Promise<Page> {
  const context = await browser.newContext({ viewport, reducedMotion: "no-preference", colorScheme: "light", deviceScaleFactor: 1 });
  const page = await context.newPage();
  count(page);
  await page.addInitScript(install);
  await slow(page, speed);
  await page.goto(`${side.address}/filled/${name}/`, { waitUntil: "load" });
  if (side.name === "theirs") await page.waitForFunction(hydrated, undefined, { timeout: 15000 });
  await settle(page);
  return page;
}

export async function visit(browser: Browser, side: Side, name: string, speed: Speed, steps: readonly Step[]): Promise<Taken[]> {
  const page = await open(browser, side, name, speed);
  const wrong: string[] = [];
  page.on("pageerror", (error) => wrong.push(error.message));
  const taken: Taken[] = [];
  try {
    for (const turn of ["first", "later"] as const)
      for (const step of steps) {
        try {
          taken.push(await take(page, step, turn, turn === "later" && step === steps.at(-1)));
        } catch (error) {
          throw new Error(`${name} ${step.id} ${turn} ${side.name} ${speed}: ${(error as Error).message.split("\n")[0]}`);
        }
      }
    if (wrong.length > 0) throw new Error(`${name} ${side.name}: ${wrong[0]}`);
    return taken;
  } finally {
    await page.context().close();
  }
}
