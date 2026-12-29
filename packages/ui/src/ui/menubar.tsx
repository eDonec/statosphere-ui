import menubar from "../behaviours/menubar.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import { MenuBar, MenuCheckboxItem, type MenuCheckboxItemProps, MenuDisabled, type MenuPopupProps, MenuRadioItem, type MenuRadioItemProps } from "../lib/menu";
import type { Props } from "../lib/props";
import { type Attributes, Part, type Render } from "../lib/slot";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

type Of<Item extends (props: never) => JSX.Element> = Parameters<Item>[0];

export type MenubarProps = Props<"div"> & {
  orientation?: "horizontal" | "vertical";
  loopFocus?: boolean;
  modal?: boolean;
  disabled?: boolean;
  render?: Render;
};

export function Menubar({
  class: look,
  orientation = "horizontal",
  loopFocus = true,
  modal = true,
  disabled = false,
  render,
  children,
  ...props
}: MenubarProps) {
  const attributes = {
    role: "menubar",
    "aria-orientation": orientation,
    "data-slot": "menubar",
    "data-orientation": orientation,
    ...props,
    class: cn("cn-menubar flex items-center", look),
    use: menubar.with({ still: !loopFocus || undefined, vertical: orientation === "vertical" || undefined }),
  } as const;
  const content = (
    <MenuBar.Provider value={{ modal }}>
      <MenuDisabled.Provider value={disabled}>{children}</MenuDisabled.Provider>
    </MenuBar.Provider>
  );
  return render ? (
    <Part render={render} attributes={attributes as Attributes}>
      {content}
    </Part>
  ) : (
    <div {...attributes}>{content}</div>
  );
}

export function MenubarMenu(props: Of<typeof DropdownMenu>) {
  return <DropdownMenu {...props} />;
}

export function MenubarGroup(props: Of<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-slot="menubar-group" {...props} />;
}

export function MenubarPortal(props: Of<typeof DropdownMenuPortal>) {
  return <DropdownMenuPortal {...props} />;
}

export function MenubarTrigger({ class: look, ...props }: Of<typeof DropdownMenuTrigger>) {
  return <DropdownMenuTrigger data-slot="menubar-trigger" class={cn("cn-menubar-trigger flex items-center outline-hidden select-none", look)} {...props} />;
}

export function MenubarContent({ class: look, align = "start", alignOffset = -4, sideOffset = 8, ...props }: MenuPopupProps) {
  return (
    <DropdownMenuContent
      data-slot="menubar-content"
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      class={cn("cn-menubar-content cn-menubar-content-logical", look)}
      {...props}
    />
  );
}

export function MenubarItem({ class: look, ...props }: Of<typeof DropdownMenuItem>) {
  return <DropdownMenuItem data-slot="menubar-item" class={cn("cn-menubar-item group/menubar-item", look)} {...props} />;
}

const choice =
  "relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0";

function Tick({ class: look }: { class: string }) {
  return (
    <span class={cn(look, "pointer-events-none absolute flex items-center justify-center")}>
      <span class="hidden in-aria-checked:contents">
        <Icon lucide="CheckIcon" tabler="IconCheck" hugeicons="Tick02Icon" phosphor="CheckIcon" remixicon="RiCheckLine" />
      </span>
    </span>
  );
}

export function MenubarCheckboxItem({ class: look, inset, children, ...props }: MenuCheckboxItemProps & { inset?: boolean }) {
  return (
    <MenuCheckboxItem
      data-slot="menubar-checkbox-item"
      data-inset={inset}
      class={cn("cn-menubar-checkbox-item data-disabled:opacity-50", choice, look)}
      {...props}
    >
      <Tick class="cn-menubar-checkbox-item-indicator" />
      {children}
    </MenuCheckboxItem>
  );
}

export function MenubarRadioGroup(props: Of<typeof DropdownMenuRadioGroup>) {
  return <DropdownMenuRadioGroup data-slot="menubar-radio-group" {...props} />;
}

export function MenubarRadioItem({ class: look, inset, children, ...props }: MenuRadioItemProps & { inset?: boolean }) {
  return (
    <MenuRadioItem data-slot="menubar-radio-item" data-inset={inset} class={cn("cn-menubar-radio-item", choice, look)} {...props}>
      <Tick class="cn-menubar-radio-item-indicator" />
      {children}
    </MenuRadioItem>
  );
}

export function MenubarLabel({ class: look, ...props }: Of<typeof DropdownMenuLabel>) {
  return <DropdownMenuLabel data-slot="menubar-label" class={cn("cn-menubar-label", look)} {...props} />;
}

export function MenubarSeparator({ class: look, ...props }: Of<typeof DropdownMenuSeparator>) {
  return <DropdownMenuSeparator data-slot="menubar-separator" class={cn("cn-menubar-separator -mx-1 my-1 h-px", look)} {...props} />;
}

export function MenubarShortcut({ class: look, ...props }: Of<typeof DropdownMenuShortcut>) {
  return <DropdownMenuShortcut data-slot="menubar-shortcut" class={cn("cn-menubar-shortcut ms-auto", look)} {...props} />;
}

export function MenubarSub(props: Of<typeof DropdownMenuSub>) {
  return <DropdownMenuSub {...props} />;
}

export function MenubarSubTrigger({ class: look, ...props }: Of<typeof DropdownMenuSubTrigger>) {
  return <DropdownMenuSubTrigger data-slot="menubar-sub-trigger" class={cn("cn-menubar-sub-trigger", look)} {...props} />;
}

export function MenubarSubContent({ class: look, ...props }: Of<typeof DropdownMenuSubContent>) {
  return <DropdownMenuSubContent data-slot="menubar-sub-content" class={cn("cn-menubar-sub-content", look)} {...props} />;
}
