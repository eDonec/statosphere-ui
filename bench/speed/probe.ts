export interface Watch {
  label: string;
  mode: "visible" | "hidden" | "change";
  selector: string;
  input: string;
  limit: number;
}

export interface Seen {
  label: string;
  input: number;
  shown: number;
  settled: number;
  timedOut: boolean;
  already: boolean;
  events: { name: string; start: number; processingStart: number; processingEnd: number; duration: number }[];
  frames: number[];
}

export function probe(): void {
  const page = window as unknown as Record<string, unknown>;
  const inputs: { type: string; at: number }[] = [];
  const events: Seen["events"] = [];
  const origin = performance.timeOrigin;
  const types = ["pointerdown", "pointerup", "click", "keydown", "pointermove", "contextmenu", "wheel", "pointerover"];
  for (const type of types)
    addEventListener(
      type,
      (event) => {
        inputs.push({ type, at: event.timeStamp });
        if (type === "pointerdown" || type === "keydown") {
          try {
            sessionStorage.setItem("speed-input", String(origin + event.timeStamp));
          } catch {}
        }
      },
      { capture: true, passive: true },
    );
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as PerformanceEventTiming[])
        events.push({ name: entry.name, start: entry.startTime, processingStart: entry.processingStart, processingEnd: entry.processingEnd, duration: entry.duration });
    }).observe({ type: "event", durationThreshold: 16, buffered: false } as PerformanceObserverInit);
  } catch {}

  const box = (element: Element): string => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x, y, width, height].map((value) => Math.round(value)).join(",");
  };
  const visible = (selector: string): Element[] =>
    [...document.querySelectorAll(selector)].filter((element) => element.checkVisibility({ checkVisibilityCSS: true }) && element.getBoundingClientRect().width > 0);
  const moving = (): boolean =>
    document.getAnimations().some((animation) => {
      const timing = animation.effect?.getComputedTiming();
      return animation.playState === "running" && !!timing && Number.isFinite(Number(timing.endTime)) && Number(timing.endTime) < 5000;
    });

  page.speedSignature = (): string => "";
  page.speedArm = (watch: Watch): void => {
    const signature = page.speedSignature as () => string;
    const base = watch.mode === "change" ? signature() : "";
    const seen: Seen = { label: watch.label, input: 0, shown: 0, settled: 0, timedOut: false, already: false, events: [], frames: [] };
    page.speedSeen = seen;
    inputs.length = 0;
    events.length = 0;
    const from = performance.now();
    let last = "";
    let calm = 0;
    let calmAt = 0;
    if (watch.mode !== "change" && (visible(watch.selector).length > 0) === (watch.mode === "visible")) {
      seen.already = true;
      return;
    }
    performance.mark(`speed:arm:${watch.label}`);
    const channel = new MessageChannel();
    const done = (): void => {
      seen.input = inputs.find(({ type }) => type === watch.input)?.at ?? 0;
      seen.events = events.filter(({ start }) => start >= from);
    };
    channel.port1.onmessage = () => {
      const now = performance.now();
      seen.frames.push(now);
      const found = watch.mode === "change" ? [] : visible(watch.selector);
      const state = watch.mode === "change" ? signature() : found.map(box).join(";");
      const ok = watch.mode === "change" ? state !== base : watch.mode === "visible" ? found.length > 0 : found.length === 0;
      if (ok && !seen.shown) {
        seen.shown = now;
        performance.mark(`speed:shown:${watch.label}`);
      }
      if (ok && state === last && !moving()) {
        calm += 1;
        if (calm === 1) calmAt = now;
        if (calm >= 3) {
          seen.settled = calmAt;
          performance.mark(`speed:settled:${watch.label}`);
          done();
          return;
        }
      } else calm = 0;
      last = state;
      if (now - from > watch.limit) {
        seen.timedOut = true;
        done();
        return;
      }
      requestAnimationFrame(() => channel.port2.postMessage(0));
    };
    requestAnimationFrame(() => channel.port2.postMessage(0));
  };

  const pending = (fresh: boolean): void => {
    let wanted = "";
    try {
      wanted = sessionStorage.getItem("speed-nav") ?? "";
    } catch {}
    if (!wanted) return;
    const [path, title] = wanted.split("|");
    const turn = Number(page.speedTurn ?? 0) + 1;
    page.speedTurn = turn;
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      if (page.speedTurn !== turn) return;
      const heading = document.querySelector("h1")?.textContent ?? "";
      if (location.pathname.replace(/\/$/, "") === path && heading.includes(title!)) {
        page.speedNav = { shown: performance.timeOrigin + performance.now(), input: Number(sessionStorage.getItem("speed-input")), document: fresh };
        sessionStorage.removeItem("speed-nav");
        return;
      }
      requestAnimationFrame(() => channel.port2.postMessage(0));
    };
    requestAnimationFrame(() => channel.port2.postMessage(0));
  };
  page.speedNavArm = (path: string, title: string): void => {
    sessionStorage.setItem("speed-nav", `${path}|${title}`);
    page.speedNav = undefined;
    pending(false);
  };
  addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    page.speedRestored = true;
    pending(true);
  });
  pending(true);
}
