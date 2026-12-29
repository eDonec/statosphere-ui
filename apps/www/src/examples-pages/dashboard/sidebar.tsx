import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import {
  IconChartBar,
  IconCreditCard,
  IconDashboard,
  IconDatabase,
  IconDots,
  IconDotsVertical,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconLogout,
  IconNotification,
  IconReport,
  IconSearch,
  IconSettings,
  IconShare3,
  IconTrash,
  IconUserCircle,
  IconUsers,
} from "@statosphere/ui/icons/tabler";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@statosphere/ui/sidebar";

const pages = [
  { title: "Dashboard", icon: IconDashboard },
  { title: "Lifecycle", icon: IconListDetails },
  { title: "Analytics", icon: IconChartBar },
  { title: "Projects", icon: IconFolder },
  { title: "Team", icon: IconUsers },
];

const documents = [
  { title: "Data Library", icon: IconDatabase },
  { title: "Reports", icon: IconReport },
  { title: "Word Assistant", icon: IconFileWord },
];

const tools = [
  { title: "Settings", icon: IconSettings },
  { title: "Get Help", icon: IconHelp },
  { title: "Search", icon: IconSearch },
];

const Pages = () => (
  <SidebarGroup>
    <SidebarGroupContent>
      <SidebarGroupLabel>Home</SidebarGroupLabel>
      <SidebarMenu>
        {pages.map(({ title, icon: Glyph }) => (
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={title}>
              <Glyph />
              <span>{title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
);

const Documents = () => (
  <SidebarGroup class="group-data-[collapsible=icon]:hidden">
    <SidebarGroupLabel>Documents</SidebarGroupLabel>
    <SidebarMenu>
      {documents.map(({ title, icon: Glyph }) => (
        <SidebarMenuItem>
          <SidebarMenuButton render={(props) => <a href="#" {...props} />}>
            <Glyph />
            <span>{title}</span>
          </SidebarMenuButton>
          <DropdownMenu>
            <DropdownMenuTrigger render={<SidebarMenuAction showOnHover class="rounded-sm aria-expanded:bg-accent" />}>
              <IconDots />
              <span class="sr-only">More</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent class="w-24 rounded-lg" side="right" align="start">
              <DropdownMenuItem>
                <IconFolder />
                <span>Open</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconShare3 />
                <span>Share</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <IconTrash />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      ))}
      <SidebarMenuItem>
        <SidebarMenuButton class="text-sidebar-foreground/70">
          <IconDots class="text-sidebar-foreground/70" />
          <span>More</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>
);

const Tools = () => (
  <SidebarGroup class="mt-auto">
    <SidebarGroupContent>
      <SidebarMenu>
        {tools.map(({ title, icon: Glyph }) => (
          <SidebarMenuItem>
            <SidebarMenuButton render={(props) => <a href="#" {...props} />}>
              <Glyph />
              <span>{title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
);

const square = "h-8 w-8 rounded-lg after:rounded-lg *:[img]:rounded-lg";

const Person = ({ gray = false }: { gray?: boolean }) => (
  <>
    <Avatar class={gray ? `${square} grayscale` : square}>
      <AvatarImage src="/avatars/shadcn.jpg" alt="shadcn" />
      <AvatarFallback class="rounded-lg">CN</AvatarFallback>
    </Avatar>
    <div class="grid flex-1 text-start text-sm leading-tight">
      <span class="truncate font-medium">shadcn</span>
      <span class="truncate text-xs text-muted-foreground">m@example.com</span>
    </div>
  </>
);

const Account = () => (
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<SidebarMenuButton size="lg" class="aria-expanded:bg-sidebar-accent aria-expanded:text-sidebar-accent-foreground" />}
        >
          <Person gray />
          <IconDotsVertical class="ms-auto size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent class="min-w-56 rounded-lg" side="right" align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel class="p-0 font-normal">
              <div class="flex items-center gap-2 px-1 py-1.5 text-start text-sm">
                <Person />
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem>
              <IconUserCircle />
              Account
            </DropdownMenuItem>
            <DropdownMenuItem>
              <IconCreditCard />
              Billing
            </DropdownMenuItem>
            <DropdownMenuItem>
              <IconNotification />
              Notifications
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <IconLogout />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
);

export const DashboardSidebar = () => (
  <Sidebar collapsible="none" class="h-auto border-e">
    <SidebarHeader class="border-b">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton class="data-[slot=sidebar-menu-button]:p-1.5!" render={(props) => <a href="#" {...props} />}>
            <IconInnerShadowTop class="size-5!" />
            <span class="text-base font-semibold">Acme Inc.</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <Pages />
      <Documents />
      <Tools />
    </SidebarContent>
    <SidebarFooter>
      <Account />
    </SidebarFooter>
  </Sidebar>
);
