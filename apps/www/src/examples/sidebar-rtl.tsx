import {
  BadgeCheckIcon,
  BellIcon,
  BookOpenIcon,
  BotIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  FolderIcon,
  Forward,
  FrameIcon,
  GalleryVerticalEndIcon,
  LogOutIcon,
  MapIcon,
  MoreHorizontalIcon,
  PieChartIcon,
  Settings2Icon,
  SparklesIcon,
  SquareTerminal,
  Trash2Icon,
} from "@statosphere/ui/icons/lucide";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@statosphere/ui/avatar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@statosphere/ui/collapsible";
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
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@statosphere/ui/sidebar";
import { Translation } from "../lib/language";

const texts = {
  en: {
    teamName: "Acme Inc",
    teamPlan: "Enterprise",
    platform: "Platform",
    projects: "Projects",
    viewProject: "View Project",
    shareProject: "Share Project",
    deleteProject: "Delete Project",
    more: "More",
    upgradeToPro: "Upgrade to Pro",
    account: "Account",
    billing: "Billing",
    notifications: "Notifications",
    logOut: "Log out",
    playground: "Playground",
    history: "History",
    starred: "Starred",
    settings: "Settings",
    models: "Models",
    genesis: "Genesis",
    explorer: "Explorer",
    quantum: "Quantum",
    documentation: "Documentation",
    introduction: "Introduction",
    getStarted: "Get Started",
    tutorials: "Tutorials",
    changelog: "Changelog",
    general: "General",
    team: "Team",
    limits: "Limits",
    designEngineering: "Design Engineering",
    salesMarketing: "Sales & Marketing",
    travel: "Travel",
  },
  ar: {
    teamName: "شركة أكمي",
    teamPlan: "المؤسسة",
    platform: "المنصة",
    projects: "المشاريع",
    viewProject: "عرض المشروع",
    shareProject: "مشاركة المشروع",
    deleteProject: "حذف المشروع",
    more: "المزيد",
    upgradeToPro: "ترقية إلى Pro",
    account: "الحساب",
    billing: "الفوترة",
    notifications: "الإشعارات",
    logOut: "تسجيل الخروج",
    playground: "ملعب",
    history: "السجل",
    starred: "المميز",
    settings: "الإعدادات",
    models: "النماذج",
    genesis: "جينيسيس",
    explorer: "إكسبلورر",
    quantum: "كوانتوم",
    documentation: "التوثيق",
    introduction: "مقدمة",
    getStarted: "ابدأ",
    tutorials: "الدروس",
    changelog: "سجل التغييرات",
    general: "عام",
    team: "الفريق",
    limits: "الحدود",
    designEngineering: "هندسة التصميم",
    salesMarketing: "المبيعات والتسويق",
    travel: "السفر",
  },
  he: {
    teamName: "אקמי בע״מ",
    teamPlan: "ארגוני",
    platform: "פלטפורמה",
    projects: "פרויקטים",
    viewProject: "הצג פרויקט",
    shareProject: "שתף פרויקט",
    deleteProject: "מחק פרויקט",
    more: "עוד",
    upgradeToPro: "שדרג ל-Pro",
    account: "חשבון",
    billing: "חיוב",
    notifications: "התראות",
    logOut: "התנתק",
    playground: "מגרש משחקים",
    history: "היסטוריה",
    starred: "מועדפים",
    settings: "הגדרות",
    models: "מודלים",
    genesis: "ג'נסיס",
    explorer: "אקספלורר",
    quantum: "קוונטום",
    documentation: "תיעוד",
    introduction: "מבוא",
    getStarted: "התחל",
    tutorials: "מדריכים",
    changelog: "יומן שינויים",
    general: "כללי",
    team: "צוות",
    limits: "מגבלות",
    designEngineering: "הנדסת עיצוב",
    salesMarketing: "מכירות ושיווק",
    travel: "נסיעות",
  },
};

export default function SidebarRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  const navMain = [
    {
      title: t.playground,
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      items: [
        { title: t.history, url: "#" },
        { title: t.starred, url: "#" },
        { title: t.settings, url: "#" },
      ],
    },
    {
      title: t.models,
      url: "#",
      icon: BotIcon,
      items: [
        { title: t.genesis, url: "#" },
        { title: t.explorer, url: "#" },
        { title: t.quantum, url: "#" },
      ],
    },
    {
      title: t.documentation,
      url: "#",
      icon: BookOpenIcon,
      items: [
        { title: t.introduction, url: "#" },
        { title: t.getStarted, url: "#" },
        { title: t.tutorials, url: "#" },
        { title: t.changelog, url: "#" },
      ],
    },
    {
      title: t.settings,
      url: "#",
      icon: Settings2Icon,
      items: [
        { title: t.general, url: "#" },
        { title: t.team, url: "#" },
        { title: t.billing, url: "#" },
        { title: t.limits, url: "#" },
      ],
    },
  ];

  const projects = [
    { name: t.designEngineering, url: "#", icon: FrameIcon },
    { name: t.salesMarketing, url: "#", icon: PieChartIcon },
    { name: t.travel, url: "#", icon: MapIcon },
  ];

  const user = {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  };

  return (
    <SidebarProvider dir={dir}>
      <Sidebar
        collapsible="icon"
        dir={dir}
        side={dir === "ltr" ? "left" : "right"}
        variant="floating"
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" render={(props) => <a href="#" {...props} />}>
                <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <GalleryVerticalEndIcon class="size-4" />
                </div>
                <div class="flex flex-col gap-0.5 leading-none">
                  <span class="font-medium">{t.teamName}</span>
                  <span class="">{t.teamPlan}</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{t.platform}</SidebarGroupLabel>
            <SidebarMenu>
              {navMain.map((item) => (
                <Collapsible
                  defaultOpen={item.isActive}
                  class="group/collapsible"
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger
                      render={<SidebarMenuButton tooltip={item.title} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                      <ChevronRightIcon class="ms-auto transition-transform duration-200 group-data-open/collapsible:rotate-90 rtl:rotate-180 rtl:group-data-open/collapsible:rotate-90" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items?.map((subItem) => (
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                              render={(props) => <a href={subItem.url} {...props} />}
                            >
                              <span>{subItem.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup class="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>{t.projects}</SidebarGroupLabel>
            <SidebarMenu>
              {projects.map((item) => (
                <SidebarMenuItem>
                  <SidebarMenuButton render={(props) => <a href={item.url} {...props} />}>
                    <item.icon />
                    <span>{item.name}</span>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={<SidebarMenuAction showOnHover />}
                    >
                      <MoreHorizontalIcon />
                      <span class="sr-only">{t.more}</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      class="w-48 rounded-lg max-md:side-bottom max-md:along-x-end"
                      side="inline-end"
                      align="start"
                      dir={dir}
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuItem>
                          <FolderIcon class="text-muted-foreground" />
                          <span>{t.viewProject}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Forward class="text-muted-foreground" />
                          <span>{t.shareProject}</span>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem>
                          <Trash2Icon class="text-muted-foreground" />
                          <span>{t.deleteProject}</span>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton class="text-sidebar-foreground/70">
                  <MoreHorizontalIcon class="text-sidebar-foreground/70" />
                  <span>{t.more}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton
                      size="lg"
                      class="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                    />
                  }
                >
                  <Avatar class="rounded-lg">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback class="rounded-lg">CN</AvatarFallback>
                  </Avatar>
                  <div class="grid flex-1 text-start text-sm leading-tight">
                    <span class="truncate font-medium">{user.name}</span>
                    <span class="truncate text-xs">{user.email}</span>
                  </div>
                  <ChevronsUpDownIcon class="ms-auto size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  class="w-(--anchor-width) min-w-56 rounded-lg max-md:side-bottom max-md:along-x-end"
                  side="inline-end"
                  align="end"
                  sideOffset={4}
                  dir={dir}
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel class="p-0 font-normal">
                      <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                        <Avatar>
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback class="rounded-lg">
                            CN
                          </AvatarFallback>
                        </Avatar>
                        <div class="grid flex-1 text-start text-sm leading-tight">
                          <span class="truncate font-medium">
                            {user.name}
                          </span>
                          <span class="truncate text-xs">{user.email}</span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem>
                      <SparklesIcon />
                      {t.upgradeToPro}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem>
                      <BadgeCheckIcon />
                      {t.account}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <CreditCardIcon />
                      {t.billing}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <BellIcon />
                      {t.notifications}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem>
                      <LogOutIcon />
                      {t.logOut}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header
          class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
          dir={dir}
        >
          <div class="flex items-center gap-2 px-4">
            <SidebarTrigger class="-ml-1" />
          </div>
        </header>
      </SidebarInset>
    </SidebarProvider>
  );
}
