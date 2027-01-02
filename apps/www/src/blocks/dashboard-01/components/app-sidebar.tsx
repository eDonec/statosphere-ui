import { NavDocuments } from "./nav-documents"
import { NavMain } from "./nav-main"
import { NavSecondary } from "./nav-secondary"
import { NavUser } from "./nav-user"
import {
  Sidebar,
  type SidebarProps,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@statosphere/ui/sidebar"
import { Icon } from "@statosphere/ui/icons"

const data = {
  user: {
    name: "Amira Haddad",
    email: "amira@example.com",
    avatar: "/avatars/amira.svg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "#",
      icon: (
        <Icon
          lucide="LayoutDashboardIcon"
          tabler="IconDashboard"
          hugeicons="DashboardSquare01Icon"
          phosphor="SquaresFourIcon"
          remixicon="RiDashboardLine"
        />
      ),
    },
    {
      title: "Lifecycle",
      url: "#",
      icon: (
        <Icon
          lucide="ListIcon"
          tabler="IconListDetails"
          hugeicons="Menu01Icon"
          phosphor="ListIcon"
          remixicon="RiListUnordered"
        />
      ),
    },
    {
      title: "Analytics",
      url: "#",
      icon: (
        <Icon
          lucide="ChartBarIcon"
          tabler="IconChartBar"
          hugeicons="ChartHistogramIcon"
          phosphor="ChartBarIcon"
          remixicon="RiBarChartLine"
        />
      ),
    },
    {
      title: "Projects",
      url: "#",
      icon: (
        <Icon
          lucide="FolderIcon"
          tabler="IconFolder"
          hugeicons="Folder01Icon"
          phosphor="FolderIcon"
          remixicon="RiFolderLine"
        />
      ),
    },
    {
      title: "Team",
      url: "#",
      icon: (
        <Icon
          lucide="UsersIcon"
          tabler="IconUsers"
          hugeicons="UserGroupIcon"
          phosphor="UsersIcon"
          remixicon="RiGroupLine"
        />
      ),
    },
  ],
  navClouds: [
    {
      title: "Capture",
      icon: (
        <Icon
          lucide="CameraIcon"
          tabler="IconCamera"
          hugeicons="Camera01Icon"
          phosphor="CameraIcon"
          remixicon="RiCameraLine"
        />
      ),
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: (
        <Icon
          lucide="FileTextIcon"
          tabler="IconFileDescription"
          hugeicons="File01Icon"
          phosphor="FileTextIcon"
          remixicon="RiFileTextLine"
        />
      ),
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: (
        <Icon
          lucide="FileTextIcon"
          tabler="IconFileAi"
          hugeicons="File01Icon"
          phosphor="FileTextIcon"
          remixicon="RiFileTextLine"
        />
      ),
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: (
        <Icon
          lucide="Settings2Icon"
          tabler="IconSettings"
          hugeicons="Settings05Icon"
          phosphor="GearIcon"
          remixicon="RiSettingsLine"
        />
      ),
    },
    {
      title: "Get Help",
      url: "#",
      icon: (
        <Icon
          lucide="CircleHelpIcon"
          tabler="IconHelp"
          hugeicons="HelpCircleIcon"
          phosphor="QuestionIcon"
          remixicon="RiQuestionLine"
        />
      ),
    },
    {
      title: "Search",
      url: "#",
      icon: (
        <Icon
          lucide="SearchIcon"
          tabler="IconSearch"
          hugeicons="SearchIcon"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
        />
      ),
    },
  ],
  documents: [
    {
      name: "Data Library",
      url: "#",
      icon: (
        <Icon
          lucide="DatabaseIcon"
          tabler="IconDatabase"
          hugeicons="Database01Icon"
          phosphor="DatabaseIcon"
          remixicon="RiDatabase2Line"
        />
      ),
    },
    {
      name: "Reports",
      url: "#",
      icon: (
        <Icon
          lucide="FileChartColumnIcon"
          tabler="IconReport"
          hugeicons="Analytics01Icon"
          phosphor="ChartLineIcon"
          remixicon="RiFileChartLine"
        />
      ),
    },
    {
      name: "Word Assistant",
      url: "#",
      icon: (
        <Icon
          lucide="FileIcon"
          tabler="IconFileWord"
          hugeicons="File01Icon"
          phosphor="FileIcon"
          remixicon="RiFileLine"
        />
      ),
    },
  ],
}
export function AppSidebar({ ...props }: SidebarProps) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              class="data-[slot=sidebar-menu-button]:p-1.5!"
              render={(props) => <a href="#" {...props} />}
            >
              <Icon
                lucide="CommandIcon"
                tabler="IconInnerShadowTop"
                hugeicons="CommandIcon"
                phosphor="CommandIcon"
                remixicon="RiCommandLine"
                class="size-5!"
              />
              <span class="text-base font-semibold">Acme Inc.</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} class="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
