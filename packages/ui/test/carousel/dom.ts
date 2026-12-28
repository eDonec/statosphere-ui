interface Offset {
  offsetLeft: number;
  offsetTop: number;
  offsetWidth: number;
  offsetHeight: number;
}

export interface Dimensions {
  containerOffset?: Offset;
  slideOffsets: Offset[];
  endMargin: { property: "marginLeft" | "marginRight" | "marginTop" | "marginBottom"; value: number };
}

let matching: string[] = [];

export const setMatchingMediaQuery = (queries: string | string[]) => void (matching = [queries].flat());
export const resetMatchingMediaQuery = () => void (matching = []);

class FakeElement extends EventTarget {
  children: FakeElement[] = [];
  style: Record<string, string> = { transform: "" };
  offsetParent = null;
  parentElement: FakeElement | null = null;
  offsetLeft = 0;
  offsetTop = 0;
  offsetWidth = 0;
  offsetHeight = 0;

  getAttribute() {
    return Object.values(this.style).join("");
  }

  removeAttribute() {}
}

class Watcher {
  observe() {}
  disconnect() {}
}

Object.assign(globalThis, {
  window: globalThis,
  document: new EventTarget(),
  IntersectionObserver: Watcher,
  MutationObserver: Watcher,
  ResizeObserver: Watcher,
  matchMedia: (query: string) => Object.assign(new EventTarget(), { matches: matching.includes(query) }),
  requestAnimationFrame: (run: (now: number) => void) => setTimeout(() => run(performance.now()), 16),
  cancelAnimationFrame: clearTimeout,
  getComputedStyle: ({ style }: FakeElement) => ({
    getPropertyValue: (name: string) => style[name.replace(/-(\w)/, (_, letter: string) => letter.toUpperCase())] ?? "0px",
  }),
});

const append = (parent: FakeElement, child: FakeElement) => {
  child.parentElement = parent;
  parent.children.push(child);
};

export function mockTestElementDimensions({ containerOffset, slideOffsets, endMargin }: Dimensions, root: HTMLElement) {
  if (!containerOffset) return;
  const node = root as unknown as FakeElement;
  const container = node.children[0] as FakeElement;
  container.children = [];
  Object.assign(node, containerOffset);
  Object.assign(container, containerOffset);
  for (const offset of slideOffsets) append(container, Object.assign(new FakeElement(), offset));
  const end = container.children.at(-1);
  if (end) end.style[endMargin.property] = `${endMargin.value}px`;
}

export function mockTestElements(dimensions: Dimensions): HTMLElement {
  const root = new FakeElement();
  if (dimensions.containerOffset) append(root, new FakeElement());
  const element = root as unknown as HTMLElement;
  mockTestElementDimensions(dimensions, element);
  return element;
}
