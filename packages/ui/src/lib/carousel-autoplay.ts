import type { CarouselApi, CarouselPlugin } from "./carousel";

export interface AutoplaySettings {
  active: boolean;
  breakpoints: Record<string, Omit<AutoplayOptions, "breakpoints">>;
  delay: number | ((snaps: number[], api: CarouselApi) => number[]);
  jump: boolean;
  playOnInit: boolean;
  stopOnFocusIn: boolean;
  stopOnInteraction: boolean;
  stopOnMouseEnter: boolean;
  stopOnLastSnap: boolean;
  rootNode: null | ((root: HTMLElement) => HTMLElement | null);
}

export type AutoplayOptions = Partial<AutoplaySettings>;

export interface Autoplay extends CarouselPlugin {
  play: (jump?: boolean) => void;
  stop: () => void;
  reset: () => void;
  isPlaying: () => boolean;
  timeUntilNext: () => number | null;
}

declare module "./carousel" {
  interface CarouselPlugins {
    autoplay?: Autoplay;
  }
}

const defaults: AutoplaySettings = {
  active: true,
  breakpoints: {},
  delay: 4000,
  jump: false,
  playOnInit: true,
  stopOnFocusIn: true,
  stopOnInteraction: true,
  stopOnMouseEnter: false,
  stopOnLastSnap: false,
  rootNode: null,
};

export function autoplay(own: AutoplayOptions = {}): Autoplay {
  let api: CarouselApi;
  let options = defaults;
  let delays: number[] = [];
  let timer = 0;
  let since: number | null = null;
  let live = false;
  let playing = false;
  let over = false;
  let resume = false;
  let jump = false;

  const start = () => {
    if (!live) return;
    if (document.visibilityState === "hidden") {
      resume = true;
      return;
    }
    if (!playing) api.emit("autoplay:play");
    clearTimeout(timer);
    timer = window.setTimeout(next, delays[api.selectedScrollSnap()]);
    since = Date.now();
    api.emit("autoplay:timerset");
    playing = true;
  };
  const halt = () => {
    if (!live) return;
    if (playing) api.emit("autoplay:stop");
    clearTimeout(timer);
    since = null;
    api.emit("autoplay:timerstopped");
    playing = false;
  };
  const next = () => {
    const kill = options.stopOnLastSnap && api.internalEngine().index.add(1).get() === api.scrollSnapList().length - 1;
    if (api.canScrollNext()) api.scrollNext(jump);
    else api.scrollTo(0, jump);
    api.emit("autoplay:select");
    if (kill) halt();
    else start();
  };
  const down = () => {
    if (!over) halt();
  };
  const up = () => {
    if (!over) start();
  };

  return {
    name: "autoplay",
    options: own,
    init: (carousel, { mergeOptions, optionsAtMedia }) => {
      api = carousel;
      options = optionsAtMedia(mergeOptions(defaults, own));
      const snaps = api.scrollSnapList();
      if (snaps.length <= 1) return;
      const { delay, rootNode, stopOnFocusIn, stopOnInteraction, stopOnMouseEnter } = options;
      const { eventStore, options: settings } = api.internalEngine();
      const root = rootNode?.(api.rootNode()) ?? api.rootNode();
      jump = options.jump;
      live = true;
      delays = typeof delay === "number" ? snaps.map(() => delay) : delay(snaps, api);
      eventStore.add(document, "visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          resume = playing;
          halt();
        } else if (resume) start();
      });
      if (settings.watchDrag) {
        api.on("pointerDown", down);
        if (!stopOnInteraction) api.on("pointerUp", up);
      }
      if (stopOnMouseEnter) {
        eventStore.add(root, "mouseenter", () => {
          over = true;
          halt();
        });
        if (!stopOnInteraction) {
          eventStore.add(root, "mouseleave", () => {
            over = false;
            start();
          });
        }
      }
      if (stopOnFocusIn) {
        api.on("slideFocusStart", halt);
        if (!stopOnInteraction) eventStore.add(api.containerNode(), "focusout", start);
      }
      if (options.playOnInit) start();
    },
    destroy: () => {
      api.off("pointerDown", down).off("pointerUp", up).off("slideFocusStart", halt);
      halt();
      live = false;
    },
    play: (override) => {
      jump = override ?? jump;
      start();
    },
    stop: () => {
      if (playing) halt();
    },
    reset: () => {
      if (playing) start();
    },
    isPlaying: () => playing,
    timeUntilNext: () => (since === null ? null : (delays[api.selectedScrollSnap()] as number) - (Date.now() - since)),
  };
}
