import keys from "../behaviours/tabs.client";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";
import { type VariantProps, variants } from "../lib/variants";

type Value = string | number;
type Orientation = "horizontal" | "vertical";

declare global {
  namespace JSX {
    interface HandlerEvents {
      onTabsFall: CustomEvent<string>;
    }
  }
}

const TabsContext = $context<{ picked: Value | null | undefined }>();
const TabsRoot = $context<{ id: string; orientation: Orientation; first: { value?: Value }; free: boolean; wants: boolean }>();

function claim(first: { value?: Value }, value: Value, disabled: boolean): boolean {
  if (!disabled && typeof document === "undefined") first.value ??= value;
  return first.value === value;
}

const idOf = (id: string, part: "tab" | "panel", value: Value): string => `${id}-${part}-${encodeURIComponent(value)}`;

export type TabsProps = Props<"div"> & {
  orientation?: Orientation;
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null, event: Event) => void;
};

export function Tabs({ class: look, orientation = "horizontal", value, defaultValue, onValueChange, onClick, children, ...props }: TabsProps) {
  const id = $id();
  let own = $state(defaultValue);
  let free = $state(value === undefined);
  let wants = $state(defaultValue !== null);
  const picked = $derived(value === undefined ? own : value);
  const choose = (next: string, event: Event) => {
    const asked: Value | null = JSON.parse(next);
    onValueChange?.(asked, event);
    if (!event.defaultPrevented) own = asked;
  };
  return (
    <div
      data-slot="tabs"
      data-orientation={orientation}
      class={cn("cn-tabs group/tabs flex data-horizontal:flex-col", look)}
      {...props}
      data-activation-direction="none"
      onClick={(event) => {
        onClick?.(event);
        const tab = (event.target as Element).closest<HTMLElement>("[role=tab]:not([aria-disabled],[aria-selected=true])");
        if (tab && !event.defaultPrevented && tab.closest("[data-activation-direction]") === event.currentTarget) choose(tab.dataset.value!, event);
      }}
      onTabsFall={(event) => choose(event.detail, event)}
    >
      <TabsRoot.Provider value={{ id, orientation, first: {}, free, wants }}>
        <TabsContext.Provider value={{ picked }}>{children}</TabsContext.Provider>
      </TabsRoot.Provider>
    </div>
  );
}

const looks = {
  variant: {
    default: "cn-tabs-list-variant-default bg-muted",
    line: "cn-tabs-list-variant-line gap-1 bg-transparent",
  },
};

export const tabsListVariants = variants(
  "cn-tabs-list group/tabs-list inline-flex w-fit items-center justify-center text-muted-foreground group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col",
  { variants: looks, defaults: { variant: "default" } },
);

export type TabsListProps = Props<"div"> & { render?: Render } & VariantProps<typeof tabsListVariants> & { activateOnFocus?: boolean; loopFocus?: boolean };

export function TabsList({ class: look, variant = "default", activateOnFocus = false, loopFocus = true, render, children, ...props }: TabsListProps) {
  const { orientation, free, wants } = $use(TabsRoot);
  const vertical = orientation === "vertical" || undefined;
  const attributes = { role: "tablist", "data-slot": "tabs-list", "data-variant": variant, "data-orientation": orientation, "aria-orientation": vertical && "vertical", class: cn(tabsListVariants({ variant }), look) } as const;
  const options = { activate: activateOnFocus || undefined, still: !loopFocus || undefined, vertical, free: free || undefined, wants: wants || undefined } as const;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...props, use: keys.with(options) } as Attributes}>
      {children}
    </Part>
  ) : (
    <div {...attributes} {...props} use={keys.with(options)}>
      {children}
    </div>
  );
}

export type TabsTriggerProps = Omit<Props<"button">, "disabled"> & { value: Value; disabled?: boolean };

export function TabsTrigger({ class: look, value, disabled = false, onClick, children, ...props }: TabsTriggerProps) {
  const { id, orientation, first } = $use(TabsRoot);
  const tabs = $use(TabsContext);
  const leads = $derived(claim(first, value, disabled));
  return (
    <button
      type="button"
      role="tab"
      id={idOf(id, "tab", value)}
      aria-controls={idOf(id, "panel", value)}
      data-slot="tabs-trigger"
      data-orientation={orientation}
      class={cn(
        "cn-tabs-trigger relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        look,
      )}
      {...props}
      data-value={JSON.stringify(value)}
      aria-disabled={disabled || undefined}
      aria-selected={tabs.picked === undefined ? leads : tabs.picked === value}
      onClick={(event) => {
        if (!disabled) onClick?.(event);
      }}
    >
      {children}
    </button>
  );
}

export type TabsContentProps = Props<"div"> & { value: Value };

export function TabsContent({ class: look, value, children, ...props }: TabsContentProps) {
  const { id, orientation, first } = $use(TabsRoot);
  const tabs = $use(TabsContext);
  const leads = first.value === value;
  return (
    <div
      role="tabpanel"
      id={idOf(id, "panel", value)}
      aria-labelledby={idOf(id, "tab", value)}
      tabindex={0}
      data-slot="tabs-content"
      data-orientation={orientation}
      class={cn("cn-tabs-content flex-1 outline-none", look)}
      {...props}
      hidden={tabs.picked === undefined ? !leads : tabs.picked !== value}
    >
      {children}
    </div>
  );
}
