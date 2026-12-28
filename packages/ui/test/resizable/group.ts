import { afterEach } from "node:test";
import { type Group, type HitRegion, type Layout, openGroup, type Orientation } from "../../src/lib/resizable.ts";
import { FakeElement, FakeRect } from "./dom.ts";

export interface Sizes {
  collapsedSize?: number | string | undefined;
  collapsible?: boolean | undefined;
  defaultSize?: number | string | undefined;
  maxSize?: number | string | undefined;
  minSize?: number | string | undefined;
}

export type MockGroup = Group & {
  addHTMLElement: (bounds: FakeRect) => void;
  addPanel: (bounds: FakeRect, id?: string, sizes?: Sizes) => void;
  addSeparator: (bounds: FakeRect, id?: string) => void;
};

let count = 0;
let open: (() => void)[] = [];

afterEach(() => {
  for (const close of open) close();
  open = [];
  count = 0;
});

const text = (size: number | string) => (typeof size === "number" ? `${size}px` : size);

export function mockGroup(bounds: FakeRect, orientation: Orientation = "horizontal", id = `group-${++count}`): MockGroup {
  const element = new FakeElement(bounds);
  element.setAttribute("id", id);
  element.setAttribute("data-group", "");
  element.setAttribute("aria-orientation", orientation);
  const panels: FakeElement[] = [];
  const separators: FakeElement[] = [];

  const add = ({ x, y, width, height }: FakeRect, attributes: Record<string, string> = {}) => {
    const child = new FakeElement(new FakeRect(bounds.x + x, bounds.y + y, width, height));
    for (const [name, value] of Object.entries(attributes)) child.setAttribute(name, value);
    element.append(child);
    return child;
  };

  return {
    element: element as unknown as HTMLElement,
    panels: panels as unknown as HTMLElement[],
    separators: separators as unknown as HTMLElement[],
    constraints: [],
    sizes: [],
    extent: 0,
    remembered: {},
    expanded: {},
    told: undefined,
    onLayout() {},
    addHTMLElement(rect) {
      add(rect);
    },
    addPanel(rect, name = `${panels.length + 1}`, { collapsedSize = 0, collapsible, defaultSize, maxSize, minSize } = {}) {
      panels.push(
        add(rect, {
          id: `${id}-${name}`,
          "data-panel": "",
          ...(collapsible ? { "data-collapsed-size": text(collapsedSize) } : {}),
          ...(defaultSize === undefined ? {} : { "data-default-size": text(defaultSize) }),
          ...(maxSize === undefined ? {} : { "data-max-size": text(maxSize) }),
          ...(minSize === undefined ? {} : { "data-min-size": text(minSize) }),
        }),
      );
    },
    addSeparator(rect, name = `${separators.length + 1}`) {
      separators.push(add(rect, { id: `${id}-${name}`, "data-separator": "" }));
    },
  };
}

export function mountGroup(group: MockGroup, onLayout: (layout: Layout) => void = () => {}): void {
  open.push(openGroup(group.element, null, onLayout));
}

export const describeRegions = (regions: HitRegion[]) =>
  regions.map(({ group, index, rect, separator }) => ({
    panels: [group.panels[index]!.id, group.panels[index + 1]!.id],
    rect: `${rect.left},${rect.top} ${rect.right - rect.left} x ${rect.bottom - rect.top}`,
    ...(separator ? { separator: separator.id } : {}),
  }));
