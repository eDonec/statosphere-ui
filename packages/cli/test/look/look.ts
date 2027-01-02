import type { Page } from "@playwright/test";

const OPEN =
  ':popover-open, dialog[open], [data-open]:not([data-open="false"]), [data-state="open"], [aria-expanded="true"], [data-sonner-toast], [data-slot="toast"]';

declare global {
  interface Window {
    look: string[];
  }
}

export const countOpen = (page: Page) => page.evaluate((open) => document.querySelectorAll(open).length, OPEN);

export const scroll = (page: Page) =>
  page.evaluate(() => {
    for (const element of document.body.querySelectorAll("*")) {
      const { overflowX, overflowY } = getComputedStyle(element);
      if (/auto|scroll/.test(`${overflowX} ${overflowY}`)) {
        element.scrollBy(40, 40);
      }
    }
  });

export async function settle(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const isTimed = (animation: Animation) => animation.timeline === document.timeline;
    const isEndless = (animation: Animation) => animation.effect?.getComputedTiming().endTime === Infinity;
    await document.fonts.ready;
    await frame();
    await frame();
    const isShown = (animation: Animation) =>
      (animation.effect as KeyframeEffect | null)?.target?.checkVisibility({ visibilityProperty: true }) ?? false;
    const end = performance.now() + 10_000;
    for (let round = 0; performance.now() < end; round++) {
      const running = document
        .getAnimations()
        .filter((animation) => isTimed(animation) && !isEndless(animation) && animation.playState === "running" && isShown(animation));
      if (round >= 3 && running.length === 0) {
        break;
      }
      await Promise.race([
        Promise.all(running.map((animation) => animation.finished.catch(() => {}))),
        new Promise((done) => setTimeout(done, 500)),
      ]);
      await frame();
    }
    for (const animation of document.getAnimations()) {
      if (isTimed(animation) && isEndless(animation)) {
        animation.pause();
        animation.currentTime = 0;
      }
    }
    await frame();
    const places = () =>
      Array.from(document.body.querySelectorAll("*"), (element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return `${x} ${y} ${width} ${height}`;
      }).join();
    for (let before = "", still = 0; still < 2 && performance.now() < end; ) {
      await frame();
      const now = places();
      still = now === before ? still + 1 : 0;
      before = now;
    }
  });
}

export type Look = Awaited<ReturnType<typeof read>>;

export async function read(page: Page) {
  return page.evaluate(() => {
    const ids = new Map<string, string>();
    const nameOf = (id: string) => ids.get(id) ?? ids.set(id, `--${ids.size}`).get(id)!;
    const plain = (value: string) =>
      value
        .replaceAll(/url\("?https?:[^)]*\)/g, "url(asset)")
        .replaceAll(/(?<![\w-])--[\w-]+/g, nameOf);
    const isStale = (element: Element, part?: string) =>
      !part &&
      navigator.userAgent.includes("Firefox") &&
      element.matches("[popover]:popover-open") &&
      getComputedStyle(element).animationName !== "none" &&
      element.getAnimations().length === 0;
    const stylesOf = (element: Element, part?: string) => {
      const style = getComputedStyle(element, part);
      const isMissing = /^::(?:before|after)$/.test(part ?? "") && /^(?:none|normal)$/.test(style.content);
      return isMissing
        ? []
        : Array.from(style)
            .filter((name) => !name.startsWith("--") && !(isStale(element, part) && /^(?:opacity|transform)$/.test(name)))
            .map((name) => `${part ?? ""}${name}: ${plain(style.getPropertyValue(name))}`);
    };
    const hash = (text: string) => {
      let value = 5381;
      for (let index = 0; index < text.length; index++) {
        value = (Math.imul(value, 33) ^ text.charCodeAt(index)) >>> 0;
      }
      return `${value.toString(36)}-${text.length}`;
    };
    const elements = [...document.body.querySelectorAll("*")].filter(
      (element) => !element.closest("script, style, template") && !element.parentElement?.closest("svg"),
    );
    window.look = elements.map((element) => {
      if (element.closest("[popover]:not(:popover-open), dialog:not([open], :popover-open)") && !element.checkVisibility({ visibilityProperty: true })) {
        return "display: closed";
      }
      const box = element.getBoundingClientRect();
      const place = (["x", "y", "width", "height"] as const).map(
        (side) => `box-${side}: ${Math.round(box[side] * 4) / 4}`,
      );
      const parts = [
        "::before",
        "::after",
        ...(element.matches("dialog, [popover]") ? ["::backdrop"] : []),
        ...(element.matches("input, textarea") ? ["::placeholder"] : []),
      ];
      return [...place, ...stylesOf(element), ...parts.flatMap((part) => stylesOf(element, part))].join("\n");
    });
    return {
      names: elements.map((element) => {
        const slot = element.getAttribute("data-slot") ?? element.getAttribute("role");
        return `${element.localName}${slot ? `[${slot}]` : ""}`;
      }),
      looks: window.look.map(hash),
    };
  });
}

const propertyOf = (line: string) => line.slice(0, line.indexOf(": "));

const readLines = (page: Page, indexes: number[]) =>
  page.evaluate((all) => all.map((index) => window.look[index].split("\n")), indexes);

export async function compare(
  site: Page,
  twin: Page,
  isAccepted: (element: string, property: string) => boolean,
  taken?: [Look, Look],
): Promise<string[]> {
  const [own, other] = taken ?? (await Promise.all([read(site), read(twin)]));
  const length = Math.max(own.names.length, other.names.length);
  const at = Array.from({ length }, (_, index) => index).find((index) => own.names[index] !== other.names[index]);
  if (at !== undefined) {
    const from = ({ names }: { names: string[] }) => names.slice(at, at + 4).join(" ") || "nothing";
    return [`the elements differ from number ${at}: ${from(own)} in place of ${from(other)}`];
  }

  const changed = own.looks.flatMap((look, index) => (look === other.looks[index] ? [] : [index]));
  const [mine, theirs] = await Promise.all([readLines(site, changed), readLines(twin, changed)]);
  return changed.flatMap((index, order) => {
    const name = own.names[index];
    const expected = new Map(theirs[order].map((line) => [propertyOf(line), line]));
    const found = new Map(mine[order].map((line) => [propertyOf(line), line]));
    const lines = [...new Set([...found.keys(), ...expected.keys()])]
      .filter((property) => found.get(property) !== expected.get(property) && !isAccepted(name, property))
      .map((property) => {
        const value = (lines: Map<string, string>) => lines.get(property)?.slice(property.length + 2) ?? "nothing";
        return `${property} is ${value(found)} in place of ${value(expected)}`;
      });
    return lines.length > 0 ? [`${name} number ${index}: ${lines.join("; ")}`] : [];
  });
}
