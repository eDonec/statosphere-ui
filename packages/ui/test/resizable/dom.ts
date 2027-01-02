export class FakeRect {
  x: number;
  y: number;
  width: number;
  height: number;

  constructor(x = 0, y = 0, width = 0, height = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  get left() {
    return Math.min(this.x, this.x + this.width);
  }

  get right() {
    return Math.max(this.x, this.x + this.width);
  }

  get top() {
    return Math.min(this.y, this.y + this.height);
  }

  get bottom() {
    return Math.max(this.y, this.y + this.height);
  }
}

export class FakeElement extends EventTarget {
  children: FakeElement[] = [];
  parentElement: FakeElement | null = null;
  attributes = new Map<string, string>();
  dataset: Record<string, string> = {};
  style: Record<string, string> = {};
  rect: FakeRect;

  constructor(rect = new FakeRect()) {
    super();
    this.rect = rect;
  }

  get id() {
    return this.getAttribute("id") ?? "";
  }

  get ownerDocument() {
    return { body: this };
  }

  get offsetLeft() {
    return this.rect.left;
  }

  get offsetTop() {
    return this.rect.top;
  }

  get offsetWidth() {
    return this.rect.width;
  }

  get offsetHeight() {
    return this.rect.height;
  }

  getBoundingClientRect() {
    return this.rect;
  }

  getAttribute(name: string) {
    return this.attributes.get(name) ?? null;
  }

  setAttribute(name: string, value: string) {
    this.attributes.set(name, String(value));
    if (name.startsWith("data-")) this.dataset[name.slice(5).replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())] = String(value);
  }

  hasAttribute(name: string) {
    return this.attributes.has(name);
  }

  append(child: FakeElement) {
    child.parentElement = this;
    this.children.push(child);
  }
}

class Watcher {
  observe() {}
  unobserve() {}
  disconnect() {}
}

let fontSize = 16;

export const setFontSize = (size: number) => void (fontSize = size);

Object.assign(globalThis, {
  addEventListener() {},
  removeEventListener() {},
  ResizeObserver: Watcher,
  MutationObserver: Watcher,
  matchMedia: () => ({ matches: false }),
  getComputedStyle: () => ({ display: "flex", fontSize: `${fontSize}px` }),
});
