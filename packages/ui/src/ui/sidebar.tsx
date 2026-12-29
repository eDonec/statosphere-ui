import { useIsMobile } from "../hooks/use-mobile";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { beforePaint, dismiss, isShortcut, paint, present, recall, remember, toggleOf } from "../lib/sidebar";
import { type Attributes, Part, type Render, Slot } from "../lib/slot";
import { Button, type ButtonProps } from "./button";
import { Input } from "./input";
import { Separator, type SeparatorProps } from "./separator";
import { Skeleton } from "./skeleton";
import { Tooltip, TooltipContent, type TooltipContentProps, TooltipTrigger } from "./tooltip";
import { styled } from "../lib/style";

export const SidebarContext = $context.live<{ open: boolean; openMobile: boolean; isMobile: boolean }>();
const SidebarRoot = $context<{ open: boolean; memory: string | null }>();

export type SidebarProviderProps = Props<"div"> & {
  defaultOpen?: boolean;
  open?: boolean | null;
  onOpenChange?: (open: boolean, event: Event) => void;
  remember?: string | false;
};

export function SidebarProvider({
  defaultOpen = true,
  open: given = null,
  onOpenChange,
  remember: memory = "sidebar_state",
  class: look,
  style,
  onClick,
  children,
  ...props
}: SidebarProviderProps) {
  const wrapper = $ref<HTMLDivElement>();
  let open = $state(given ?? defaultOpen);
  let shown = $state(given ?? defaultOpen);
  let openMobile = $state(false);
  let isMobile = $state(false);
  const ask = (next: boolean, event: Event) => {
    onOpenChange?.(next, event);
    if (event.defaultPrevented) return;
    if (memory) remember(memory, next);
    if (given === null) open = shown = next;
  };
  const toggle = (event: Event) => {
    if (isMobile) openMobile = !openMobile;
    else ask(!shown, event);
  };
  $client(() => {
    open = shown = recall(wrapper, shown);
  });
  $effect(() => {
    if (given !== null && given !== shown) {
      open = shown = given;
    } else if (open !== shown) {
      const next = open;
      open = shown;
      ask(next, new Event("change", { cancelable: true }));
    }
  });
  $effect(() => paint(wrapper, shown, isMobile));
  $effect(() =>
    useIsMobile((matches) => {
      isMobile = matches;
      if (matches) return;
      openMobile = false;
      dismiss(wrapper);
    }),
  );
  $effect(() => {
    if (openMobile) return present(wrapper, () => (openMobile = false));
  });
  $effect(() => {
    const press = (event: KeyboardEvent) => {
      if (!isShortcut(event) || !wrapper.checkVisibility()) return;
      toggle(event);
      event.preventDefault();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  });
  let first = $state(given ?? defaultOpen);
  let kept = $state(memory && given === null ? memory : null);
  return (
    <div
      ref={wrapper}
      data-slot="sidebar-wrapper"
      style={styled({ "--sidebar-width": "16rem", "--sidebar-width-icon": "3rem" }, style)}
      class={cn("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", look)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        const button = toggleOf(event, wrapper);
        if (!button) return;
        if (isMobile) button.focus();
        toggle(event);
      }}
    >
      <SidebarRoot.Provider value={{ open: first, memory: kept }}>
        <SidebarContext.Provider value={{ open, openMobile, isMobile }}>{children}</SidebarContext.Provider>
      </SidebarRoot.Provider>
    </div>
  );
}

export type SidebarProps = Props<"div"> & {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
};

export function Sidebar({ side = "left", variant = "sidebar", collapsible = "offcanvas", class: look, children, ...props }: SidebarProps) {
  const { open, memory } = $use(SidebarRoot);
  if (collapsible === "none")
    return (
      <div data-slot="sidebar" class={cn("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", look)} {...props}>
        {children}
      </div>
    );
  const inset = variant !== "sidebar";
  return (
    <div
      class="group peer contents text-sidebar-foreground md:block"
      data-state={open ? "expanded" : "collapsed"}
      data-collapsible={open ? "" : collapsible}
      data-collapse={collapsible}
      data-remember={memory ?? undefined}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      <script>{beforePaint}</script>
      <div
        data-slot="sidebar-gap"
        class={cn(
          "cn-sidebar-gap relative w-(--sidebar-width) bg-transparent max-md:hidden",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          inset ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        class={cn(
          "inset-y-0 hidden h-svh w-(--sidebar-width) outline-none md:fixed md:z-10 md:flex md:transition-[left,right,width] md:duration-200 md:ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          inset
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          look,
          "max-md:cn-sheet-content max-md:cn-sheet-backdrop max-md:inset-y-0! max-md:h-svh! max-md:w-(--sidebar-width)! max-md:bg-sidebar max-md:p-0! max-md:[--sidebar-width:var(--sidebar-width-mobile,18rem)] max-md:open:flex",
          side === "left"
            ? "max-md:data-ending-style:-translate-x-10 max-md:data-starting-style:-translate-x-10"
            : "max-md:data-ending-style:translate-x-10 max-md:data-starting-style:translate-x-10",
          "max-md:data-ending-style:opacity-0 max-md:data-starting-style:opacity-0 backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-150 open:backdrop:opacity-100 open:backdrop:starting:opacity-0",
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          class="cn-sidebar-inner flex size-full flex-col max-md:rounded-none max-md:shadow-none max-md:ring-0"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function SidebarTrigger({ class: look, ...props }: ButtonProps) {
  return (
    <Button data-sidebar="trigger" data-slot="sidebar-trigger" variant="ghost" size="icon-sm" class={cn("cn-sidebar-trigger", look)} {...props}>
      <Icon
        lucide="PanelLeftIcon"
        tabler="IconLayoutSidebar"
        hugeicons="SidebarLeftIcon"
        phosphor="SidebarIcon"
        remixicon="RiSideBarLine"
        class="cn-rtl-flip"
      />
      <span class="sr-only">Toggle Sidebar</span>
    </Button>
  );
}

export function SidebarRail({ class: look, ...props }: Props<"button">) {
  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabindex={-1}
      title="Toggle Sidebar"
      class={cn(
        "cn-sidebar-rail absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        look,
      )}
      {...props}
    />
  );
}

export function SidebarInset({ class: look, ...props }: Props<"main">) {
  return <main data-slot="sidebar-inset" class={cn("cn-sidebar-inset relative flex w-full flex-1 flex-col", look)} {...props} />;
}

export function SidebarInput({ class: look, ...props }: Props<"input">) {
  return <Input data-slot="sidebar-input" data-sidebar="input" class={cn("cn-sidebar-input", look)} {...props} />;
}

export function SidebarHeader({ class: look, ...props }: Props<"div">) {
  return <div data-slot="sidebar-header" data-sidebar="header" class={cn("cn-sidebar-header flex flex-col", look)} {...props} />;
}

export function SidebarFooter({ class: look, ...props }: Props<"div">) {
  return <div data-slot="sidebar-footer" data-sidebar="footer" class={cn("cn-sidebar-footer flex flex-col", look)} {...props} />;
}

export function SidebarSeparator({ class: look, ...props }: SeparatorProps) {
  return <Separator data-slot="sidebar-separator" data-sidebar="separator" class={cn("cn-sidebar-separator w-auto", look)} {...props} />;
}

export function SidebarContent({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      class={cn("cn-sidebar-content flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", look)}
      {...props}
    />
  );
}

export function SidebarGroup({ class: look, ...props }: Props<"div">) {
  return <div data-slot="sidebar-group" data-sidebar="group" class={cn("cn-sidebar-group relative flex w-full min-w-0 flex-col", look)} {...props} />;
}

export function SidebarGroupLabel({ class: look, render, children, style, ...props }: Props<"div"> & { render?: Render }) {
  const slot = $use(Slot);
  const attributes = { "data-slot": "sidebar-group-label", "data-sidebar": "group-label" };
  const own = cn("cn-sidebar-group-label flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", look);
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes), class: own }} children={children} />
  ) : (
    <div {...attributes} {...(slot?.attributes as object | undefined)} {...props} style={slot?.attributes.style ? styled(slot.attributes.style, style) : style} class={cn(own, slot?.attributes.class)}>
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </div>
  );
}

const action =
  "flex items-center justify-center outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 md:after:hidden [&>svg]:shrink-0";

export function SidebarGroupAction({ class: look, render, children, style, ...props }: Props<"button"> & { render?: Render }) {
  const slot = $use(Slot);
  const attributes = { "data-slot": "sidebar-group-action", "data-sidebar": "group-action" };
  const own = cn("cn-sidebar-group-action aspect-square", action, look);
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes), class: own }} children={children} />
  ) : (
    <button type="button" {...attributes} {...slot?.attributes} {...props} style={slot?.attributes.style ? styled(slot.attributes.style, style) : style} class={cn(own, slot?.attributes.class)}>
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </button>
  );
}

export function SidebarGroupContent({ class: look, ...props }: Props<"div">) {
  return <div data-slot="sidebar-group-content" data-sidebar="group-content" class={cn("cn-sidebar-group-content w-full", look)} {...props} />;
}

export function SidebarMenu({ class: look, ...props }: Props<"ul">) {
  return <ul data-slot="sidebar-menu" data-sidebar="menu" class={cn("cn-sidebar-menu flex w-full min-w-0 flex-col", look)} {...props} />;
}

export function SidebarMenuItem({ class: look, ...props }: Props<"li">) {
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" class={cn("group/menu-item relative", look)} {...props} />;
}

const base =
  "cn-sidebar-menu-button peer/menu-button group/menu-button flex w-full items-center overflow-hidden outline-hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate";

const looks = {
  variant: {
    default: "cn-sidebar-menu-button-variant-default",
    outline: "cn-sidebar-menu-button-variant-outline",
  },
  size: {
    default: "cn-sidebar-menu-button-size-default",
    sm: "cn-sidebar-menu-button-size-sm",
    lg: "cn-sidebar-menu-button-size-lg",
  },
} as const;

export type SidebarMenuButtonProps = Props<"button"> & {
  render?: Render;
  variant?: keyof typeof looks.variant;
  size?: keyof typeof looks.size;
  isActive?: boolean;
  tooltip?: string | TooltipContentProps;
};

export function SidebarMenuButton({ tooltip, ...props }: SidebarMenuButtonProps) {
  if (!tooltip) return <MenuButton {...props} />;
  const { children, class: look, ...content }: TooltipContentProps = typeof tooltip === "string" ? { children: tooltip } : tooltip;
  return (
    <Tooltip>
      <TooltipTrigger data-slot="sidebar-menu-button" render={<MenuButton {...props} />} />
      <Slot.Provider value={null}>
        <TooltipContent side="right" align="center" class={cn("not-group-data-[collapsible=icon]:hidden max-md:hidden", look)} {...content}>
          {children}
        </TooltipContent>
      </Slot.Provider>
    </Tooltip>
  );
}

function MenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  class: look,
  children,
  style,
  ...props
}: Omit<SidebarMenuButtonProps, "tooltip">) {
  const slot = $use(Slot);
  const own = cn(base, look);
  const attributes = { "data-slot": "sidebar-menu-button", "data-sidebar": "menu-button", "data-size": size };
  return render ? (
    <Part
      render={render}
      attributes={{
        ...attributes,
        ...(props as Attributes),
        "data-active": isActive || undefined,
        class: `${own} ${looks.variant[variant]} ${looks.size[size]}`,
      }}
      children={children}
    />
  ) : (
    <button
      type="button"
      {...attributes}
      {...slot?.attributes}
      {...props}
      style={slot?.attributes.style ? styled(slot.attributes.style, style) : style}
      data-active={isActive || undefined}
      class={`${cn(own, slot?.attributes.class)} ${looks.variant[variant]} ${looks.size[size]}`}
    >
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </button>
  );
}

export function SidebarMenuAction({ class: look, render, showOnHover = false, children, style, ...props }: Props<"button"> & { render?: Render; showOnHover?: boolean }) {
  const slot = $use(Slot);
  const attributes = { "data-slot": "sidebar-menu-action", "data-sidebar": "menu-action" };
  const own = cn(
    "cn-sidebar-menu-action",
    action,
    showOnHover &&
      "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
    look,
  );
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes), class: own }} children={children} />
  ) : (
    <button type="button" {...attributes} {...slot?.attributes} {...props} style={slot?.attributes.style ? styled(slot.attributes.style, style) : style} class={cn(own, slot?.attributes.class)}>
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </button>
  );
}

export function SidebarMenuBadge({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      class={cn("cn-sidebar-menu-badge flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", look)}
      {...props}
    />
  );
}

const width = (id: string): string => `${50 + ([...id].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) * 13) % 40}%`;

export function SidebarMenuSkeleton({ class: look, showIcon = false, ...props }: Props<"div"> & { showIcon?: boolean }) {
  return (
    <div data-slot="sidebar-menu-skeleton" data-sidebar="menu-skeleton" class={cn("cn-sidebar-menu-skeleton flex items-center", look)} {...props}>
      {showIcon && <Skeleton class="cn-sidebar-menu-skeleton-icon" data-sidebar="menu-skeleton-icon" />}
      <Skeleton
        class="cn-sidebar-menu-skeleton-text max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={{ "--skeleton-width": width($id()) }}
      />
    </div>
  );
}

export function SidebarMenuSub({ class: look, ...props }: Props<"ul">) {
  return <ul data-slot="sidebar-menu-sub" data-sidebar="menu-sub" class={cn("cn-sidebar-menu-sub flex min-w-0 flex-col group-data-[collapsible=icon]:hidden", look)} {...props} />;
}

export function SidebarMenuSubItem({ class: look, ...props }: Props<"li">) {
  return <li data-slot="sidebar-menu-sub-item" data-sidebar="menu-sub-item" class={cn("group/menu-sub-item relative", look)} {...props} />;
}

export function SidebarMenuSubButton({
  render,
  size = "md",
  isActive = false,
  class: look,
  children,
  style,
  ...props
}: Props<"a"> & { render?: Render; size?: "sm" | "md"; isActive?: boolean }) {
  const slot = $use(Slot);
  const attributes = { "data-slot": "sidebar-menu-sub-button", "data-sidebar": "menu-sub-button", "data-size": size };
  const own = cn(
    "cn-sidebar-menu-sub-button flex min-w-0 -translate-x-px items-center overflow-hidden outline-hidden group-data-[collapsible=icon]:hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:shrink-0",
    look,
  );
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes), "data-active": isActive || undefined, class: own }} children={children} />
  ) : (
    <a {...attributes} {...(slot?.attributes as object | undefined)} {...props} style={slot?.attributes.style ? styled(slot.attributes.style, style) : style} data-active={isActive || undefined} class={cn(own, slot?.attributes.class)}>
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </a>
  );
}
