export type Orientation = "horizontal" | "vertical";
export type Layout = Record<string, number>;
export type SizeUnit = "px" | "%" | "em" | "rem" | "vh" | "vw";
export type LayoutStorage = Pick<Storage, "getItem" | "setItem">;

export interface PanelSize {
  asPercentage: number;
  inPixels: number;
}

export interface PanelConstraints {
  collapsedSize?: number;
  collapsible?: boolean;
  defaultSize?: number | undefined;
  maxSize?: number;
  minSize?: number;
}

export interface GroupApi {
  getLayout(): Layout;
  setLayout(layout: Layout): Layout;
}

export interface PanelApi {
  collapse(): void;
  expand(): void;
  getSize(): PanelSize;
  isCollapsed(): boolean;
  resize(size: number | string): void;
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Point {
  x: number;
  y: number;
}

export interface HitRegion {
  group: Group;
  index: number;
  rect: Rect;
  separator: HTMLElement | undefined;
}

export interface Group {
  element: HTMLElement;
  panels: HTMLElement[];
  separators: HTMLElement[];
  constraints: PanelConstraints[];
  sizes: number[];
  extent: number;
  remembered: Record<string, Layout>;
  expanded: Layout;
  told: Layout | undefined;
  onLayout: (layout: Layout) => void;
}

type Trigger = "imperative-api" | "keyboard" | "mouse-or-touch";
type State = "inactive" | "hover" | "active";

const HORIZONTAL_MIN = 1;
const HORIZONTAL_MAX = 2;
const VERTICAL_MIN = 4;
const VERTICAL_MAX = 8;

export const formatLayoutNumber = (value: number): number => parseFloat(value.toFixed(3));

export const compareLayoutNumbers = (actual: number, expected: number): number => Math.sign(formatLayoutNumber(actual) - formatLayoutNumber(expected));

export const layoutNumbersEqual = (actual: number, expected: number, tolerance = 0): boolean =>
  Math.abs(formatLayoutNumber(actual) - formatLayoutNumber(expected)) <= tolerance;

export const layoutsEqual = (a: Layout, b: Layout): boolean => {
  const ids = Object.keys(a);
  return ids.length === Object.keys(b).length && ids.every((id) => layoutNumbersEqual(a[id]!, b[id]!));
};

const sum = (sizes: number[]) => sizes.reduce((total, size) => total + size, 0);

export function validatePanelSize({ collapsedSize = 0, collapsible, maxSize = 100, minSize = 0 }: PanelConstraints, size: number): number {
  if (compareLayoutNumbers(size, minSize) < 0) size = collapsible && compareLayoutNumbers(size, (collapsedSize + minSize) / 2) < 0 ? collapsedSize : minSize;
  return formatLayoutNumber(Math.min(maxSize, size));
}

export function validatePanelGroupLayout(sizes: number[], constraints: PanelConstraints[]): number[] {
  if (sizes.length !== constraints.length) throw Error(`Invalid ${constraints.length} panel layout: ${sizes.map((size) => `${size}%`).join(", ")}`);
  const total = sum(sizes);
  const wanted = layoutNumbersEqual(total, 100) ? sizes : sizes.map((size) => (100 / total) * size);
  const next = wanted.map((size, index) => validatePanelSize(constraints[index]!, size));
  let rest = sum(wanted.map((size, index) => size - next[index]!));
  for (let index = 0; index < next.length && !layoutNumbersEqual(rest, 0); index++) {
    const size = validatePanelSize(constraints[index]!, next[index]! + rest);
    rest -= size - next[index]!;
    next[index] = size;
  }
  return next;
}

export function adjustLayoutByDelta(delta: number, initial: number[], constraints: PanelConstraints[], [first, second]: [number, number], previous: number[], trigger: Trigger): number[] {
  if (layoutNumbersEqual(delta, 0)) return initial;
  const sign = Math.sign(delta);
  const growing = sign < 0 ? second : first;
  const shrinking = sign < 0 ? first : second;
  let amount = Math.abs(delta);

  if (trigger === "keyboard") {
    for (const index of [growing, shrinking]) {
      const { collapsible, collapsedSize = 0, minSize = 0 } = constraints[index]!;
      const step = minSize - collapsedSize;
      if (collapsible && layoutNumbersEqual(initial[index]!, index === growing ? collapsedSize : minSize) && compareLayoutNumbers(step, amount) > 0) amount = step;
    }
  }

  let room = 0;
  for (let index = growing; index in constraints; index -= sign) room += validatePanelSize(constraints[index]!, 100) - initial[index]!;
  amount = Math.min(amount, Math.abs(room));

  const next = [...initial];
  let applied = 0;
  for (let index = shrinking; index in constraints && compareLayoutNumbers(applied, amount) < 0; index += sign) {
    const size = validatePanelSize(constraints[index]!, initial[index]! - (amount - Math.abs(applied)));
    if (layoutNumbersEqual(initial[index]!, size)) continue;
    applied += initial[index]! - size;
    next[index] = size;
  }
  if (previous.every((size, index) => size === next[index])) return previous;

  let rest = applied;
  for (let index = growing; index in constraints && !layoutNumbersEqual(rest, 0); index -= sign) {
    const size = validatePanelSize(constraints[index]!, next[index]! + rest);
    rest -= size - next[index]!;
    next[index] = size;
  }
  return layoutNumbersEqual(sum(next), 100, 0.1) ? next : previous;
}

export function calculateDefaultLayout(constraints: PanelConstraints[]): number[] {
  const given = constraints.flatMap(({ defaultSize }) => (defaultSize === undefined ? [] : [formatLayoutNumber(defaultSize)]));
  const share = formatLayoutNumber((100 - sum(given)) / (constraints.length - given.length));
  return constraints.map(({ defaultSize }) => (defaultSize === undefined ? share : formatLayoutNumber(defaultSize)));
}

export function calculateSeparatorAriaValues(sizes: number[], constraints: PanelConstraints[], index: number): { valueMax: number; valueMin: number; valueNow: number } {
  const { collapsible, collapsedSize = 0, minSize = 0, maxSize = 100 } = constraints[index]!;
  const valueNow = sizes[index]!;
  const reach = (size: number) => validatePanelGroupLayout(adjustLayoutByDelta(size - valueNow, sizes, constraints, [index, index + 1], sizes, "keyboard"), constraints)[index]!;
  return { valueMax: reach(maxSize), valueMin: reach(collapsible ? collapsedSize : minSize), valueNow };
}

export function parseSizeAndUnit(size: number | string): [number, SizeUnit] {
  if (typeof size === "number") return [size, "px"];
  return [parseFloat(size), (/(px|rem|em|vh|vw)$/.exec(size)?.[1] ?? "%") as SizeUnit];
}

export function sizeStyleToPixels(size: number | string, extent: number, panel: HTMLElement): number {
  const [value, unit] = parseSizeAndUnit(size);
  const font = (element: HTMLElement) => parseFloat(getComputedStyle(element).fontSize);
  if (unit === "%") return (value / 100) * extent;
  if (unit === "rem") return value * font(panel.ownerDocument.body);
  if (unit === "em") return value * font(panel);
  if (unit === "vh") return (value / 100) * innerHeight;
  if (unit === "vw") return (value / 100) * innerWidth;
  return value;
}

export function getCursorStyle(state: State, orientations: Orientation[], flags: number): string | null {
  const across = orientations.includes("horizontal");
  const down = orientations.includes("vertical");
  if (state === "inactive" || !(across || down)) return null;
  if (state === "active" && flags) {
    const vertical = flags & VERTICAL_MIN ? "s" : flags & VERTICAL_MAX ? "n" : "";
    const horizontal = flags & HORIZONTAL_MIN ? "e" : flags & HORIZONTAL_MAX ? "w" : "";
    return `${vertical}${horizontal}-resize`;
  }
  return across && down ? "move" : across ? "ew-resize" : "ns-resize";
}

export const sortByElementOffset = (orientation: Orientation, elements: HTMLElement[]): HTMLElement[] =>
  elements.sort((a, b) => (orientation === "horizontal" ? a.offsetLeft - b.offsetLeft || a.offsetWidth - b.offsetWidth : a.offsetTop - b.offsetTop || a.offsetHeight - b.offsetHeight));

const orientationOf = ({ element }: Pick<Group, "element">) => (element.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal");

const extentOf = (group: Pick<Group, "element">, element: HTMLElement) => (orientationOf(group) === "horizontal" ? element.offsetWidth : element.offsetHeight);

export const calculateAvailableGroupSize = (group: Pick<Group, "element" | "panels">): number => sum(group.panels.map((panel) => extentOf(group, panel)));

export function calculateHitRegions(group: Group): HitRegion[] {
  const orientation = orientationOf(group);
  const regions: HitRegion[] = [];
  let last: HTMLElement | undefined;
  let separator: HTMLElement | undefined;
  for (const child of sortByElementOffset(orientation, [...group.element.children] as HTMLElement[])) {
    if (group.separators.includes(child)) {
      separator = child;
      continue;
    }
    const isPanel = group.panels.includes(child);
    if (isPanel && last) {
      const before = last.getBoundingClientRect();
      const { left, top, right, bottom } = child.getBoundingClientRect();
      const rect = orientation === "horizontal" ? { left: before.right, top, right: left, bottom } : { left, top: before.bottom, right, bottom: top };
      regions.push({ group, index: group.panels.indexOf(last), rect, separator });
    }
    last = isPanel ? child : undefined;
    separator = undefined;
  }
  return regions;
}

export const getDistanceBetweenPointAndRect = ({ x, y }: Point, { left, top, right, bottom }: Rect): Point => ({
  x: x >= left && x <= right ? 0 : Math.min(Math.abs(x - left), Math.abs(x - right)),
  y: y >= top && y <= bottom ? 0 : Math.min(Math.abs(y - top), Math.abs(y - bottom)),
});

const groups = new Map<HTMLElement, Group>();
let coarse: boolean | undefined;
let sheet: CSSStyleSheet | undefined;
let cursor: string | null = null;
let pointed: Element[] = [];
let flags = 0;
let state: State = "inactive";
let regions: HitRegion[] = [];
let start: Point = { x: 0, y: 0 };
let initial = new Map<Group, number[]>();

export function findMatchingHitRegions({ clientX: x, clientY: y }: Pick<PointerEvent, "clientX" | "clientY">): HitRegion[] {
  coarse ??= matchMedia("(pointer:coarse)").matches;
  const reach = coarse ? 10 : 5;
  return [...groups.values()].flatMap((group) => {
    if (group.element.hasAttribute("data-disabled") || !calculateAvailableGroupSize(group)) return [];
    const axis = orientationOf(group) === "horizontal" ? "x" : "y";
    let nearest: HitRegion | undefined;
    let distance: Point = { x: Infinity, y: Infinity };
    for (const region of calculateHitRegions(group)) {
      const next = getDistanceBetweenPointAndRect({ x, y }, region.rect);
      if (next[axis] <= distance[axis]) [nearest, distance] = [region, next];
    }
    return nearest && distance.x <= reach && distance.y <= reach ? [nearest] : [];
  });
}

const set = (element: HTMLElement, name: string, value: string | number) => {
  if (element.getAttribute(name) !== `${value}`) element.setAttribute(name, `${value}`);
};

const toLayout = ({ panels }: Group, sizes: number[]): Layout => Object.fromEntries(panels.map(({ id }, index) => [id, sizes[index]!]));

const keyOf = ({ panels }: Group) =>
  panels
    .map(({ id }) => id)
    .sort()
    .join();

function measure(group: Group) {
  const extent = (group.extent = getComputedStyle(group.element).display === "flex" ? calculateAvailableGroupSize(group) : 0);
  group.constraints = group.panels.map((panel) => {
    const read = (name: string) => {
      const size = panel.dataset[name];
      if (size === undefined) return undefined;
      const [value, unit] = parseSizeAndUnit(size);
      if (unit === "%") return formatLayoutNumber(value);
      return extent ? formatLayoutNumber((sizeStyleToPixels(size, extent, panel) / extent) * 100) : undefined;
    };
    return { collapsedSize: read("collapsedSize") ?? 0, collapsible: "collapsedSize" in panel.dataset, defaultSize: read("defaultSize"), maxSize: read("maxSize") ?? 100, minSize: read("minSize") ?? 0 };
  });
}

function show(group: Group, sizes: number[]) {
  const links = calculateHitRegions(group);
  group.sizes = sizes;
  group.panels.forEach((panel, index) => {
    panel.style.flex = `${sizes[index]} 1 0px`;
  });
  for (const { separator, index } of links) {
    if (!separator) continue;
    const { valueMax, valueMin, valueNow } = calculateSeparatorAriaValues(sizes, group.constraints, index);
    set(separator, "aria-controls", group.panels[index]!.id);
    set(separator, "aria-valuemax", valueMax);
    set(separator, "aria-valuemin", valueMin);
    set(separator, "aria-valuenow", valueNow);
  }
  if (!group.extent) return;
  const layout = toLayout(group, sizes);
  if (group.told && layoutsEqual(group.told, layout)) return;
  group.told = layout;
  group.onLayout(layout);
}

function change(group: Group, sizes: number[]) {
  if (sizes.every((size, index) => layoutNumbersEqual(size, group.sizes[index]!))) return false;
  group.constraints.forEach(({ collapsible, collapsedSize = 0 }, index) => {
    const before = group.sizes[index]!;
    if (collapsible && layoutNumbersEqual(sizes[index]!, collapsedSize) && !layoutNumbersEqual(before, collapsedSize)) group.expanded[group.panels[index]!.id] = before;
  });
  group.remembered[keyOf(group)] = toLayout(group, sizes);
  show(group, sizes);
  return true;
}

function move(group: Group, delta: number, index: number, trigger: Trigger) {
  if (!(index in group.panels && index + 1 in group.panels)) return;
  change(group, validatePanelGroupLayout(adjustLayoutByDelta(delta, group.sizes, group.constraints, [index, index + 1], group.sizes, trigger), group.constraints));
}

function unique(kind: string, elements: HTMLElement[]) {
  const seen = new Set<string>();
  for (const { id } of elements) {
    if (seen.has(id)) throw Error(`${kind} ids must be unique; id "${id}" was used more than once`);
    seen.add(id);
  }
}

function read(group: Group, defaultLayout: Layout | null) {
  const orientation = orientationOf(group);
  const children = sortByElementOffset(orientation, [...group.element.children] as HTMLElement[]);
  group.panels = children.filter((child) => child.hasAttribute("data-panel"));
  group.separators = children.filter((child) => child.hasAttribute("data-separator"));
  if (group.separators.length > 0 && group.separators.length >= group.panels.length) throw Error("Invalid Group configuration; too many Separator components");
  unique("Panel", group.panels);
  unique("Separator", group.separators);
  for (const separator of group.separators) set(separator, "aria-orientation", orientation === "horizontal" ? "vertical" : "horizontal");
  measure(group);
  const fits = (layout: Layout | null | undefined) => layout && Object.keys(layout).length === group.panels.length && group.panels.every(({ id }) => id in layout) && group.panels.map(({ id }) => layout[id]!);
  const sizes = validatePanelGroupLayout(fits(group.remembered[keyOf(group)]) || fits(defaultLayout) || calculateDefaultLayout(group.constraints), group.constraints);
  if (group.extent) group.remembered[keyOf(group)] = toLayout(group, sizes);
  show(group, sizes);
}

function paint(target?: EventTarget | null) {
  for (const group of groups.values()) {
    const own = regions.filter((region) => region.group === group);
    group.element.toggleAttribute("data-resizing", own.length > 0);
    for (const separator of group.separators) set(separator, "data-separator", own.some((region) => region.separator === separator) ? state : "inactive");
  }
  const next = getCursorStyle(
    state,
    regions.flatMap(({ group }) => (group.element.hasAttribute("data-no-cursor") ? [] : [orientationOf(group)])),
    flags,
  );
  const under = next ? [target, ...regions.map(({ group }) => group.element)].filter((element) => element instanceof Element) : [];
  for (const element of [...pointed, ...under]) element.toggleAttribute("data-resize-cursor", under.includes(element));
  pointed = under;
  if (next === cursor) return;
  cursor = next;
  if (!sheet) document.adoptedStyleSheets.push((sheet = new CSSStyleSheet()));
  sheet.replaceSync(next ? `[data-resize-cursor]{cursor:${next}!important}` : "");
}

const find = (event: PointerEvent) =>
  (event.target as Partial<Element>).closest?.("[data-group],dialog,[popover]")?.hasAttribute("data-group") ? findMatchingHitRegions(event) : [];

function rest() {
  state = "inactive";
  regions = [];
  flags = 0;
  paint();
}

function onPointerDown(event: PointerEvent) {
  if (event.defaultPrevented || event.button) return;
  regions = find(event);
  state = "active";
  start = { x: event.clientX, y: event.clientY };
  initial = new Map(regions.map(({ group }) => [group, group.sizes]));
  if (regions.length > 0) event.preventDefault();
  paint(event.target);
}

function onPointerMove(event: PointerEvent) {
  if (event.defaultPrevented) return;
  if (state !== "active") {
    regions = find(event);
    state = regions.length > 0 ? "hover" : "inactive";
    return paint(event.target);
  }
  if (event.type !== "pointerleave" && event.buttons === 0) return rest();
  flags = 0;
  for (const { group, index } of regions) {
    const sizes = initial.get(group)!;
    if (sizes.length !== group.sizes.length) continue;
    const across = orientationOf(group) === "horizontal";
    const delta = across ? ((event.clientX - start.x) / group.element.offsetWidth) * 100 : ((event.clientY - start.y) / group.element.offsetHeight) * 100;
    const next = adjustLayoutByDelta(delta, sizes, group.constraints, [index, index + 1], group.sizes, "mouse-or-touch");
    if (!change(group, next) && delta) flags |= across ? (delta < 0 ? HORIZONTAL_MIN : HORIZONTAL_MAX) : delta < 0 ? VERTICAL_MIN : VERTICAL_MAX;
  }
  paint(event.target);
}

function onPointerUp(event: PointerEvent) {
  if (!event.defaultPrevented && state === "active") rest();
}

const listeners = [
  ["pointerdown", onPointerDown],
  ["pointerleave", onPointerMove],
  ["pointermove", onPointerMove],
  ["pointerup", onPointerUp],
  ["pointercancel", onPointerUp],
] as const;

const arrows: Record<string, [Orientation, number]> = { ArrowUp: ["vertical", -5], ArrowDown: ["vertical", 5], ArrowLeft: ["horizontal", -5], ArrowRight: ["horizontal", 5] };

function onKeyDown(group: Group, event: KeyboardEvent) {
  const { key } = event;
  const separator = group.separators.find((element) => element.contains(event.target as Node));
  if (!separator || event.defaultPrevented || group.element.hasAttribute("data-disabled") || !/^(Arrow(Up|Down|Left|Right)|Home|End|Enter|F6)$/.test(key)) return;
  event.preventDefault();
  if (key === "F6") {
    const count = group.separators.length;
    return group.separators[(group.separators.indexOf(separator) + (event.shiftKey ? count - 1 : 1)) % count]!.focus();
  }
  const index = calculateHitRegions(group).find((region) => region.separator === separator)?.index;
  if (index === undefined) return;
  const arrow = arrows[key];
  let delta = key === "Home" ? -100 : 100;
  if (arrow) {
    if (arrow[0] !== orientationOf(group)) return;
    delta = arrow[1];
  } else if (key === "Enter") {
    const { collapsible, collapsedSize = 0, minSize = 0 } = group.constraints[index]!;
    if (!collapsible) return;
    const size = group.sizes[index]!;
    delta = (layoutNumbersEqual(size, collapsedSize) ? (group.expanded[group.panels[index]!.id] ?? minSize) : collapsedSize) - size;
  }
  move(group, delta, index, "keyboard");
}

export function openGroup(element: HTMLElement, defaultLayout: Layout | null, onLayout: (layout: Layout) => void): () => void {
  const group: Group = { element, panels: [], separators: [], constraints: [], sizes: [], extent: 0, remembered: {}, expanded: {}, told: undefined, onLayout };

  const resizes = new ResizeObserver((entries) => {
    for (const { target, borderBoxSize } of entries) {
      if (!group.extent) read(group, defaultLayout);
      else if (target === element && calculateAvailableGroupSize(group)) {
        measure(group);
        change(group, validatePanelGroupLayout(group.sizes, group.constraints));
      }
      if (target !== element) {
        const inPixels = borderBoxSize[0]![orientationOf(group) === "horizontal" ? "inlineSize" : "blockSize"];
        const extent = calculateAvailableGroupSize(group);
        const detail: PanelSize = { asPercentage: extent && formatLayoutNumber((inPixels / extent) * 100), inPixels };
        target.dispatchEvent(new CustomEvent("panelresize", { detail }));
      }
    }
  });

  const refresh = () => {
    const before = group.panels;
    read(group, defaultLayout);
    for (const panel of before) if (!group.panels.includes(panel)) resizes.unobserve(panel);
    for (const panel of group.panels) {
      if (before.includes(panel)) continue;
      resizes.observe(panel);
      mutations.observe(panel, { attributeFilter: ["id", "data-default-size", "data-min-size", "data-max-size", "data-collapsed-size"] });
    }
  };

  const mutations = new MutationObserver(refresh);
  const press = (event: KeyboardEvent) => onKeyDown(group, event);

  groups.set(element, group);
  try {
    refresh();
  } catch (error) {
    groups.delete(element);
    resizes.disconnect();
    mutations.disconnect();
    throw error;
  }
  resizes.observe(element);
  mutations.observe(element, { childList: true, attributeFilter: ["aria-orientation", "dir"] });
  element.addEventListener("keydown", press);
  for (const [name, listener] of listeners) addEventListener(name, listener);

  return () => {
    groups.delete(element);
    resizes.disconnect();
    mutations.disconnect();
    element.removeEventListener("keydown", press);
    if (regions.some((region) => region.group === group)) rest();
    if (groups.size === 0) for (const [name, listener] of listeners) removeEventListener(name, listener);
  };
}

const byId = (target: HTMLElement | string) => {
  const element = typeof target === "string" ? document.getElementById(target) : target;
  if (!element) throw Error(`Element ${target} not found`);
  return element;
};

const mounted = (element: HTMLElement | null) => {
  const group = element && groups.get(element);
  if (!group) throw Error(`Group ${element?.id} not found`);
  return group;
};

export function groupApi(target: HTMLElement | string): GroupApi {
  return {
    getLayout() {
      const group = mounted(byId(target));
      return toLayout(group, group.sizes);
    },
    setLayout(layout) {
      const group = mounted(byId(target));
      const ids = Object.keys(layout);
      const known = ids.length === group.panels.length && group.panels.every(({ id }) => id in layout);
      if (!known) throw Error(`Invalid ${group.panels.length} panel layout: ${ids.map((id) => `${id} ${layout[id]}%`).join(", ")}`);
      const sizes = validatePanelGroupLayout(
        group.panels.map(({ id }) => layout[id]!),
        group.constraints,
      );
      change(group, sizes);
      return toLayout(group, sizes);
    },
  };
}

export function panelApi(target: HTMLElement | string): PanelApi {
  const where = () => {
    const element = byId(target);
    const group = mounted(element.parentElement);
    const index = group.panels.indexOf(element);
    if (index < 0) throw Error(`Layout not found for Panel ${element.id}`);
    const { collapsible = false, collapsedSize = 0, minSize = 0 } = group.constraints[index]!;
    const size = group.sizes[index]!;
    return { element, group, index, collapsible, collapsedSize, minSize, size, collapsed: collapsible && layoutNumbersEqual(size, collapsedSize) };
  };
  const resize = (next: number) => {
    const { group, index, size } = where();
    const last = index === group.panels.length - 1;
    move(group, last ? size - next : next - size, last ? index - 1 : index, "imperative-api");
  };
  return {
    collapse() {
      const { collapsible, collapsed, collapsedSize } = where();
      if (collapsible && !collapsed) resize(collapsedSize);
    },
    expand() {
      const { element, group, collapsed, minSize } = where();
      if (collapsed) resize(group.expanded[element.id] ?? minSize);
    },
    getSize() {
      const { element, group, size } = where();
      return { asPercentage: size, inPixels: extentOf(group, element) };
    },
    isCollapsed: () => where().collapsed,
    resize(size) {
      const { element, group } = where();
      const extent = calculateAvailableGroupSize(group);
      const [value, unit] = parseSizeAndUnit(size);
      if (unit === "%") resize(value);
      else if (extent) resize(formatLayoutNumber((sizeStyleToPixels(size, extent, element) / extent) * 100));
    },
  };
}

const storageKey = (id: string) => `react-resizable-panels:${id}`;

export function loadLayout(id: string, storage: LayoutStorage): Layout | undefined {
  try {
    return JSON.parse(storage.getItem(storageKey(id)) ?? "null") ?? undefined;
  } catch (error) {
    console.error(error);
  }
}

export function saveLayout(id: string, layout: Layout, storage: LayoutStorage): void {
  try {
    storage.setItem(storageKey(id), JSON.stringify(layout));
  } catch (error) {
    console.error(error);
  }
}
