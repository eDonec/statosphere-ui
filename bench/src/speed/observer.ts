export type Seen =
  | { kind: "shown"; selector: string; text?: string }
  | { kind: "unfolded"; selector: string; text: string }
  | { kind: "leaving"; selector: string }
  | { kind: "moved"; selector: string; nth?: number }
  | { kind: "redrawn"; selector: string }
  | { kind: "styled"; selector: string; properties: readonly string[]; text?: string }
  | { kind: "changed"; selector: string }
  | { kind: "count"; selector: string; count: number }
  | { kind: "text" | "value"; selector: string; text: string };

export interface Ask {
  from: string;
  seen: Seen;
}

export interface Sample {
  took: number;
  frames: number;
}

declare global {
  interface Window {
    target: HTMLElement | undefined;
    observer: { arm(ask: Ask): string | null; sample(): Promise<Sample | string> };
  }
}

export function install(): void {
  const patience = 5000;
  const all = (selector: string): HTMLElement[] => (selector === "@" ? (window.target ? [window.target] : []) : [...document.querySelectorAll<HTMLElement>(selector)]);
  const opacity = (element: Element | null): number => (element ? Number(getComputedStyle(element).opacity) * opacity(element.parentElement) : 1);
  const visible = (element: HTMLElement): boolean => {
    if (!element.checkVisibility({ visibilityProperty: true })) return false;
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const inside = Math.min(right, innerWidth) - Math.max(left, 0) >= 1 && Math.min(bottom, innerHeight) - Math.max(top, 0) >= 1;
    return inside && opacity(element) > 0;
  };
  const words = (element: HTMLElement): string => (element.textContent ?? "").replaceAll(/\s+/g, " ").trim();
  const box = (element: HTMLElement): number[] => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return [left, top, width, height];
  };
  const far = (from: number[], to: number[]): boolean => from.some((value, index) => Math.abs(value - to[index]!) >= 1);

  const watch = (seen: Seen): (() => boolean) => {
    if (seen.kind === "shown") return () => all(seen.selector).some((element) => visible(element) && (!seen.text || words(element).includes(seen.text)));
    if (seen.kind === "unfolded")
      return () =>
        all(seen.selector).some((element) => {
          if (!words(element).includes(seen.text) || !visible(element)) return false;
          const { left, top, width } = element.getBoundingClientRect();
          return element.contains(document.elementFromPoint(left + width / 2, top + 1));
        });
    if (seen.kind === "count") return () => all(seen.selector).filter(visible).length === seen.count;
    if (seen.kind === "text") return () => all(seen.selector).some((element) => visible(element) && words(element) === seen.text);
    if (seen.kind === "redrawn") {
      const before = all(seen.selector)[0];
      if (!before) throw new Error(`nothing matches ${seen.selector}`);
      const from = box(before);
      return () => {
        const [now] = all(seen.selector);
        return now !== undefined && visible(now) && far(from, box(now));
      };
    }
    if (seen.kind === "value") return () => all(seen.selector).some((element) => (element as HTMLInputElement).value === seen.text);
    if (seen.kind === "styled") {
      const look = (): string => {
        const found = seen.text === undefined ? all(seen.selector)[0] : all(seen.selector).find((element) => words(element) === seen.text);
        return found ? seen.properties.map((property) => getComputedStyle(found).getPropertyValue(property)).join("|") : "";
      };
      const own = look();
      if (!own) throw new Error(`nothing matches ${seen.selector}`);
      return () => ![own, ""].includes(look());
    }
    if (seen.kind === "changed") {
      const text = all(seen.selector).map(words).join("|");
      return () => all(seen.selector).map(words).join("|") !== text;
    }
    const target = seen.kind === "leaving" ? all(seen.selector).find(visible) : all(seen.selector)[seen.kind === "moved" ? (seen.nth ?? 0) : 0];
    if (!target) throw new Error(`nothing matches ${seen.selector}`);
    const before = box(target);
    if (seen.kind === "moved") return () => target.isConnected && far(before, box(target));
    const full = opacity(target);
    return () => !target.isConnected || !visible(target) || opacity(target) < full - 0.001 || far(before, box(target));
  };

  let check: (() => boolean) | undefined;
  let start = 0;
  let frames = 0;
  let settle: (sample: Sample | string) => void = () => {};
  let done: Promise<Sample | string> = Promise.resolve("not armed");

  const inFrame = new ResizeObserver(() => {
    if (!check) return;
    if (!start) {
      if (!check()) return;
      check = undefined;
      return settle("the result was visible before the event that is timed");
    }
    frames += 1;
    const frame = performance.now();
    if (!check()) {
      if (frame - start < patience) return;
      check = undefined;
      return settle(`the result was not visible after ${patience} ms`);
    }
    check = undefined;
    const took = frame - start;
    performance.measure("bench", { start, duration: took });
    settle({ took, frames });
  });
  const loop = (): void => {
    if (!check) return;
    inFrame.unobserve(document.documentElement);
    inFrame.observe(document.documentElement);
    requestAnimationFrame(loop);
  };

  window.observer = {
    arm({ from, seen }) {
      start = 0;
      frames = 0;
      check = watch(seen);
      if (check()) {
        check = undefined;
        return "the result was visible before the input";
      }
      const heard = (event: Event): void => {
        const inside = from !== "pointerover" || window.target?.contains(event.target as Node);
        if (!event.isTrusted || !inside) return;
        removeEventListener(from, heard, true);
        start = event.timeStamp;
      };
      addEventListener(from, heard, { capture: true, passive: true });
      done = new Promise((resolve) => (settle = resolve));
      requestAnimationFrame(loop);
      return null;
    },
    sample: () => done,
  };
}
