import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Layout, openGroup, type Orientation, type PanelSize } from "../lib/resizable";

export { type GroupApi, groupApi, type Layout, type LayoutStorage, loadLayout, type PanelApi, panelApi, type PanelSize, saveLayout } from "../lib/resizable";

declare global {
  namespace JSX {
    interface HandlerEvents {
      onPanelResize: CustomEvent<PanelSize>;
    }
  }
}

const ResizableGroup = $context<{ orientation: Orientation; layout: Layout | null } | null>(null);

const inside = <T,>(group: T | null): T => {
  if (!group) throw Error("Group Context not found; did you render a Panel or Separator outside of a Group?");
  return group;
};

const text = (size: number | string) => (typeof size === "number" ? `${size}px` : /\d$/.test(size) ? `${size}%` : size);

export type ResizablePanelGroupProps = Omit<Props<"div">, "id"> & {
  id?: string;
  defaultLayout?: Layout | null;
  disableCursor?: boolean;
  disabled?: boolean;
  orientation?: Orientation;
  onDefaultLayout?: () => Layout | undefined;
  onLayoutChange?: (layout: Layout) => void;
};

export function ResizablePanelGroup({
  class: look,
  defaultLayout = null,
  disableCursor = false,
  disabled = false,
  orientation = "horizontal",
  onDefaultLayout,
  onLayoutChange,
  id: given,
  children,
  ...props
}: ResizablePanelGroupProps) {
  const own = $id();
  const id = given ?? own;
  const root = $ref<HTMLDivElement>();

  $effect(() => openGroup(root, onDefaultLayout?.() ?? defaultLayout, (layout) => onLayoutChange?.(layout)));

  return (
    <div
      id={id}
      data-group
      data-testid={id}
      data-slot="resizable-panel-group"
      class={cn("cn-resizable-panel-group flex! h-full w-full flex-row! flex-nowrap! aria-[orientation=vertical]:flex-col!", look)}
      {...props}
      ref={root}
      aria-orientation={orientation}
      data-disabled={disabled}
      data-no-cursor={disableCursor}
    >
      <ResizableGroup.Provider value={{ orientation, layout: defaultLayout }}>{children}</ResizableGroup.Provider>
    </div>
  );
}

export type ResizablePanelProps = Omit<Props<"div">, "id" | "onResize"> & {
  id?: string;
  collapsedSize?: number | string;
  collapsible?: boolean;
  defaultSize?: number | string;
  maxSize?: number | string;
  minSize?: number | string;
  onResize?: (size: PanelSize, id: string) => void;
};

export function ResizablePanel({ class: look, style, collapsedSize = 0, collapsible = false, defaultSize, maxSize = "100%", minSize = "0%", onResize, id: given, children, ...props }: ResizablePanelProps) {
  const own = $id();
  const id = given ?? own;
  const group = $use(ResizableGroup);
  const saved = inside(group).layout?.[id];
  return (
    <div
      id={id}
      data-panel
      data-testid={id}
      data-slot="resizable-panel"
      class="overflow-hidden in-data-resizing:pointer-events-none"
      style={{ flex: saved !== undefined ? `${saved} 1 0px` : defaultSize === undefined ? "9999 1 0px" : `1 1 ${text(defaultSize)}` }}
      {...props}
      data-default-size={defaultSize === undefined ? undefined : text(defaultSize)}
      data-min-size={text(minSize)}
      data-max-size={text(maxSize)}
      data-collapsed-size={collapsible ? text(collapsedSize) : undefined}
      onPanelResize={(event) => onResize?.(event.detail, id)}
    >
      <div class={cn("size-full", look)} style={style}>
        {children}
      </div>
    </div>
  );
}

export type ResizableHandleProps = Omit<Props<"div">, "id"> & { id?: string; withHandle?: boolean };

export function ResizableHandle({ withHandle = false, class: look, id: given, children, ...props }: ResizableHandleProps) {
  const own = $id();
  const id = given ?? own;
  const group = $use(ResizableGroup);
  const { orientation } = inside(group);
  return (
    <div
      id={id}
      role="separator"
      tabindex={0}
      aria-orientation={orientation === "horizontal" ? "vertical" : "horizontal"}
      data-testid={id}
      data-slot="resizable-handle"
      class={cn(
        "cn-resizable-handle relative flex w-px shrink-0! grow-0! touch-none items-center justify-center bg-border ring-offset-background after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90",
        look,
      )}
      {...props}
      data-separator="inactive"
    >
      {withHandle && <div class="cn-resizable-handle-icon z-10 flex shrink-0" />}
      {children}
    </div>
  );
}
