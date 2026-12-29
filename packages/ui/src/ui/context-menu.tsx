import { type Children, Slot } from "statosphere";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import {
  MenuArea,
  type MenuAreaProps,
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
} from "../lib/menu";
import { colored, MenuColor } from "../lib/menu-color";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";

type Inset = { inset?: boolean };

export type ContextMenuProps = Omit<MenuRootProps, "modal" | "handle" | "defaultTriggerId">;

export function ContextMenu(props: ContextMenuProps) {
  return <MenuRoot {...props} atCursor />;
}

export function ContextMenuPortal({ children }: { children?: Children }) {
  return <>{children}</>;
}

export function ContextMenuTrigger({ class: look, ...props }: MenuAreaProps) {
  return <MenuArea data-slot="context-menu-trigger" class={cn("cn-context-menu-trigger select-none", look)} {...props} />;
}

const content =
  "cn-context-menu-content cn-context-menu-content-logical isolate z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none";

export function ContextMenuContent({ class: look, side = "right", alignOffset = 4, ...props }: Omit<MenuPopupProps, "sub">) {
  const color = $use(MenuColor);
  return <MenuPopup data-slot="context-menu-content" side={side} alignOffset={alignOffset} class={colored(color, content, "cn-menu-target cn-menu-translucent", look)} {...props} />;
}

export function ContextMenuGroup(props: Props<"div"> & { render?: Render }) {
  return <MenuGroup data-slot="context-menu-group" {...props} />;
}

export function ContextMenuLabel({ class: look, inset, ...props }: Props<"div"> & Inset & { render?: Render }) {
  return <MenuLabel data-slot="context-menu-label" data-inset={inset} class={cn("cn-context-menu-label", look)} {...props} />;
}

export function ContextMenuItem({ class: look, inset, variant = "default", ...props }: MenuActionProps & Inset & { variant?: "default" | "destructive" }) {
  return (
    <MenuItem
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      class={cn(
        "cn-context-menu-item group/context-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
      {...props}
    />
  );
}

export function ContextMenuSub(props: MenuRootProps) {
  return <MenuRoot {...props} />;
}

export function ContextMenuSubTrigger({ class: look, inset, children, ...props }: MenuSubTriggerProps & Inset) {
  return (
    <MenuSubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      class={cn(
        "cn-context-menu-sub-trigger flex cursor-default items-center outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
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

export function ContextMenuSubContent({ class: look, side = "right", alignOffset = 4, ...props }: Omit<MenuPopupProps, "sub">) {
  const color = $use(MenuColor);
  return (
    <MenuPopup
      sub
      data-slot="context-menu-sub-content"
      side={side}
      alignOffset={alignOffset}
      class={colored(color, content, "cn-context-menu-subcontent cn-menu-target cn-menu-translucent", look)}
      {...props}
    />
  );
}

const choice =
  "relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0";

function Tick() {
  return (
    <span class="cn-context-menu-item-indicator pointer-events-none">
      <span class="hidden in-aria-checked:contents">
        <Icon lucide="CheckIcon" tabler="IconCheck" hugeicons="Tick02Icon" phosphor="CheckIcon" remixicon="RiCheckLine" />
      </span>
    </span>
  );
}

export function ContextMenuCheckboxItem({ class: look, inset, children, ...props }: MenuCheckboxItemProps & Inset) {
  return (
    <MenuCheckboxItem data-slot="context-menu-checkbox-item" data-inset={inset} class={cn("cn-context-menu-checkbox-item", choice, look)} {...props}>
      <Tick />
      {children}
    </MenuCheckboxItem>
  );
}

export function ContextMenuRadioGroup(props: MenuRadioGroupProps) {
  return <MenuRadioGroup data-slot="context-menu-radio-group" {...props} />;
}

export function ContextMenuRadioItem({ class: look, inset, children, ...props }: MenuRadioItemProps & Inset) {
  return (
    <MenuRadioItem data-slot="context-menu-radio-item" data-inset={inset} class={cn("cn-context-menu-radio-item", choice, look)} {...props}>
      <Tick />
      {children}
    </MenuRadioItem>
  );
}

export function ContextMenuSeparator({ class: look, children, render, ...props }: Props<"div"> & { render?: Render }) {
  return (
    <Slot of={render ?? <div />} role="separator" aria-orientation="horizontal" data-slot="context-menu-separator" {...props} class={cn("cn-context-menu-separator", look)}>
      {children}
    </Slot>
  );
}

export function ContextMenuShortcut({ class: look, ...props }: Props<"span">) {
  return <span data-slot="context-menu-shortcut" class={cn("cn-context-menu-shortcut", look)} {...props} />;
}
