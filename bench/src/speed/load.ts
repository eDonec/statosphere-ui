import { readdirSync, readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

const tick = 100;
const read = (path: string): string => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
};

function busy(): number {
  const [, ...fields] = read("/proc/stat").split("\n")[0]!.split(/\s+/);
  const [user, nice, system, , , irq, soft] = fields.map(Number);
  return (user! + nice! + system! + irq! + soft!) / tick;
}

function tree(): Map<number, number> {
  const all = new Map<number, { parent: number; used: number }>();
  for (const id of readdirSync("/proc")) {
    if (!/^\d+$/.test(id)) continue;
    const text = read(`/proc/${id}/stat`);
    const fields = text.slice(text.lastIndexOf(")") + 2).split(" ");
    if (fields.length > 20) all.set(Number(id), { parent: Number(fields[1]), used: (Number(fields[11]) + Number(fields[12])) / tick });
  }
  const own = new Map<number, number>();
  const isOwn = (id: number): boolean => id === process.pid || (all.has(id) && all.get(id)!.parent > 1 && isOwn(all.get(id)!.parent));
  for (const [id, { used }] of all) if (isOwn(id)) own.set(id, used);
  return own;
}

export class Watch {
  #timer: NodeJS.Timeout | undefined;
  #busy = busy();
  #tree = tree();
  #at = performance.now();
  #outside = 0;
  #time = 0;

  constructor() {
    this.#timer = setInterval(() => this.#look(), 1000).unref();
  }

  #look(): void {
    const [now, all, own] = [performance.now(), busy(), tree()];
    let used = 0;
    for (const [id, value] of own) used += value - (this.#tree.get(id) ?? 0);
    this.#outside += Math.max(0, all - this.#busy - used);
    this.#time += (now - this.#at) / 1000;
    [this.#busy, this.#tree, this.#at] = [all, own, now];
  }

  take(): number {
    this.#look();
    const cores = this.#time > 0 ? this.#outside / this.#time : 0;
    [this.#outside, this.#time] = [0, 0];
    return cores;
  }

  stop(): void {
    clearInterval(this.#timer);
  }
}

export async function outside(seconds: number): Promise<number> {
  const watch = new Watch();
  await wait(seconds * 1000);
  const cores = watch.take();
  watch.stop();
  return cores;
}
