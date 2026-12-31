export type CarouselAlign = "start" | "center" | "end" | ((viewSize: number, snapSize: number, index: number) => number);

export interface CarouselSettings {
  active: boolean;
  align: CarouselAlign;
  axis: "x" | "y";
  breakpoints: Record<string, Omit<CarouselOptions, "breakpoints">>;
  container: string | HTMLElement | null;
  containScroll: false | "trimSnaps" | "keepSnaps";
  direction: "ltr" | "rtl";
  dragFree: boolean;
  dragThreshold: number;
  duration: number;
  inViewThreshold: number | number[];
  loop: boolean;
  skipSnaps: boolean;
  slides: string | HTMLElement[] | NodeListOf<HTMLElement> | null;
  slidesToScroll: "auto" | number;
  startIndex: number;
  watchDrag: boolean | ((api: CarouselApi, event: MouseEvent | TouchEvent) => boolean | void);
  watchFocus: boolean | ((api: CarouselApi, event: FocusEvent) => boolean | void);
  watchResize: boolean | ((api: CarouselApi, entries: ResizeObserverEntry[]) => boolean | void);
  watchSlides: boolean | ((api: CarouselApi, mutations: MutationRecord[]) => boolean | void);
}

export type CarouselOptions = Partial<CarouselSettings>;

export type CarouselEvent =
  | "init"
  | "pointerDown"
  | "pointerUp"
  | "slidesChanged"
  | "slidesInView"
  | "scroll"
  | "select"
  | "settle"
  | "destroy"
  | "reInit"
  | "resize"
  | "slideFocusStart"
  | "slideFocus"
  | `${string}:${string}`;

export type CarouselListener = (api: CarouselApi, event: CarouselEvent) => void;

export interface CarouselEvents {
  init: (api: CarouselApi) => void;
  emit: (event: CarouselEvent) => CarouselEvents;
  on: (event: CarouselEvent, listener: CarouselListener) => CarouselEvents;
  off: (event: CarouselEvent, listener: CarouselListener) => CarouselEvents;
  clear: () => void;
}

export interface CarouselOptionsHandler {
  mergeOptions: <A extends object>(a: A, b?: object) => A;
  optionsAtMedia: <A extends object>(options: A) => A;
}

export interface CarouselPlugin {
  name: string;
  options: { active?: boolean; breakpoints?: Record<string, object> };
  init: (api: CarouselApi, handler: CarouselOptionsHandler) => void;
  destroy: () => void;
}

export interface CarouselPlugins {
  [name: string]: CarouselPlugin | undefined;
}

export interface CarouselApi {
  canScrollNext: () => boolean;
  canScrollPrev: () => boolean;
  containerNode: () => HTMLElement;
  internalEngine: () => CarouselEngine;
  destroy: () => void;
  off: CarouselEvents["off"];
  on: CarouselEvents["on"];
  emit: CarouselEvents["emit"];
  plugins: () => CarouselPlugins;
  previousScrollSnap: () => number;
  reInit: (options?: CarouselOptions, plugins?: CarouselPlugin[]) => void;
  rootNode: () => HTMLElement;
  scrollNext: (jump?: boolean) => void;
  scrollPrev: (jump?: boolean) => void;
  scrollProgress: () => number;
  scrollSnapList: () => number[];
  scrollTo: (index: number, jump?: boolean) => void;
  selectedScrollSnap: () => number;
  slideNodes: () => HTMLElement[];
  slidesInView: () => number[];
  slidesNotInView: () => number[];
}

interface Rect {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}

type Edge = "top" | "right" | "bottom" | "left";
type Pointer = MouseEvent | TouchEvent;

interface Target {
  index: number;
  distance: number;
}

interface Counter {
  get: () => number;
  set: (n: number) => Counter;
  add: (n: number) => Counter;
  clone: () => Counter;
}

export type CarouselEngine = ReturnType<typeof engineOf>;

const { abs, max: larger, min: smaller, sign, round } = Math;

const last = <T>(list: readonly T[]) => list[larger(0, list.length - 1)] as T;

const plain = (value: unknown): value is Record<string, unknown> => Object.prototype.toString.call(value) === "[object Object]";

const mergeOptions = <A extends object>(a: A, b: object = {}): A => {
  const merged = { ...a } as Record<string, unknown>;
  for (const [key, value] of Object.entries(b)) {
    const known = merged[key];
    merged[key] = plain(known) && plain(value) ? mergeOptions(known, value) : value;
  }
  return merged as A;
};

const mediaOf = (options: object) => (options as { breakpoints?: Record<string, object> }).breakpoints ?? {};

const optionsAtMedia = <A extends object>(options: A): A =>
  Object.entries(mediaOf(options)).reduce((merged, [media, more]) => (matchMedia(media).matches ? mergeOptions(merged, more) : merged), options);

export const defaults: CarouselSettings = {
  active: true,
  align: "center",
  axis: "x",
  breakpoints: {},
  container: null,
  containScroll: "trimSnaps",
  direction: "ltr",
  dragFree: false,
  dragThreshold: 10,
  duration: 25,
  inViewThreshold: 0,
  loop: false,
  skipSnaps: false,
  slides: null,
  slidesToScroll: 1,
  startIndex: 0,
  watchDrag: true,
  watchFocus: true,
  watchResize: true,
  watchSlides: true,
};

const limitOf = (min: number, max: number) => {
  const length = abs(min - max);
  const reachedMin = (n: number) => n < min;
  const reachedMax = (n: number) => n > max;
  return {
    min,
    max,
    length,
    reachedMin,
    reachedMax,
    reachedAny: (n: number) => reachedMin(n) || reachedMax(n),
    constrain: (n: number) => (reachedMin(n) ? min : reachedMax(n) ? max : n),
    removeOffset: (n: number) => (length ? n - length * Math.ceil((n - max) / length) : n),
  };
};

const vector = (value: number) => {
  const read = (n: number | { get: () => number }) => (typeof n === "number" ? n : n.get());
  return {
    get: () => value,
    set: (n: Parameters<typeof read>[0]) => void (value = read(n)),
    add: (n: Parameters<typeof read>[0]) => void (value += read(n)),
    subtract: (n: Parameters<typeof read>[0]) => void (value -= read(n)),
  };
};

const counter = (end: number, start: number, loop: boolean): Counter => {
  const within = (n: number) => (loop ? abs((end + 1 + n) % (end + 1)) : limitOf(0, end).constrain(n));
  let value = within(start);
  const clone = () => counter(end, value, loop);
  const self = {
    get: () => value,
    set: (n: number) => {
      value = within(n);
      return self;
    },
    add: (n: number) => clone().set(value + n),
    clone,
  };
  return self;
};

const listeners = () => {
  let removers: (() => void)[] = [];
  const self = {
    add: (node: EventTarget, type: string, handler: (event: never) => void, options: boolean | AddEventListenerOptions = { passive: true }) => {
      node.addEventListener(type, handler as EventListener, options);
      removers.push(() => node.removeEventListener(type, handler as EventListener, options));
      return self;
    },
    clear: () => {
      for (const remove of removers) remove();
      removers = [];
    },
  };
  return self;
};

const translator = (vertical: boolean, flip: (n: number) => number, { style }: HTMLElement, element: HTMLElement) => {
  let previous: number | null = null;
  let active = true;
  return {
    to: (target: number) => {
      const next = round(flip(target) * 100) / 100;
      if (!active || next === previous) return;
      style.transform = vertical ? `translate3d(0px,${next}px,0px)` : `translate3d(${next}px,0px,0px)`;
      previous = next;
    },
    toggleActive: (on: boolean) => void (active = on),
    clear: () => {
      if (!active) return;
      style.transform = "";
      if (!element.getAttribute("style")) element.removeAttribute("style");
    },
  };
};

const measure = ({ offsetTop: top, offsetLeft: left, offsetWidth: width, offsetHeight: height }: HTMLElement): Rect => ({
  top,
  right: left + width,
  bottom: top + height,
  left,
  width,
  height,
});

const engineOf = (root: HTMLElement, container: HTMLElement, slides: HTMLElement[], options: CarouselSettings, eventHandler: CarouselEvents) => {
  const { align, loop, containScroll, slidesToScroll, dragFree, duration: baseDuration, watchDrag, watchFocus, watchResize, watchSlides } = options;
  const { emit } = eventHandler;
  const vertical = options.axis === "y";
  const rtl = !vertical && options.direction === "rtl";
  const [startEdge, endEdge]: Edge[] = vertical ? ["top", "bottom"] : rtl ? ["right", "left"] : ["left", "right"];
  const measureSize = (rect: Rect) => (vertical ? rect.height : rect.width);
  const direction = (n: number) => (rtl ? -n : n);
  const sizeOf = (node: HTMLElement) => measureSize(measure(node));
  const start = (rect: Rect) => rect[startEdge as Edge];
  const end = (rect: Rect) => rect[endEdge as Edge];

  const containerRect = measure(container);
  const slideRects = slides.map(measure);
  const viewSize = measureSize(containerRect);
  const percent = (n: number) => viewSize * (n / 100);
  const contained = !loop && !!containScroll;
  const slideIndexes = slides.map((_, index) => index);
  const lastSlide = slides.length - 1;

  const gaps = slideRects[0] && (loop || containScroll);
  const startGap = gaps ? abs(start(containerRect) - start(slideRects[0] as Rect)) : 0;
  const endGap = gaps ? parseFloat(getComputedStyle(last(slides)).getPropertyValue(`margin-${endEdge}`)) : 0;
  const slideSizes = slideRects.map(measureSize);
  const sizesWithGaps = slideRects.map((rect, index) =>
    abs(
      !index
        ? measureSize(rect) + startGap
        : index === lastSlide
          ? measureSize(rect) + endGap
          : start(slideRects[index + 1] as Rect) - start(rect),
    ),
  );

  const groupSlides = <T>(list: T[]): T[][] => {
    const starts: number[] = [];
    list.forEach((_, index) => {
      const from = last(starts) || 0;
      const size = () =>
        abs(
          start(slideRects[from] as Rect) -
            end(slideRects[index] as Rect) -
            (!loop && index === list.length - 1 ? direction(endGap) : 0) -
            (!loop && !from ? direction(startGap) : 0),
        );
      if (!index || (slidesToScroll === "auto" ? size() > viewSize + 2 : !(index % slidesToScroll))) starts.push(index);
    });
    return starts.map((from, index) => list.slice(from, starts[index + 1]));
  };

  const alignOf = (size: number, index: number) =>
    typeof align === "function" ? align(viewSize, size, index) : align === "start" ? 0 : align === "end" ? viewSize - size : (viewSize - size) / 2;
  const alignments = groupSlides(slideRects).map((rects, index) => alignOf(abs(end(last(rects)) - start(rects[0] as Rect)), index));
  const snaps = slideRects.map((rect) => -abs(start(containerRect) - start(rect)));
  const aligned = groupSlides(snaps).map((group, index) => (group[0] as number) + (alignments[index] as number));
  const contentSize = last(sizesWithGaps) - last(snaps);

  const bounds = limitOf(viewSize - contentSize, 0);
  const bounded = aligned.map((snap, index) => {
    const near = bounds.constrain(snap);
    const bound = !index ? 0 : index === aligned.length - 1 || abs(bounds.min - near) <= 1 ? bounds.min : abs(near) <= 1 ? 0 : near;
    return parseFloat(bound.toFixed(3));
  });
  const firstKept = bounded.lastIndexOf(bounded[0] as number);
  const endKept = bounded.indexOf(last(bounded)) + 1;
  const scrollSnaps = !contained
    ? aligned
    : contentSize <= viewSize + 2
      ? [0]
      : containScroll === "keepSnaps"
        ? bounded
        : bounded.slice(firstKept, endKept);

  const limit = limitOf(loop ? (scrollSnaps[0] as number) - contentSize : last(scrollSnaps), scrollSnaps[0] as number);
  const index = counter(larger(0, scrollSnaps.length - 1), options.startIndex, loop);
  const indexPrevious = index.clone();
  const progress = (n: number) => (limit.length ? (n - limit.max) / -limit.length : 0);

  const origin = scrollSnaps[index.get()] as number;
  const location = vector(origin);
  const previousLocation = vector(origin);
  const offsetLocation = vector(origin);
  const target = vector(origin);
  const translate = translator(vertical, direction, container, container);
  const eventStore = listeners();

  let velocity = 0;
  let heading = 0;
  let duration = baseDuration;
  let friction = 0.68;
  let raw = origin;
  let rawPrevious = 0;

  const scrollBody = {
    direction: () => heading,
    duration: () => duration,
    velocity: () => velocity,
    seek: () => {
      const displacement = target.get() - location.get();
      let distance = displacement;
      if (duration) {
        previousLocation.set(location);
        velocity = (velocity + displacement / duration) * friction;
        raw += velocity;
        location.add(velocity);
        distance = raw - rawPrevious;
      } else {
        velocity = 0;
        previousLocation.set(target);
        location.set(target);
      }
      heading = sign(distance);
      rawPrevious = raw;
      return scrollBody;
    },
    settled: () => [offsetLocation, location, previousLocation].every((place) => abs(target.get() - place.get()) < 0.001),
    useBaseFriction: () => scrollBody.useFriction(0.68),
    useBaseDuration: () => scrollBody.useDuration(baseDuration),
    useFriction: (n: number) => {
      friction = n;
      return scrollBody;
    },
    useDuration: (n: number) => {
      duration = n;
      return scrollBody;
    },
  };

  let bounding = true;
  const shouldConstrain = () => bounding && limit.reachedAny(target.get()) && limit.reachedAny(offsetLocation.get());
  const scrollBounds = {
    shouldConstrain,
    constrain: (pointerDown: boolean) => {
      if (!shouldConstrain()) return;
      const at = offsetLocation.get();
      const edge = limit.reachedMin(at) ? limit.min : limit.max;
      const gap = target.get() - at;
      target.subtract(gap * larger(0.1, smaller(0.99, abs(edge - at) / percent(50))));
      if (!pointerDown && abs(gap) < percent(10)) {
        target.set(limit.constrain(target.get()));
        engine.scrollBody.useDuration(25).useBaseFriction();
      }
    },
    toggleActive: (on: boolean) => void (bounding = on),
  };

  const loopPointsAt = (indexes: number[], gap: number, atEnd: boolean) => {
    const offset = atEnd ? -contentSize : contentSize;
    let room = gap;
    return indexes
      .filter((slide) => {
        const fits = room > 0;
        if (fits) room -= sizesWithGaps[slide] as number;
        return fits;
      })
      .map((slide) => {
        const snap = snaps[slide] as number;
        const loopPoint = atEnd ? snap + viewSize - 0.5 + offset : snap - (slideSizes[slide] as number) + 0.5 + offset;
        const node = slides[slide] as HTMLElement;
        return {
          index: slide,
          loopPoint,
          slideLocation: vector(-1),
          translate: translator(vertical, direction, node, node),
          target: () => (offsetLocation.get() > loopPoint ? (atEnd ? 0 : -contentSize) : atEnd ? contentSize : 0),
        };
      });
  };
  const loopPoints = loop
    ? [
        ...loopPointsAt(slideIndexes.toReversed(), scrollSnaps[0] as number, false),
        ...loopPointsAt(slideIndexes, viewSize - (scrollSnaps[0] as number) - 1, true),
      ]
    : [];
  const slideLooper = {
    canLoop: () => loopPoints.every((point) => slideIndexes.reduce((room, slide) => (slide === point.index ? room : room - (sizesWithGaps[slide] as number)), viewSize) <= 0.1),
    clear: () => {
      for (const point of loopPoints) point.translate.clear();
    },
    loop: () => {
      for (const point of loopPoints) {
        const shift = point.target();
        if (shift === point.slideLocation.get()) continue;
        point.translate.to(shift);
        point.slideLocation.set(shift);
      }
    },
    loopPoints,
  };

  const scrollLooper = {
    loop: (way: number) => {
      const at = offsetLocation.get();
      if (way === 1 ? at > limit.max + 0.1 : way === -1 && at < limit.min + 0.1) {
        for (const each of [location, offsetLocation, previousLocation, target]) each.add(contentSize * -way);
      }
    },
  };

  let frame = 0;
  let time: number | null = null;
  let elapsed = 0;
  const pause = () => {
    time = null;
    elapsed = 0;
  };
  const update = () => {
    if (!loop) engine.scrollBounds.constrain(engine.dragHandler.pointerDown());
    engine.scrollBody.seek();
  };
  const render = (alpha: number) => {
    const settled = engine.scrollBody.settled() && (loop || !engine.scrollBounds.shouldConstrain());
    if (settled && !engine.dragHandler.pointerDown()) {
      engine.animation.stop();
      emit("settle");
    }
    if (!settled) emit("scroll");
    offsetLocation.set(location.get() * alpha + previousLocation.get() * (1 - alpha));
    if (loop) {
      scrollLooper.loop(engine.scrollBody.direction());
      slideLooper.loop();
    }
    translate.to(offsetLocation.get());
  };
  const animate = (now: number) => {
    if (!frame) return;
    if (!time) {
      time = now;
      update();
      update();
    }
    elapsed += now - time;
    time = now;
    while (elapsed >= 1000 / 60) {
      update();
      elapsed -= 1000 / 60;
    }
    render(elapsed / (1000 / 60));
    if (frame) frame = requestAnimationFrame(animate);
  };
  const animation = {
    start: () => {
      frame ||= requestAnimationFrame(animate);
    },
    stop: () => {
      cancelAnimationFrame(frame);
      pause();
      frame = 0;
    },
    update,
    render,
  };

  const shortcut = (distance: number, way: number): number => {
    if (!loop) return distance;
    const targets = [distance, distance + contentSize, distance - contentSize];
    const matching = way ? targets.filter((each) => sign(each) === way) : targets;
    return matching.length ? matching.reduce((a, b) => (abs(b) < abs(a) ? b : a)) : distance - contentSize * 2;
  };
  const scrollTarget = {
    byIndex: (to: number, way: number): Target => ({ index: to, distance: shortcut((scrollSnaps[to] as number) - target.get(), way) }),
    byDistance: (distance: number, snap: boolean): Target => {
      const to = target.get() + distance;
      const inside = loop ? limit.removeOffset(to) : limit.constrain(to);
      const gapTo = (each: number) => shortcut((scrollSnaps[each] as number) - inside, 0);
      const nearest = scrollSnaps.reduce((best, _, each) => (abs(gapTo(each)) < abs(gapTo(best)) ? each : best), 0);
      return { index: nearest, distance: !snap || (!loop && limit.reachedAny(to)) ? distance : distance + gapTo(nearest) };
    },
    shortcut,
  };

  const scroll = ({ index: to, distance }: Target) => {
    target.add(distance);
    if (distance) {
      if (engine.scrollBody.duration()) engine.animation.start();
      else {
        update();
        render(1);
        update();
      }
    }
    if (to !== index.get()) {
      indexPrevious.set(index.get());
      index.set(to);
      emit("select");
    }
  };
  const scrollTo = {
    distance: (n: number, snap: boolean) => scroll(scrollTarget.byDistance(n, snap)),
    index: (n: number, way: number) => scroll(scrollTarget.byIndex(index.clone().set(n).get(), way)),
  };

  const groups = groupSlides(slideIndexes);
  const kept = groups.slice(firstKept, endKept);
  const slideRegistry =
    scrollSnaps.length === 1
      ? [slideIndexes]
      : !contained || containScroll === "keepSnaps"
        ? groups
        : kept.map((group, each) =>
            !each
              ? slideIndexes.slice(0, last(group) + 1)
              : each === kept.length - 1
                ? slideIndexes.slice(group[0])
                : group,
          );

  const drags = listeners();
  const drops = listeners();
  let first: Pointer | undefined;
  let latest: Pointer | undefined;
  let pressed = false;
  let moving = false;
  let mouse = false;
  let holding = false;
  let blockClick = false;
  let startScroll = 0;
  let startCross = 0;
  const point = (event: Pointer, across = false) => ("touches" in event ? (event.touches[0] as Touch) : event)[vertical !== across ? "clientY" : "clientX"];

  const up = (event: Pointer) => {
    const changed = scrollTarget.byDistance(0, false).index !== index.get();
    const pull = first && latest && event.timeStamp - latest.timeStamp <= 170 ? (point(latest) - point(first)) / (event.timeStamp - first.timeStamp || Infinity) : 0;
    const force = (abs(pull) > 0.1 ? pull : 0) * (dragFree ? (mouse ? 500 : 600) : mouse ? 300 : 400);
    const wanted = direction(force);
    const base = scrollTarget.byDistance(wanted, !dragFree).distance;
    const allowed =
      dragFree || abs(wanted) < larger(50, smaller(225, percent(20)))
        ? base
        : options.skipSnaps && changed
          ? base * 0.5
          : scrollTarget.byIndex(index.add(-sign(wanted)).get(), 0).distance;
    const factor = allowed && abs(force) > abs(allowed) ? abs((abs(force) - abs(allowed)) / force) : 0;
    holding = false;
    pressed = false;
    drops.clear();
    engine.scrollBody.useDuration((dragFree ? 43 : 25) - 10 * factor).useFriction(0.68 + factor / 50);
    scrollTo.distance(allowed, !dragFree);
    mouse = false;
    emit("pointerUp");
  };
  const move = (event: Pointer) => {
    if (!first || !latest || ("touches" in event && event.touches.length > 1)) return up(event);
    const along = abs(point(event) - startScroll);
    if (!holding && !mouse) {
      holding = event.cancelable && along > abs(point(event, true) - startCross);
      if (!holding) return up(event);
    }
    const step = point(event) - point(latest);
    const expired = event.timeStamp - first.timeStamp > 170;
    latest = event;
    if (expired) first = event;
    if (along > options.dragThreshold) blockClick = true;
    engine.scrollBody.useFriction(0.3).useDuration(0.75);
    engine.animation.start();
    target.add(direction(step));
    event.preventDefault();
  };
  const down = (event: Pointer) => {
    mouse = !("touches" in event);
    blockClick = dragFree && mouse && !(event as MouseEvent).buttons && moving;
    moving = abs(target.get() - location.get()) >= 2;
    if (mouse && (event as MouseEvent).button) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((event.target as Element).nodeName)) return;
    pressed = true;
    first = latest = event;
    engine.scrollBody.useFriction(0).useDuration(0);
    target.set(location);
    const node = mouse ? document : root;
    drops
      .add(node, "touchmove", move, { passive: false })
      .add(node, "touchend", up)
      .add(node, "mousemove", move, { passive: false })
      .add(node, "mouseup", up);
    startScroll = point(event);
    startCross = point(event, true);
    emit("pointerDown");
  };
  const dragHandler = {
    init: (api: CarouselApi) => {
      if (!watchDrag) return;
      const allowed = (event: Pointer) => {
        if (watchDrag === true || watchDrag(api, event)) down(event);
      };
      drags
        .add(root, "dragstart", (event: Event) => event.preventDefault(), { passive: false })
        .add(root, "touchmove", () => {}, { passive: false })
        .add(root, "touchend", () => {})
        .add(root, "touchstart", allowed)
        .add(root, "mousedown", allowed)
        .add(root, "touchcancel", up)
        .add(root, "contextmenu", up)
        .add(
          root,
          "click",
          (event: Event) => {
            if (!blockClick) return;
            event.stopPropagation();
            event.preventDefault();
            blockClick = false;
          },
          true,
        );
    },
    destroy: () => {
      drags.clear();
      drops.clear();
    },
    pointerDown: () => pressed,
  };

  const seen = new Map<number, boolean>();
  const slidesInView = {
    get: (inView = true) => slideIndexes.filter((slide) => seen.get(slide) === inView),
  };

  const watchers: { disconnect: () => void }[] = [];

  const engine = {
    animation,
    axis: { scroll: vertical ? "y" : "x", cross: vertical ? "x" : "y", startEdge, endEdge, measureSize, direction },
    containerRect,
    dragHandler,
    eventHandler,
    eventStore,
    index,
    indexPrevious,
    limit,
    location,
    offsetLocation,
    options,
    ownerDocument: document,
    ownerWindow: window,
    percentOfView: { measure: percent },
    previousLocation,
    scrollBody,
    scrollBounds,
    scrollLooper,
    scrollProgress: { get: progress },
    scrollSnapList: scrollSnaps.map(progress),
    scrollSnaps,
    scrollTarget,
    scrollTo,
    slideIndexes,
    slideLooper,
    slideRects,
    slideRegistry,
    slidesInView,
    slidesToScroll: { groupSlides },
    target,
    translate,
    init: (api: CarouselApi) => {
      translate.to(location.get());
      eventStore.add(document, "visibilitychange", () => {
        if (document.hidden) pause();
      });

      const seeing = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) seen.set(slides.indexOf(entry.target as HTMLElement), entry.isIntersecting);
          emit("slidesInView");
        },
        { root: container.parentElement, threshold: options.inViewThreshold },
      );
      for (const slide of slides) seeing.observe(slide);
      watchers.push(seeing);

      if (watchFocus) {
        let tabbed = 0;
        eventStore.add(
          document,
          "keydown",
          (event: KeyboardEvent) => {
            if (event.code === "Tab") tabbed = Date.now();
          },
          false,
        );
        slides.forEach((slide, each) =>
          eventStore.add(
            slide,
            "focus",
            (event: FocusEvent) => {
              if ((watchFocus !== true && !watchFocus(api, event)) || Date.now() - tabbed > 10) return;
              emit("slideFocusStart");
              root.scrollLeft = 0;
              engine.scrollBody.useDuration(0);
              scrollTo.index(
                slideRegistry.findIndex((group) => group.includes(each)),
                0,
              );
              emit("slideFocus");
            },
            { passive: true, capture: true },
          ),
        );
      }

      if (watchResize) {
        const spanOf = (node: HTMLElement) => sizeOf(node) + (node === container ? 0 : start(measure(node)) - start(measure(container)));
        const sizes = new Map([container, ...slides].map((node) => [node, spanOf(node)]));
        const sizing = new ResizeObserver((entries) => {
          if (watchResize !== true && !watchResize(api, entries)) return;
          if ([...sizes].some(([node, span]) => abs(spanOf(node) - span) >= 0.5)) {
            api.reInit();
            emit("resize");
          }
        });
        requestAnimationFrame(() => {
          if (watchers.includes(sizing)) for (const node of sizes.keys()) sizing.observe(node);
        });
        watchers.push(sizing);
      }

      if (watchSlides) {
        const changing = new MutationObserver((mutations) => {
          if (watchSlides !== true && !watchSlides(api, mutations)) return;
          api.reInit();
          emit("slidesChanged");
        });
        changing.observe(container, { childList: true });
        watchers.push(changing);
      }

      slideLooper.loop();
      if (container.offsetParent && slides.length) dragHandler.init(api);
    },
    destroy: () => {
      dragHandler.destroy();
      eventStore.clear();
      translate.clear();
      slideLooper.clear();
      for (const watcher of watchers.splice(0)) watcher.disconnect();
      engine.animation.stop();
    },
  };
  return engine;
};

export function createCarousel(root: HTMLElement, userOptions?: CarouselOptions, userPlugins: CarouselPlugin[] = []): CarouselApi {
  let heard: Record<string, CarouselListener[]> = {};
  const events: CarouselEvents = {
    init: () => {},
    emit: (event) => {
      for (const listener of heard[event] ?? []) listener(api, event);
      return events;
    },
    on: (event, listener) => {
      heard[event] = [...(heard[event] ?? []), listener];
      return events;
    },
    off: (event, listener) => {
      heard[event] = (heard[event] ?? []).filter((each) => each !== listener);
      return events;
    },
    clear: () => void (heard = {}),
  };
  const { emit } = events;
  const media = listeners();
  let destroyed = false;
  let base = defaults;
  let options = defaults;
  let plugins: CarouselPlugin[] = [];
  let active: CarouselPlugin[] = [];
  let container: HTMLElement;
  let slides: HTMLElement[];
  let engine: CarouselEngine;

  const activate = (more?: CarouselOptions, next?: CarouselPlugin[]) => {
    if (destroyed) return;
    base = mergeOptions(base, more);
    options = optionsAtMedia(base);
    plugins = next ?? plugins;
    const { container: ownContainer, slides: ownSlides } = options;
    container = ((typeof ownContainer === "string" ? root.querySelector(ownContainer) : ownContainer) ?? root.children[0]) as HTMLElement;
    slides = [...((typeof ownSlides === "string" ? container.querySelectorAll(ownSlides) : ownSlides) ?? container.children)] as HTMLElement[];
    engine = engineOf(root, container, slides, options, events);
    if (options.loop && !engine.slideLooper.canLoop()) engine = engineOf(root, container, slides, { ...options, loop: false }, events);
    for (const each of [base, ...plugins.map((plugin) => plugin.options)]) {
      for (const query of Object.keys(mediaOf(each))) media.add(matchMedia(query), "change", () => reInit());
    }
    if (!options.active) return;
    engine.init(api);
    active = plugins.filter((plugin) => optionsAtMedia(plugin.options).active !== false);
    for (const plugin of active) plugin.init(api, { mergeOptions, optionsAtMedia });
  };
  const deactivate = () => {
    engine.destroy();
    for (const plugin of active.splice(0)) plugin.destroy();
    media.clear();
  };
  const reInit = (more?: CarouselOptions, next?: CarouselPlugin[]) => {
    const startIndex = engine.index.get();
    deactivate();
    activate({ startIndex, ...more }, next);
    emit("reInit");
  };
  const scrollTo = (index: number, jump?: boolean, way = 0) => {
    if (!options.active || destroyed) return;
    engine.scrollBody.useBaseFriction().useDuration(jump === true ? 0 : options.duration);
    engine.scrollTo.index(index, way);
  };
  const near = (step: number) => engine.index.add(step).get();

  const api: CarouselApi = {
    canScrollNext: () => near(1) !== engine.index.get(),
    canScrollPrev: () => near(-1) !== engine.index.get(),
    containerNode: () => container,
    internalEngine: () => engine,
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      deactivate();
      emit("destroy");
      events.clear();
    },
    on: events.on,
    off: events.off,
    emit,
    plugins: () => Object.fromEntries(plugins.map((plugin) => [plugin.name, plugin])),
    previousScrollSnap: () => engine.indexPrevious.get(),
    reInit,
    rootNode: () => root,
    scrollNext: (jump) => scrollTo(near(1), jump, -1),
    scrollPrev: (jump) => scrollTo(near(-1), jump, 1),
    scrollProgress: () => engine.scrollProgress.get(engine.location.get()),
    scrollSnapList: () => engine.scrollSnapList,
    scrollTo: (index, jump) => scrollTo(index, jump),
    selectedScrollSnap: () => engine.index.get(),
    slideNodes: () => slides,
    slidesInView: () => engine.slidesInView.get(),
    slidesNotInView: () => engine.slidesInView.get(false),
  };
  activate(userOptions, userPlugins);
  setTimeout(() => emit("init"));
  return api;
}

const kept = new WeakMap<HTMLElement, { startIndex: number; plugins: CarouselPlugin[] }>();

export function openCarousel(root: HTMLElement, options: CarouselOptions): CarouselApi {
  const { startIndex = 0, plugins = [] } = kept.get(root) ?? {};
  const api = createCarousel(root, { startIndex, ...options }, plugins);
  api.on("destroy", () => kept.set(root, { startIndex: api.selectedScrollSnap(), plugins: Object.values(api.plugins()) as CarouselPlugin[] }));
  return api;
}
