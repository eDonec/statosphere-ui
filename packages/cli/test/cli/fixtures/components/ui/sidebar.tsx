import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { Button, type ButtonProps } from "./button";

export function Sidebar({ class: look, ...props }: Props<"aside">) {
  return (
    <aside
      data-slot="sidebar"
      class={cn("bg-sidebar text-sidebar-foreground fixed inset-y-0 start-0 z-10 hidden h-svh w-(--sidebar-width) data-[side=right]:end-0 md:flex", look)}
      {...props}
    />
  );
}

export function SidebarInset({ class: look, ...props }: Props<"main">) {
  return <main data-slot="sidebar-inset" class={cn("cn-sidebar-inset relative flex w-full flex-1 flex-col md:peer-data-[variant=inset]:ms-0", look)} {...props} />;
}

export function SidebarMenuButton({ class: look, ...props }: Props<"button">) {
  return <button type="button" data-slot="sidebar-menu-button" class={cn("cn-sidebar-menu-button flex w-full items-center overflow-hidden group-has-data-[sidebar=menu-action]/menu-item:pe-8", look)} {...props} />;
}

export function SidebarTrigger({ class: look, ...props }: ButtonProps) {
  return (
    <Button data-slot="sidebar-trigger" variant="ghost" size="icon-sm" class={cn("cn-sidebar-trigger", look)} {...props}>
      <Icon lucide="PanelLeftIcon" tabler="IconLayoutSidebar" hugeicons="SidebarLeftIcon" phosphor="SidebarIcon" remixicon="RiSideBarLine" class="cn-rtl-flip" />
      <span class="sr-only">Toggle Sidebar</span>
    </Button>
  );
}
