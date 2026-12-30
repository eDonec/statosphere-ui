import asButton from "../behaviours/as-button.client";
import { Slot } from "statosphere";
import navigation, { type NavigationMenuOptions } from "../behaviours/navigation-menu.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { NavigationMenuValue } from "../lib/navigation-menu";
import { type Align, offsets, type FixedPlacement, placed } from "../lib/placement";
import type { Props } from "../lib/props";
import { styled } from "../lib/style";
import { variants } from "../lib/variants";
import type { ButtonPartProps, Render } from "../lib/slot";

const Root = $context<{ id: string; first: string | undefined; options: NavigationMenuOptions } | null>(null);
const Item = $context<string>();

const written = (value: NavigationMenuValue | null | undefined): string | undefined => JSON.stringify(value ?? undefined);

export type NavigationMenuProps = { render?: Render } & Props<"nav"> & {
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
  render,
  ...props
}: NavigationMenuProps) {
  const id = $id();
  const outer = $use(Root);
  return (
    <Slot
      of={render ?? <nav />}
      data-slot="navigation-menu"
      role={outer ? "presentation" : undefined}
      {...props}
      class={cn("cn-navigation-menu group/navigation-menu relative flex max-w-max flex-1 items-center justify-center", look)}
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
    </Slot>
  );
}

export function NavigationMenuList({ class: look, render, children, ...props }: Props<"ul"> & { render?: Render }) {
  return (
    <Slot of={render ?? <ul />} data-slot="navigation-menu-list" {...props} class={cn("cn-navigation-menu-list group flex flex-1 list-none items-center justify-center", look)}>
      {children}
    </Slot>
  );
}

export type NavigationMenuItemProps = Omit<Props<"li">, "value"> & { value?: NavigationMenuValue; render?: Render };

export function NavigationMenuItem({ class: look, value, render, children, ...props }: NavigationMenuItemProps) {
  const id = $id();
  const content = <Item.Provider value={written(value ?? id)!}>{children}</Item.Provider>;
  return (
    <Slot of={render ?? <li />} data-slot="navigation-menu-item" {...props} class={cn("cn-navigation-menu-item relative", look)}>
      {content}
    </Slot>
  );
}

export const navigationMenuTriggerStyle = variants(
  "cn-navigation-menu-trigger group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center outline-none disabled:pointer-events-none",
  { variants: {}, defaults: {} },
);

export type NavigationMenuTriggerProps = Omit<ButtonPartProps, "disabled"> & { disabled?: boolean };

export function NavigationMenuTrigger({ class: look, disabled = false, nativeButton = true, render, children, type, ...props }: NavigationMenuTriggerProps) {
  const root = $use(Root);
  const value = $use(Item);
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      data-slot="navigation-menu-trigger"
      data-value={value}
      role={nativeButton ? undefined : "button"}
      tabindex={nativeButton ? undefined : 0}
      use={nativeButton ? undefined : asButton}
      aria-expanded={root?.first === value ? "true" : "false"}
      aria-disabled={disabled || undefined}
      {...props}
      class={cn(navigationMenuTriggerStyle(), "group", look)}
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
    </Slot>
  );
}

export function NavigationMenuContent({ class: look, render, children, ...props }: Props<"div"> & { render?: Render }) {
  return (
    <Slot
      of={render ?? <div />}
      data-slot="navigation-menu-content"
      hidden
      {...props}
      class={cn(
      "cn-navigation-menu-content data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto transition-[opacity,transform,translate] duration-[0.35s] data-ending-style:opacity-0 data-starting-style:opacity-0 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none",
      look,
    )}
    >
      {children}
    </Slot>
  );
}

export type NavigationMenuPositionerProps = { render?: Render } & Props<"div"> & FixedPlacement & { anchor?: string };

export function NavigationMenuPositioner({
  class: look,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  anchor,
  style,
  children,
  render,
  ...props
}: NavigationMenuPositionerProps) {
  const root = $use(Root);
  return (
    <div class="anchoring" use={navigation.with(root?.options ?? { delay: 50, closeDelay: 50 })}>
      <Slot
        of={render ?? <div />}
        popover="manual"
        inert
        data-slot="navigation-menu-positioner"
        data-side={side}
        data-align={align}
        style={styled(offsets(anchor ?? `--${root?.id}-popup`, sideOffset, alignOffset), style)}
        {...props}
        class={cn(
          "cn-navigation-menu-positioner isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] data-instant:transition-none",
          placed(side, align),
          "within-window",
          look,
        )}
      >
        <div
          id={`${root?.id}-popup`}
          tabindex={-1}
          class="cn-navigation-menu-popup data-[ending-style]:easing-[ease] xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] data-ending-style:duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <div class="relative size-full overflow-hidden" />
        </div>
      </Slot>
    </div>
  );
}

export type NavigationMenuLinkProps = Props<"a"> & { render?: Render; active?: boolean; closeOnClick?: boolean };

export function NavigationMenuLink({ class: look, render, active = false, closeOnClick = false, children, ...props }: NavigationMenuLinkProps) {
  return (
    <Slot
      of={render ?? <a />}
      data-slot="navigation-menu-link"
      data-active={active ? "" : undefined}
      data-close-on-click={closeOnClick ? "" : undefined}
      aria-current={active ? "page" : undefined}
      {...props}
      class={cn("cn-navigation-menu-link", look)}
    >
      {children}
    </Slot>
  );
}

export function NavigationMenuIndicator({ class: look, render, ...props }: Props<"span"> & { render?: Render }) {
  return (
    <Slot
      of={render ?? <span />}
      data-slot="navigation-menu-indicator"
      aria-hidden="true"
      {...props}
      class={cn("cn-navigation-menu-indicator top-full z-1 flex h-1.5 items-end justify-center overflow-hidden", look)}
    >
      <span class="cn-navigation-menu-indicator-arrow relative top-[60%] h-2 w-2 rotate-45" />
    </Slot>
  );
}
