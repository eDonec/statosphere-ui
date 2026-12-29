import type { Children } from "statosphere"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu"
import {
  SidebarGroup,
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
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <DropdownMenu>
            <SidebarMenuItem>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton class="aria-expanded:bg-muted" />
                }
              >
                {item.title}{" "}
                <Icon
                  lucide="MoreHorizontalIcon"
                  tabler="IconDots"
                  hugeicons="MoreHorizontalCircle01Icon"
                  phosphor="DotsThreeOutlineIcon"
                  remixicon="RiMoreLine"
                  class="ms-auto"
                />
              </DropdownMenuTrigger>
              {item.items?.length ? (
                <DropdownMenuContent side="right" align="start" 
                  class="max-md:side-bottom max-md:along-x-end min-w-56 rounded-lg"
                >
                  {item.items.map((item) => (
                    <DropdownMenuItem
                      render={(props) => <a href={item.url} {...props} />}
                    >
                      {item.title}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              ) : null}
            </SidebarMenuItem>
          </DropdownMenu>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
