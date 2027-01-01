const vertical = { at: "clientY", client: "clientHeight", delta: "deltaY", end: "paddingBottom", length: "height", margins: ["marginTop", "marginBottom"], position: "scrollTop", scroll: "scrollHeight", size: "offsetHeight", start: "paddingTop", side: "top", thick: "offsetWidth", across: "width" } as const;
const horizontal = { at: "clientX", client: "clientWidth", delta: "deltaX", end: "paddingRight", length: "width", margins: ["marginLeft", "marginRight"], position: "scrollLeft", scroll: "scrollWidth", size: "offsetWidth", start: "paddingLeft", side: "left", thick: "offsetHeight", across: "height" } as const;

const clamp = (value: number, from: number, to: number) => Math.min(to, Math.max(from, value));

export default (viewport: HTMLElement) => {
  const root = viewport.parentElement!;
  const stop = new AbortController();
  const { signal } = stop;
  let byUser = false;
  let quiet = 0;

  const isRtl = () => getComputedStyle(viewport).direction === "rtl";
  const own = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)].filter((element) => element.closest("[data-scroll-area]") === root);
  const set = (element: HTMLElement, name: string, value: number) => element.style.setProperty(`--scroll-area-${name}`, `${value}px`);

  const axes = [vertical, horizontal].map((axis) => {
    const name = axis === vertical ? "vertical" : "horizontal";
    const letter = axis === vertical ? "y" : "x";
    const state = { ...axis, axis, name, letter, hidden: true, thumb: 0, travel: 0, before: 0, timer: 0, bars: own(`[data-scrollbar][data-orientation=${name}]`), thumbs: [] as HTMLElement[] };
    state.thumbs = state.bars.flatMap((bar) => [...bar.querySelectorAll<HTMLElement>("[data-scroll-thumb]")]);
    return state;
  });
  type Axis = (typeof axes)[number];
  const bars = axes.flatMap((axis) => axis.bars);
  const mark = (name: string, on: boolean) => {
    for (const element of [root, viewport, ...bars]) element.toggleAttribute(`data-${name}`, on);
  };

  const range = (axis: Axis) => Math.max(0, viewport[axis.scroll] - viewport[axis.client]);

  const place = () => {
    const [top = 0, right = 0, bottom = 0, left = 0] = (viewport.dataset.edges ?? "").split(" ").map(Number);
    const now = axes.map((axis) => {
      const max = range(axis);
      const sign = max && axis.axis === horizontal && isRtl() ? -1 : 1;
      return { axis, max, sign, passed: clamp(viewport[axis.position] * sign, 0, max) };
    });
    for (const { axis, max, sign, passed } of now) {
      const from = axis.hidden || passed <= 1 ? 0 : max - passed <= 1 ? max : passed;
      const to = axis.hidden ? 0 : max - from;
      const edges = axis.axis === vertical ? [top, bottom] : [left, right];
      mark(`overflow-${axis.letter}-start`, from > edges[0]!);
      mark(`overflow-${axis.letter}-end`, to > edges[1]!);
      set(viewport, `overflow-${axis.letter}-start`, from);
      set(viewport, `overflow-${axis.letter}-end`, to);
      const offset = max ? (passed / max) * axis.travel * sign : 0;
      for (const thumb of axis.thumbs) thumb.style.translate = axis.axis === vertical ? `0 ${offset}px` : `${offset}px 0`;
    }
  };

  const measure = () => {
    if (!viewport.scrollHeight || !viewport.scrollWidth) return;
    for (const axis of axes) {
      axis.hidden = range(axis) === 0;
      mark(`has-overflow-${axis.letter}`, !axis.hidden);
      for (const bar of axis.bars) bar.hidden = axis.hidden && !("keepMounted" in bar.dataset);
    }
    const corner = axes.every((axis) => !axis.hidden);
    for (const { axis, bars } of axes) set(root, `corner-${axis.across}`, corner ? (bars[0]?.[axis.thick] ?? 0) : 0);
    for (const element of own("[data-scroll-corner]")) element.hidden = !corner;
    viewport.tabIndex = axes.every((axis) => axis.hidden) ? -1 : 0;
    for (const axis of axes) {
      const [bar] = axis.bars;
      if (!bar) continue;
      const box = getComputedStyle(bar);
      const inner = axis.thumbs[0] && getComputedStyle(axis.thumbs[0]);
      const around = parseFloat(box[axis.start]) + parseFloat(box[axis.end]) + (inner ? parseFloat(inner[axis.margins[0]]) + parseFloat(inner[axis.margins[1]]) : 0);
      const room = Math.min(bar[axis.size], (axis.hidden ? 0 : viewport[axis.client]) - around);
      axis.thumb = Math.max(16, (room * viewport[axis.client]) / viewport[axis.scroll]);
      axis.travel = Math.max(0, bar[axis.size] - axis.thumb - around);
      for (const each of axis.bars) set(each, `thumb-${axis.length}`, axis.thumb);
    }
    place();
  };

  const scrolling = (axis: Axis, on: boolean) => {
    clearTimeout(axis.timer);
    for (const element of [...axis.bars, ...axis.thumbs]) element.toggleAttribute("data-scrolling", on);
    axis.timer = on ? window.setTimeout(scrolling, 500, axis, false) : 0;
    for (const element of [root, viewport]) element.toggleAttribute("data-scrolling", axes.some(({ timer }) => timer > 0));
  };

  const moved = () => {
    for (const axis of axes) {
      const now = viewport[axis.position];
      if (now !== axis.before) scrolling(axis, true);
      axis.before = now;
    }
  };

  viewport.addEventListener(
    "scroll",
    () => {
      place();
      if (byUser) moved();
      clearTimeout(quiet);
      quiet = window.setTimeout(() => (byUser = false), 100);
    },
    { signal },
  );
  for (const name of ["wheel", "touchmove", "pointermove", "pointerenter", "keydown"]) viewport.addEventListener(name, () => (byUser = true), { passive: true, signal });

  const hover = (on: boolean) => {
    for (const bar of bars) bar.toggleAttribute("data-hovering", on);
  };
  const enter = ({ pointerType }: PointerEvent) => pointerType !== "touch" && hover(true);
  root.addEventListener("pointerover", enter, { signal });
  root.addEventListener("pointermove", enter, { signal });
  for (const name of ["pointerleave", "mouseleave"]) root.addEventListener(name, () => hover(false), { signal });
  if (viewport.matches(":hover")) hover(true);

  for (const axis of axes) {
    for (const bar of axis.bars) {
      const thumb = bar.querySelector<HTMLElement>("[data-scroll-thumb]");
      let from: { at: number; position: number } | undefined;

      bar.addEventListener(
        "wheel",
        (event) => {
          const delta = event[axis.delta];
          const start = axis.axis === horizontal && isRtl() ? -range(axis) : 0;
          const now = viewport[axis.position];
          const next = clamp(now + delta, start, start + range(axis));
          if (event.ctrlKey || next === now) return;
          event.preventDefault();
          viewport[axis.position] = next;
          moved();
        },
        { passive: false, signal },
      );

      bar.addEventListener(
        "pointerdown",
        (event) => {
          if (event.button || !thumb) return;
          if (!thumb.contains(event.target as Node)) {
            const ratio = (event[axis.at] - bar.getBoundingClientRect()[axis.side] - axis.thumb / 2 - parseFloat(getComputedStyle(bar)[axis.start])) / axis.travel;
            viewport[axis.position] = (axis.axis === horizontal && isRtl() ? ratio - 1 : ratio) * range(axis);
            moved();
          }
          from = { at: event[axis.at], position: viewport[axis.position] };
          thumb.setPointerCapture(event.pointerId);
        },
        { signal },
      );

      bar.addEventListener(
        "pointermove",
        (event) => {
          if (!from) return;
          event.preventDefault();
          viewport[axis.position] = from.position + ((event[axis.at] - from.at) / axis.travel) * range(axis);
          axis.before = viewport[axis.position];
          scrolling(axis, true);
        },
        { signal },
      );

      const release = () => {
        if (from) scrolling(axis, false);
        from = undefined;
      };
      bar.addEventListener("pointerup", release, { signal });
      bar.addEventListener("pointercancel", release, { signal });
    }
  }

  const sizes = new ResizeObserver(measure);
  const watch = () => {
    for (const element of [viewport, ...viewport.children]) sizes.observe(element);
  };
  const changes = new MutationObserver((records) => {
    if (records.some(({ type }) => type === "childList")) watch();
    measure();
  });
  measure();
  watch();
  changes.observe(viewport, { childList: true, attributeFilter: ["data-edges"] });
  Promise.allSettled(viewport.getAnimations({ subtree: true }).map(({ finished }) => finished)).then(() => signal.aborted || measure());

  return () => {
    stop.abort();
    sizes.disconnect();
    changes.disconnect();
    clearTimeout(quiet);
    for (const { timer } of axes) clearTimeout(timer);
  };
};
