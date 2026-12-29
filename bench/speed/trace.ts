export interface TraceEvent {
  name: string;
  cat: string;
  ph: string;
  ts: number;
  dur?: number;
  pid: number;
  tid: number;
  args?: Record<string, any>;
}

export interface Split {
  script: number;
  style: number;
  layout: number;
  paint: number;
  other: number;
  forced: number;
  forcedCount: number;
  layouts: number;
  restyles: number;
  restyled: number;
  laidOut: number;
  presented: number;
}

const script = new Set(["EventDispatch", "FunctionCall", "EvaluateScript", "v8.compile", "v8.compileModule", "v8.evaluateModule", "RunMicrotasks", "TimerFire", "FireAnimationFrame", "FireIdleCallback", "MajorGC", "MinorGC", "V8.GC_SCAVENGER", "V8.GC_MARK_COMPACTOR", "XHRReadyStateChange", "v8.callFunction", "V8.DeoptimizeCode", "v8.produceCache", "v8.parseOnBackground"]);
const style = new Set(["UpdateLayoutTree", "ParseAuthorStyleSheet", "RecalculateStyles"]);
const layout = new Set(["Layout"]);
const paint = new Set(["Paint", "PrePaint", "UpdateLayerTree", "UpdateLayer", "Layerize", "CompositeLayers", "Commit", "PaintImage", "Decode Image"]);

const kind = (name: string): keyof Pick<Split, "script" | "style" | "layout" | "paint" | "other"> =>
  script.has(name) ? "script" : style.has(name) ? "style" : layout.has(name) ? "layout" : paint.has(name) ? "paint" : "other";

export interface Marks {
  thread: { pid: number; tid: number };
  offset: number;
  at: Map<string, number>;
}

export function marks(events: readonly TraceEvent[]): Marks | undefined {
  const at = new Map<string, number>();
  let thread: Marks["thread"] | undefined;
  let offset = 0;
  for (const event of events) {
    if (!event.cat.includes("blink.user_timing") || !event.name.startsWith("speed:")) continue;
    at.set(event.name, event.ts);
    thread = { pid: event.pid, tid: event.tid };
    const start = event.args?.data?.startTime;
    if (typeof start === "number") offset = event.ts - start * 1000;
  }
  return thread ? { thread, offset, at } : undefined;
}

export function split(events: readonly TraceEvent[], thread: Marks["thread"], from: number, to: number): Split {
  const result: Split = { script: 0, style: 0, layout: 0, paint: 0, other: 0, forced: 0, forcedCount: 0, layouts: 0, restyles: 0, restyled: 0, laidOut: 0, presented: 0 };
  const main = events
    .filter((event) => event.ph === "X" && event.pid === thread.pid && event.tid === thread.tid && event.ts < to && event.ts + (event.dur ?? 0) > from)
    .sort((a, b) => a.ts - b.ts || (b.dur ?? 0) - (a.dur ?? 0));
  const stack: { end: number; name: string; child: number; start: number }[] = [];
  const close = (until: number): void => {
    while (stack.length > 0 && stack.at(-1)!.end <= until) {
      const done = stack.pop()!;
      const length = done.end - done.start;
      result[kind(done.name)] += length - done.child;
      if (stack.length > 0) stack.at(-1)!.child += length;
    }
  };
  let lastFrame = 0;
  for (const event of main) {
    const start = Math.max(event.ts, from);
    const end = Math.min(event.ts + (event.dur ?? 0), to);
    close(start);
    const inScript = stack.some(({ name }) => script.has(name));
    if (style.has(event.name) && event.name !== "ParseAuthorStyleSheet") {
      result.restyles += 1;
      result.restyled += Number(event.args?.elementCount ?? event.args?.beginData?.elementCount ?? 0);
    }
    if (layout.has(event.name)) {
      result.layouts += 1;
      result.laidOut += Number(event.args?.beginData?.dirtyObjects ?? 0);
    }
    if ((layout.has(event.name) || event.name === "UpdateLayoutTree") && inScript && !stack.some(({ name }) => layout.has(name) || name === "UpdateLayoutTree")) {
      result.forced += end - start;
      if (layout.has(event.name)) result.forcedCount += 1;
    }
    if (paint.has(event.name)) lastFrame = Math.max(lastFrame, event.ts + (event.dur ?? 0));
    stack.push({ end, name: event.name, child: 0, start });
  }
  close(Number.POSITIVE_INFINITY);
  if (lastFrame > 0) {
    const drawn = events.filter((event) => event.name === "DrawFrame" && event.pid === thread.pid && event.ts >= lastFrame).map((event) => event.ts);
    if (drawn.length > 0) result.presented = Math.min(...drawn) - from;
  }
  for (const key of ["script", "style", "layout", "paint", "other", "forced", "presented"] as const) result[key] = Math.round(result[key] / 10) / 100;
  return result;
}

export const median = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length === 0 ? Number.NaN : sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
};

export const quantile = (values: readonly number[], at: number): number => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length === 0 ? Number.NaN : sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(at * (sorted.length - 1))))]!;
};
