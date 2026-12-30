import asButton from "../behaviours/as-button.client";
import { Slot } from "statosphere";
import keys from "../behaviours/tabs.client";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { type VariantProps, variants } from "../lib/variants";
import type { ButtonPartProps, Render } from "../lib/slot";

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

export type TabsProps = { render?: Render } & Props<"div"> & {
  orientation?: Orientation;
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | null, event: Event) => void;
};

export function Tabs({ class: look, orientation = "horizontal", value, defaultValue, onValueChange, onClick, children, render, ...props }: TabsProps) {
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
    <Slot
      of={render ?? <div />}
      data-slot="tabs"
      data-orientation={orientation}
      {...props}
      class={cn("cn-tabs group/tabs flex data-horizontal:flex-col", look)}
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
    </Slot>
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

export type TabsListProps = { render?: Render } & Props<"div"> & VariantProps<typeof tabsListVariants> & { activateOnFocus?: boolean; loopFocus?: boolean };

export function TabsList({ class: look, variant = "default", activateOnFocus = false, loopFocus = true, children, render, ...props }: TabsListProps) {
  const { orientation, free, wants } = $use(TabsRoot);
  const vertical = orientation === "vertical" || undefined;
  return (
    <Slot
      of={render ?? <div />}
      role="tablist"
      data-slot="tabs-list"
      data-variant={variant}
      data-orientation={orientation}
      aria-orientation={vertical && "vertical"}
      {...props}
      class={cn(tabsListVariants({ variant }), look)}
      use={keys.with({ activate: activateOnFocus || undefined, still: !loopFocus || undefined, vertical, free: free || undefined, wants: wants || undefined })}
    >
      {children}
    </Slot>
  );
}

export type TabsTriggerProps = { render?: Render } & Omit<Props<"button">, "disabled"> & { value: Value; disabled?: boolean; nativeButton?: boolean };

export function TabsTrigger({ class: look, value, disabled = false, nativeButton = true, onClick, children, render, type, ...props }: TabsTriggerProps) {
  const { id, orientation, first } = $use(TabsRoot);
  const tabs = $use(TabsContext);
  const leads = $derived(claim(first, value, disabled));
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      role="tab"
      use={nativeButton ? undefined : asButton}
      id={idOf(id, "tab", value)}
      aria-controls={idOf(id, "panel", value)}
      data-slot="tabs-trigger"
      data-orientation={orientation}
      {...props}
      class={cn(
        "cn-tabs-trigger relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        look,
      )}
      data-value={JSON.stringify(value)}
      aria-disabled={disabled || undefined}
      aria-selected={tabs.picked === undefined ? leads : tabs.picked === value}
      onClick={(event) => {
        if (!disabled) onClick?.(event);
      }}
    >
      {children}
    </Slot>
  );
}

export type TabsContentProps = { render?: Render } & Props<"div"> & { value: Value };

export function TabsContent({ class: look, value, children, render, ...props }: TabsContentProps) {
  const { id, orientation, first } = $use(TabsRoot);
  const tabs = $use(TabsContext);
  const leads = first.value === value;
  return (
    <Slot
      of={render ?? <div />}
      role="tabpanel"
      id={idOf(id, "panel", value)}
      aria-labelledby={idOf(id, "tab", value)}
      tabindex={0}
      data-slot="tabs-content"
      data-orientation={orientation}
      {...props}
      class={cn("cn-tabs-content flex-1 outline-none", look)}
      hidden={tabs.picked === undefined ? !leads : tabs.picked !== value}
    >
      {children}
    </Slot>
  );
}
