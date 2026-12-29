import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@statosphere/ui/breadcrumb"
import { Button } from "@statosphere/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@statosphere/ui/dialog"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@statosphere/ui/sidebar"
import { Icon } from "@statosphere/ui/icons"

const data = {
  nav: [
    {
      name: "Notifications",
      icon: (
        <Icon
          lucide="BellIcon"
          tabler="IconBell"
          hugeicons="NotificationIcon"
          phosphor="BellIcon"
          remixicon="RiNotificationLine"
        />
      ),
    },
    {
      name: "Navigation",
      icon: (
        <Icon
          lucide="MenuIcon"
          tabler="IconMenu"
          hugeicons="Menu09Icon"
          phosphor="ListIcon"
          remixicon="RiMenuLine"
        />
      ),
    },
    {
      name: "Home",
      icon: (
        <Icon
          lucide="HomeIcon"
          tabler="IconHome"
          hugeicons="HomeIcon"
          phosphor="HouseIcon"
          remixicon="RiHomeLine"
        />
      ),
    },
    {
      name: "Appearance",
      icon: (
        <Icon
          lucide="PaintbrushIcon"
          tabler="IconPalette"
          hugeicons="PaintBoardIcon"
          phosphor="PaletteIcon"
          remixicon="RiPaletteLine"
        />
      ),
    },
    {
      name: "Messages & media",
      icon: (
        <Icon
          lucide="MessageCircleIcon"
          tabler="IconMessageQuestion"
          hugeicons="MessageIcon"
          phosphor="ChatCircleIcon"
          remixicon="RiChat1Line"
        />
      ),
    },
    {
      name: "Language & region",
      icon: (
        <Icon
          lucide="GlobeIcon"
          tabler="IconWorld"
          hugeicons="Globe02Icon"
          phosphor="GlobeIcon"
          remixicon="RiGlobalLine"
        />
      ),
    },
    {
      name: "Accessibility",
      icon: (
        <Icon
          lucide="KeyboardIcon"
          tabler="IconKeyboard"
          hugeicons="KeyboardIcon"
          phosphor="KeyboardIcon"
          remixicon="RiKeyboardLine"
        />
      ),
    },
    {
      name: "Mark as read",
      icon: (
        <Icon
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      ),
    },
    {
      name: "Audio & video",
      icon: (
        <Icon
          lucide="VideoIcon"
          tabler="IconVideoPlus"
          hugeicons="RecordIcon"
          phosphor="VideoIcon"
          remixicon="RiVideoLine"
        />
      ),
    },
    {
      name: "Connected accounts",
      icon: (
        <Icon
          lucide="LinkIcon"
          tabler="IconLink"
          hugeicons="LinkIcon"
          phosphor="LinkIcon"
          remixicon="RiLinksLine"
        />
      ),
    },
    {
      name: "Privacy & visibility",
      icon: (
        <Icon
          lucide="LockIcon"
          tabler="IconLock"
          hugeicons="ShieldIcon"
          phosphor="LockIcon"
          remixicon="RiLockLine"
        />
      ),
    },
    {
      name: "Advanced",
      icon: (
        <Icon
          lucide="SettingsIcon"
          tabler="IconSettings"
          hugeicons="SettingsIcon"
          phosphor="GearIcon"
          remixicon="RiSettingsLine"
        />
      ),
    },
  ],
}

export function SettingsDialog() {
  const id = $id()

  $effect(() => {
    const dialog = document.getElementById(id) as HTMLDialogElement
    dialog.showModal()
  })

  return (
    <div class="contents">
      <Dialog id={id}>
        <DialogTrigger render={<Button size="sm" />}>Open Dialog</DialogTrigger>
        <DialogContent class="overflow-hidden p-0 md:max-h-[500px] md:max-w-[700px] lg:max-w-[800px]">
          <DialogTitle class="sr-only">Settings</DialogTitle>
          <DialogDescription class="sr-only">
            Customize your settings here.
          </DialogDescription>
          <SidebarProvider class="items-start">
            <Sidebar collapsible="none" class="hidden md:flex">
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {data.nav.map((item) => (
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            isActive={item.name === "Messages & media"}
                            render={(props) => <a href="#" {...props} />}
                          >
                            {item.icon}
                            <span>{item.name}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
            <main class="flex h-[480px] flex-1 flex-col overflow-hidden">
              <header class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                <div class="flex items-center gap-2 px-4">
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem class="hidden md:block">
                        <BreadcrumbLink href="#">Settings</BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator class="hidden md:block" />
                      <BreadcrumbItem>
                        <BreadcrumbPage>Messages & media</BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb>
                </div>
              </header>
              <div class="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0">
                {Array.from({ length: 10 }, () => (
                  <div class="aspect-video max-w-3xl rounded-xl bg-muted/50" />
                ))}
              </div>
            </main>
          </SidebarProvider>
        </DialogContent>
      </Dialog>
    </div>
  )
}
