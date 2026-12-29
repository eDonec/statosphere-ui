import { type Children, Slot } from "statosphere";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import {
  MenuCheckboxItem,
  type MenuCheckboxItemProps,
  MenuGroup,
  MenuItem,
  type MenuActionProps,
  MenuLabel,
  MenuPopup,
  type MenuPopupProps,
  MenuRadioGroup,
  type MenuRadioGroupProps,
  MenuRadioItem,
  type MenuRadioItemProps,
  MenuRoot,
  type MenuRootProps,
  MenuSubTrigger,
  type MenuSubTriggerProps,
  MenuTrigger,
  type MenuTriggerProps,
} from "../lib/menu";
import { colored, MenuColor } from "../lib/menu-color";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";

type Inset = { inset?: boolean };

export function DropdownMenu(props: MenuRootProps) {
  return <MenuRoot {...props} />;
}

export function DropdownMenuPortal({ children }: { children?: Children }) {
  return <>{children}</>;
}

export function DropdownMenuTrigger(props: MenuTriggerProps) {
  return <MenuTrigger data-slot="dropdown-menu-trigger" {...props} />;
}

const content =
  "cn-dropdown-menu-content cn-dropdown-menu-content-logical isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden";

export function DropdownMenuContent({ class: look, sideOffset = 4, ...props }: MenuPopupProps) {
  const color = $use(MenuColor);
  return <MenuPopup data-slot="dropdown-menu-content" sideOffset={sideOffset} class={colored(color, content, "cn-menu-target cn-menu-translucent", look)} {...props} />;
}

export function DropdownMenuGroup(props: Props<"div"> & { render?: Render }) {
  return <MenuGroup data-slot="dropdown-menu-group" {...props} />;
}

export function DropdownMenuLabel({ class: look, inset, ...props }: Props<"div"> & Inset & { render?: Render }) {
  return <MenuLabel data-slot="dropdown-menu-label" data-inset={inset} class={cn("cn-dropdown-menu-label", look)} {...props} />;
}

export function DropdownMenuItem({ class: look, inset, variant = "default", ...props }: MenuActionProps & Inset & { variant?: "default" | "destructive" }) {
  return (
    <MenuItem
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      class={cn(
        "cn-dropdown-menu-item group/dropdown-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
      {...props}
    />
  );
}

export function DropdownMenuSub(props: MenuRootProps) {
  return <MenuRoot {...props} />;
}

export function DropdownMenuSubTrigger({ class: look, inset, children, ...props }: MenuSubTriggerProps & Inset) {
  return (
    <MenuSubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      class={cn(
        "cn-dropdown-menu-sub-trigger flex cursor-default items-center outline-hidden select-none data-popup-open:bg-accent data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
      {...props}
    >
      {children}
      <Icon
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        class="cn-rtl-flip ms-auto"
      />
    </MenuSubTrigger>
  );
}

export function DropdownMenuSubContent({ class: look, side = "right", alignOffset = -3, ...props }: Omit<MenuPopupProps, "sub">) {
  const color = $use(MenuColor);
  return (
    <MenuPopup
      sub
      data-slot="dropdown-menu-sub-content"
      side={side}
      alignOffset={alignOffset}
      class={colored(color, content, "cn-dropdown-menu-sub-content cn-menu-target cn-menu-translucent w-auto", look)}
      {...props}
    />
  );
}

const choice =
  "relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0";

function Tick({ slot }: { slot: string }) {
  return (
    <span class="cn-dropdown-menu-item-indicator pointer-events-none" data-slot={slot}>
      <span class="hidden in-aria-checked:contents">
        <Icon lucide="CheckIcon" tabler="IconCheck" hugeicons="Tick02Icon" phosphor="CheckIcon" remixicon="RiCheckLine" />
      </span>
    </span>
  );
}

export function DropdownMenuCheckboxItem({ class: look, inset, children, ...props }: MenuCheckboxItemProps & Inset) {
  return (
    <MenuCheckboxItem data-slot="dropdown-menu-checkbox-item" data-inset={inset} class={cn("cn-dropdown-menu-checkbox-item", choice, look)} {...props}>
      <Tick slot="dropdown-menu-checkbox-item-indicator" />
      {children}
    </MenuCheckboxItem>
  );
}

export function DropdownMenuRadioGroup(props: MenuRadioGroupProps) {
  return <MenuRadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

export function DropdownMenuRadioItem({ class: look, inset, children, ...props }: MenuRadioItemProps & Inset) {
  return (
    <MenuRadioItem data-slot="dropdown-menu-radio-item" data-inset={inset} class={cn("cn-dropdown-menu-radio-item", choice, look)} {...props}>
      <Tick slot="dropdown-menu-radio-item-indicator" />
      {children}
    </MenuRadioItem>
  );
}

export function DropdownMenuSeparator({ class: look, children, render, ...props }: Props<"div"> & { render?: Render }) {
  return (
    <Slot of={render ?? <div />} role="separator" aria-orientation="horizontal" data-slot="dropdown-menu-separator" {...props} class={cn("cn-dropdown-menu-separator", look)}>
      {children}
    </Slot>
  );
}

export function DropdownMenuShortcut({ class: look, ...props }: Props<"span">) {
  return <span data-slot="dropdown-menu-shortcut" class={cn("cn-dropdown-menu-shortcut", look)} {...props} />;
}
