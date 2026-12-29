import navigation, { type NavigationMenuOptions } from "../behaviours/navigation-menu.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { NavigationMenuValue } from "../lib/navigation-menu";
import { type Align, offsets, type Placement, placed } from "../lib/placement";
import type { Props } from "../lib/props";
import { type Attributes, ButtonPart, Part, type PartProps, type Render } from "../lib/slot";
import { styled } from "../lib/style";
import { variants } from "../lib/variants";

const Root = $context<{ id: string; first: string | undefined; options: NavigationMenuOptions } | null>(null);
const Item = $context<string>();

const written = (value: NavigationMenuValue | null | undefined): string | undefined => JSON.stringify(value ?? undefined);

export type NavigationMenuProps = Props<"nav"> & {
  align?: Align;
  defaultValue?: NavigationMenuValue | null;
  value?: NavigationMenuValue | null;
  onValueChange?: (value: NavigationMenuValue | null, event: Event) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  delay?: number;
  closeDelay?: number;
  orientation?: "horizontal" | "vertical";
};

export function NavigationMenu({
  align = "start",
  class: look,
  defaultValue = null,
  value,
  onValueChange,
  onOpenChangeComplete,
  delay = 50,
  closeDelay = 50,
  orientation = "horizontal",
  children,
  ...props
}: NavigationMenuProps) {
  const id = $id();
  const outer = $use(Root);
  return (
    <nav
      data-slot="navigation-menu"
      role={outer ? "presentation" : undefined}
      class={cn("cn-navigation-menu group/navigation-menu relative flex max-w-max flex-1 items-center justify-center", look)}
      {...props}
      data-value={JSON.stringify((value === undefined ? defaultValue : value) ?? undefined)}
      onNavigationMenuChange={(event) => {
        onValueChange?.(event.detail.value, event);
      }}
      onNavigationMenuComplete={(event) => onOpenChangeComplete?.(event.detail)}
      data-controlled={value !== undefined || undefined}
    >
      <Root.Provider
        value={{
          id,
          first: written(defaultValue),
          options: { delay, closeDelay, vertical: orientation === "vertical" || undefined, nested: outer ? true : undefined },
        }}
      >
        {children}
        <NavigationMenuPositioner align={align} />
      </Root.Provider>
    </nav>
  );
}

export function NavigationMenuList({ class: look, render, children, ...props }: Props<"ul"> & { render?: Render }) {
  const attributes = {
    "data-slot": "navigation-menu-list",
    class: cn("cn-navigation-menu-list group flex flex-1 list-none items-center justify-center", look),
  } as const;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <ul {...attributes} {...props}>
      {children}
    </ul>
  );
}

export type NavigationMenuItemProps = Omit<Props<"li">, "value"> & { value?: NavigationMenuValue; render?: Render };

export function NavigationMenuItem({ class: look, value, render, children, ...props }: NavigationMenuItemProps) {
  const id = $id();
  const attributes = { "data-slot": "navigation-menu-item", class: cn("cn-navigation-menu-item relative", look) } as const;
  const content = <Item.Provider value={written(value ?? id)!}>{children}</Item.Provider>;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {content}
    </Part>
  ) : (
    <li {...attributes} {...props}>
      {content}
    </li>
  );
}

export const navigationMenuTriggerStyle = variants(
  "cn-navigation-menu-trigger group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center outline-none disabled:pointer-events-none",
  { variants: {}, defaults: {} },
);

export type NavigationMenuTriggerProps = Omit<PartProps, "disabled"> & { disabled?: boolean };

export function NavigationMenuTrigger({ class: look, disabled = false, children, ...props }: NavigationMenuTriggerProps) {
  const root = $use(Root);
  const value = $use(Item);
  return (
    <ButtonPart
      attributes={{
        "data-slot": "navigation-menu-trigger",
        "data-value": value,
        "aria-expanded": root?.first === value ? "true" : "false",
        "aria-disabled": disabled || undefined,
        class: cn(navigationMenuTriggerStyle(), "group", look),
      }}
      {...props}
    >
      {children}{" "}
      <Icon
        lucide="ChevronDownIcon"
        tabler="IconChevronDown"
        hugeicons="ArrowDown01Icon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        class="cn-navigation-menu-trigger-icon"
        aria-hidden="true"
      />
    </ButtonPart>
  );
}

export function NavigationMenuContent({ class: look, render, children, ...props }: Props<"div"> & { render?: Render }) {
  const attributes = {
    "data-slot": "navigation-menu-content",
    hidden: true,
    class: cn(
      "cn-navigation-menu-content data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto transition-[opacity,transform,translate] duration-[0.35s] data-ending-style:opacity-0 data-starting-style:opacity-0 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none",
      look,
    ),
  } as const;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <div {...attributes} {...props}>
      {children}
    </div>
  );
}

export type NavigationMenuPositionerProps = Props<"div"> & Placement & { anchor?: string };

export function NavigationMenuPositioner({
  class: look,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  anchor,
  style,
  ...props
}: NavigationMenuPositionerProps) {
  const root = $use(Root);
  return (
    <div class="anchoring" use={navigation.with(root?.options ?? { delay: 50, closeDelay: 50 })}>
      <div
        popover="manual"
        inert
        data-slot="navigation-menu-positioner"
        data-side={side}
        data-align={align}
        class={cn(
          "cn-navigation-menu-positioner isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] data-instant:transition-none",
          placed(side, align),
          "within-window",
          look,
        )}
        style={styled(offsets(anchor ?? `--${root?.id}-popup`, sideOffset, alignOffset), style)}
        {...props}
      >
        <div
          id={`${root?.id}-popup`}
          tabindex={-1}
          class="cn-navigation-menu-popup data-[ending-style]:easing-[ease] xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] data-ending-style:duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <div class="relative size-full overflow-hidden" />
        </div>
      </div>
    </div>
  );
}

export type NavigationMenuLinkProps = Props<"a"> & { render?: Render; active?: boolean; closeOnClick?: boolean };

export function NavigationMenuLink({ class: look, render, active = false, closeOnClick = false, children, ...props }: NavigationMenuLinkProps) {
  const attributes = {
    "data-slot": "navigation-menu-link",
    "data-active": active ? "" : undefined,
    "data-close-on-click": closeOnClick ? "" : undefined,
    "aria-current": active ? "page" : undefined,
    class: cn("cn-navigation-menu-link", look),
  } as const;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <a {...attributes} {...props}>
      {children}
    </a>
  );
}

export function NavigationMenuIndicator({ class: look, render, ...props }: Props<"span"> & { render?: Render }) {
  const attributes = {
    "data-slot": "navigation-menu-indicator",
    "aria-hidden": "true",
    class: cn("cn-navigation-menu-indicator top-full z-1 flex h-1.5 items-end justify-center overflow-hidden", look),
  } as const;
  const arrow = <span class="cn-navigation-menu-indicator-arrow relative top-[60%] h-2 w-2 rotate-45" />;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {arrow}
    </Part>
  ) : (
    <span {...attributes} {...props}>
      {arrow}
    </span>
  );
}
