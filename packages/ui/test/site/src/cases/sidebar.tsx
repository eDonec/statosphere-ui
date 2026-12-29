import { FrameIcon, MapIcon, PlusIcon } from "@statosphere/ui/icons/lucide";
import { Button } from "@statosphere/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarContext,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  type SidebarProps,
  SidebarProvider,
  type SidebarProviderProps,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@statosphere/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { TooltipProvider } from "@statosphere/ui/tooltip";
import { record } from "../record";

const Frame = ({ provider, children, ...props }: SidebarProps & { provider?: Omit<SidebarProviderProps, "open" | "onOpenChange" | "onClick"> }) => (
  <SidebarProvider {...provider}>
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarInput aria-label="Search" />
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarGroupAction>
            <PlusIcon />
            <span class="sr-only">Add project</span>
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive render={(props) => <a href="#design" {...props} />}>
                  <FrameIcon />
                  <span>Design</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>24</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" variant="outline">
                  <MapIcon />
                  <span>Travel</span>
                </SidebarMenuButton>
                <SidebarMenuAction showOnHover>
                  <PlusIcon />
                  <span class="sr-only">Add trip</span>
                </SidebarMenuAction>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton href="#lisbon" isActive>
                      <span>Lisbon</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Footer</SidebarFooter>
      <SidebarRail />
    </Sidebar>
    <SidebarInset>
      <SidebarTrigger />
      <button type="button">Page</button>
      <div class="h-[200vh]">{children}</div>
    </SidebarInset>
  </SidebarProvider>
);

export const Skeletons = () => (
  <SidebarProvider>
    <SidebarMenu>
      {[true, false, false].map((icon) => (
        <SidebarMenuItem>
          <SidebarMenuSkeleton showIcon={icon} />
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  </SidebarProvider>
);
export const Basic = () => <Frame />;
export const Closed = () => <Frame provider={{ defaultOpen: false }} />;
export const Icons = () => <Frame collapsible="icon" />;
export const IconsClosed = () => <Frame collapsible="icon" provider={{ defaultOpen: false }} />;
export const Right = () => <Frame side="right" />;
export const Floating = () => <Frame variant="floating" collapsible="icon" />;
export const Inset = () => <Frame variant="inset" />;
export const Fixed = () => <Frame collapsible="none" />;
export const Forgetful = () => <Frame provider={{ remember: false }} />;
export const Named = () => <Frame provider={{ remember: "second_sidebar" }} />;
export const Wide = () => <Frame class="top-10 h-20!" provider={{ style: { "--sidebar-width": "20rem", "--sidebar-width-mobile": "15rem" } }} />;
export const Rtl = () => (
  <div dir="rtl">
    <Frame side="right" dir="rtl" collapsible="icon" />
  </div>
);

export function Controlled() {
  let open = $state(true);
  let locked = $state(false);
  return (
    <SidebarProvider
      open={open}
      onOpenChange={(next) => {
        record("change", next);
        if (!locked) open = next;
      }}
    >
      <Sidebar>
        <SidebarContent>Content</SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <Button onClick={() => (open = !open)}>{open ? "Close" : "Open"}</Button>
        <Button onClick={() => (locked = !locked)}>Lock</Button>
      </SidebarInset>
    </SidebarProvider>
  );
}

function Controls() {
  const sidebar = $use(SidebarContext);
  return (
    <div>
      <output>{`${sidebar.open ? "expanded" : "collapsed"} ${sidebar.openMobile ? "shown" : "hidden"} ${sidebar.isMobile ? "small" : "large"}`}</output>
      <button type="button" onClick={() => (sidebar.open = false)}>Collapse</button>
      <button type="button" onClick={() => (sidebar.open = true)}>Expand</button>
      <button type="button" onClick={() => (sidebar.openMobile = true)}>Show</button>
      <button type="button" onClick={() => (sidebar.openMobile = false)}>Hide</button>
    </div>
  );
}

export function Refuses() {
  let last = $state("none");
  return (
    <SidebarProvider
      onOpenChange={(open, event) => {
        last = `${open} ${event.type}`;
        event.preventDefault();
      }}
    >
      <Sidebar>
        <SidebarContent>Content</SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <p>{last}</p>
        <Controls />
      </SidebarInset>
    </SidebarProvider>
  );
}

export const Hook = () => (
  <SidebarProvider onOpenChange={(open) => record("change", open)}>
    <Sidebar>
      <SidebarContent>
        <Controls />
      </SidebarContent>
    </Sidebar>
    <SidebarInset>
      <Controls />
      <button type="button" data-sidebar="trigger">Custom</button>
      <button type="button" data-sidebar="trigger" onClick={(event) => event.preventDefault()}>Refused</button>
    </SidebarInset>
  </SidebarProvider>
);

export const Tips = () => (
  <TooltipProvider>
    <SidebarProvider remember={false}>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="About Design">
                <FrameIcon />
                <span>Design</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton isActive tooltip={{ children: <b>About Travel</b>, side: "bottom", class: "text-lg" }} render={(props) => <a href="#travel" {...props} />}>
                <MapIcon />
                <span>Travel</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger render={<SidebarMenuButton tooltip="About Team" />}>
                  <PlusIcon />
                  <span>Team</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right">
                  <DropdownMenuItem>Acme</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  </TooltipProvider>
);

export const Folding = () => (
  <SidebarProvider>
    <Sidebar>
      <SidebarContent>
        <Collapsible>
          <SidebarGroup>
            <SidebarGroupLabel render={<CollapsibleTrigger />} class="text-sm">
              Help
            </SidebarGroupLabel>
            <CollapsibleContent>Answers</CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>
    </Sidebar>
  </SidebarProvider>
);

export const Hidden = () => (
  <div>
    <div class="hidden">
      <Frame provider={{ remember: false }} />
    </div>
    <Frame provider={{ remember: false }} />
  </div>
);

export const Two = () => (
  <SidebarProvider>
    <Sidebar>
      <SidebarContent>Outer</SidebarContent>
    </Sidebar>
    <SidebarInset>
      <SidebarTrigger>Outer trigger</SidebarTrigger>
      <SidebarProvider remember="inner">
        <Sidebar side="right">
          <SidebarContent>Inner</SidebarContent>
        </Sidebar>
        <SidebarInset>
          <SidebarTrigger>Inner trigger</SidebarTrigger>
        </SidebarInset>
      </SidebarProvider>
    </SidebarInset>
  </SidebarProvider>
);
