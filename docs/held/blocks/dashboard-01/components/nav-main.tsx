import type { Children } from "statosphere"
import { Button } from "@statosphere/ui/button"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@statosphere/ui/sidebar"
import { Icon } from "@statosphere/ui/icons"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: Children
  }[]
}) {
  return (
    <SidebarGroup>
      <SidebarGroupContent class="flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem class="flex items-center gap-2">
            <SidebarMenuButton
              tooltip="Quick Create"
              class="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
            >
              <Icon
                lucide="CirclePlusIcon"
                tabler="IconCirclePlusFilled"
                hugeicons="PlusSignCircleIcon"
                phosphor="PlusCircleIcon"
                remixicon="RiAddCircleFill"
              />
              <span>Quick Create</span>
            </SidebarMenuButton>
            <Button
              size="icon"
              class="size-8 group-data-[collapsible=icon]:opacity-0"
              variant="outline"
            >
              <Icon
                lucide="MailIcon"
                tabler="IconMail"
                hugeicons="Mail01Icon"
                phosphor="EnvelopeIcon"
                remixicon="RiMailLine"
              />
              <span class="sr-only">Inbox</span>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem>
              <SidebarMenuButton tooltip={item.title}>
                {item.icon}
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
