import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@statosphere/ui/avatar";
import { Badge } from "@statosphere/ui/badge";
import { BreadcrumbLink } from "@statosphere/ui/breadcrumb";
import { Button } from "@statosphere/ui/button";
import { ButtonGroup, ButtonGroupText } from "@statosphere/ui/button-group";
import { Collapsible, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxSeparator, ComboboxTrigger } from "@statosphere/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Item } from "@statosphere/ui/item";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@statosphere/ui/menubar";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@statosphere/ui/navigation-menu";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Progress, ProgressLabel, ProgressTrack, ProgressValue } from "@statosphere/ui/progress";
import { ScrollArea } from "@statosphere/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Separator } from "@statosphere/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupAction, SidebarGroupLabel, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider } from "@statosphere/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { Toggle } from "@statosphere/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

export const Following = () => {
  let on = $state(false);
  return (
    <div>
      <button type="button" data-testid="Turn" onClick={() => (on = !on)}>Turn</button>
      <SidebarProvider>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton data-testid="SidebarMenuButton" isActive={on} aria-pressed={on}>Plain</SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton data-testid="Tipped" tooltip="Tip" isActive={on} aria-pressed={on}>Tipped</SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton data-testid="TippedByProps" tooltip={{ children: "Tip", hidden: false }} isActive={on} aria-pressed={on}>Tipped by props</SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <Sidebar data-testid="Sidebar" aria-pressed={on}><SidebarContent>Away</SidebarContent></Sidebar>
        <Sidebar data-testid="FixedSidebar" collapsible="none" aria-pressed={on}><SidebarContent>Fixed</SidebarContent></Sidebar>
      </SidebarProvider>
      <Combobox>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList data-testid="ComboboxList" aria-pressed={on}><ComboboxItem value="one">One</ComboboxItem></ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Combobox inline>
        <ComboboxInput aria-label="Vegetable" />
        <ComboboxList data-testid="ComboboxListAlone" aria-pressed={on}><ComboboxItem value="one">One</ComboboxItem></ComboboxList>
      </Combobox>
    </div>
  );
};

export const AloneOwn = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Avatar data-testid="Avatar" onClick={() => record("Avatar")}><AvatarFallback>A</AvatarFallback></Avatar>
    <Badge data-testid="Badge" onClick={() => record("Badge")}>Badge</Badge>
    <BreadcrumbLink data-testid="BreadcrumbLink" onClick={() => record("BreadcrumbLink")}>Link</BreadcrumbLink>
    <Button data-testid="Button" onClick={() => record("Button")}>Button</Button>
    <Item data-testid="Item" onClick={() => record("Item")}>Item</Item>
    <ScrollArea data-testid="ScrollArea" onClick={() => record("ScrollArea")}>Area</ScrollArea>
    <ProgressTrack data-testid="ProgressTrack" onClick={() => record("ProgressTrack")}>Track</ProgressTrack>
    <Toggle data-testid="Toggle" onClick={() => record("Toggle")}>Toggle</Toggle>
    <div style="width: 100px; padding: 8px">
      <Separator data-testid="Separator" onClick={() => record("Separator")} />
    </div>
    <ButtonGroup>
      <ButtonGroupText data-testid="ButtonGroupText" onClick={() => record("ButtonGroupText")}>Text</ButtonGroupText>
    </ButtonGroup>
    <Progress value={50}>
      <ProgressLabel data-testid="ProgressLabel" onClick={() => record("ProgressLabel")}>Label</ProgressLabel>
      <ProgressValue data-testid="ProgressValue" onClick={() => record("ProgressValue")} />
    </Progress>
    <Accordion>
      <AccordionItem value="one">
        <AccordionTrigger data-testid="AccordionTrigger" onClick={() => record("AccordionTrigger")}>Question</AccordionTrigger>
        <AccordionContent data-testid="AccordionContent" onClick={() => record("AccordionContent")}>Answer</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Collapsible>
      <CollapsibleTrigger data-testid="CollapsibleTrigger" onClick={() => record("CollapsibleTrigger")}>More</CollapsibleTrigger>
    </Collapsible>
    <NavigationMenu>
      <NavigationMenuList data-testid="NavigationMenuList" onClick={() => record("NavigationMenuList")}><NavigationMenuItem value="one"><NavigationMenuLink href="#one">One</NavigationMenuLink></NavigationMenuItem></NavigationMenuList>
    </NavigationMenu>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="two" data-testid="NavigationMenuItem" onClick={() => record("NavigationMenuItem")}>Two</NavigationMenuItem>
        <NavigationMenuItem value="three">
          <NavigationMenuTrigger data-testid="NavigationMenuTrigger" onClick={() => record("NavigationMenuTrigger")}>Three</NavigationMenuTrigger>
          <NavigationMenuContent>Content</NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="four">
          <NavigationMenuLink data-testid="NavigationMenuLink" onClick={() => record("NavigationMenuLink")}>Four</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
    <Tabs defaultValue="one">
      <TabsList>
        <TabsTrigger value="one" data-testid="TabsTrigger" onClick={() => record("TabsTrigger")}>One</TabsTrigger>
      </TabsList>
    </Tabs>
    <Tooltip>
      <TooltipTrigger data-testid="TooltipTrigger" onClick={() => record("TooltipTrigger")}>Tip</TooltipTrigger>
      <TooltipContent>Content</TooltipContent>
    </Tooltip>
    <HoverCard>
      <HoverCardTrigger data-testid="HoverCardTrigger" onClick={() => record("HoverCardTrigger")}>Card</HoverCardTrigger>
      <HoverCardContent>Content</HoverCardContent>
    </HoverCard>
  </div>
);

export const SideOwn = () => (
  <SidebarProvider>
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel data-testid="SidebarGroupLabel" onClick={() => record("SidebarGroupLabel")}>Label</SidebarGroupLabel>
          <SidebarGroupAction data-testid="SidebarGroupAction" onClick={() => record("SidebarGroupAction")}>Add</SidebarGroupAction>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton data-testid="SidebarMenuButton" onClick={() => record("SidebarMenuButton")}>Plain</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Tip" data-testid="Tipped" onClick={() => record("Tipped")}>Tipped</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip={{ children: "Tip", hidden: false }} data-testid="TippedByProps" onClick={() => record("TippedByProps")}>Tipped by props</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>Row</SidebarMenuButton>
              <SidebarMenuAction data-testid="SidebarMenuAction" onClick={() => record("SidebarMenuAction")}>Act</SidebarMenuAction>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton data-testid="SidebarMenuSubButton" onClick={() => record("SidebarMenuSubButton")}>Sub</SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  </SidebarProvider>
);

export const FramesOwn = () => (
  <div>
    <Menubar data-testid="Menubar" onClick={() => record("Menubar")}><MenubarMenu><MenubarTrigger>File</MenubarTrigger></MenubarMenu></Menubar>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="one">
          <NavigationMenuTrigger>One</NavigationMenuTrigger>
          <NavigationMenuContent data-testid="NavigationMenuContent" onClick={() => record("NavigationMenuContent")}>Content</NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
    <Combobox>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList data-testid="ComboboxList" onClick={() => record("ComboboxList")}><ComboboxItem value="one">One</ComboboxItem></ComboboxList>
      </ComboboxContent>
    </Combobox>
    <Combobox inline>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxList data-testid="ComboboxListAlone" onClick={() => record("ComboboxListAlone")}><ComboboxItem value="one">One</ComboboxItem></ComboboxList>
    </Combobox>
    <SidebarProvider>
      <Sidebar data-testid="Sidebar" onClick={() => record("Sidebar")}><SidebarContent>Away</SidebarContent></Sidebar>
    </SidebarProvider>
    <SidebarProvider>
      <Sidebar collapsible="none" data-testid="FixedSidebar" onClick={() => record("FixedSidebar")}><SidebarContent>Fixed</SidebarContent></Sidebar>
    </SidebarProvider>
  </div>
);

export const OpenersOwn = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Dialog>
      <DialogTrigger data-testid="DialogTrigger" onClick={() => record("DialogTrigger")}>Dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle data-testid="DialogTitle" onClick={() => record("DialogTitle")}>Title</DialogTitle>
        <DialogDescription data-testid="DialogDescription" onClick={() => record("DialogDescription")}>Description</DialogDescription>
        <DialogClose data-testid="DialogClose" onClick={() => record("DialogClose")}>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <AlertDialog>
      <AlertDialogTrigger data-testid="AlertDialogTrigger" onClick={() => record("AlertDialogTrigger")}>AlertDialog</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle data-testid="AlertDialogTitle" onClick={() => record("AlertDialogTitle")}>Title</AlertDialogTitle>
        <AlertDialogDescription data-testid="AlertDialogDescription" onClick={() => record("AlertDialogDescription")}>Description</AlertDialogDescription>
        <AlertDialogCancel data-testid="AlertDialogCancel" onClick={() => record("AlertDialogCancel")}>Close</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
    <Sheet>
      <SheetTrigger data-testid="SheetTrigger" onClick={() => record("SheetTrigger")}>Sheet</SheetTrigger>
      <SheetContent>
        <SheetTitle data-testid="SheetTitle" onClick={() => record("SheetTitle")}>Title</SheetTitle>
        <SheetDescription data-testid="SheetDescription" onClick={() => record("SheetDescription")}>Description</SheetDescription>
        <SheetClose data-testid="SheetClose" onClick={() => record("SheetClose")}>Close</SheetClose>
      </SheetContent>
    </Sheet>
    <Drawer>
      <DrawerTrigger data-testid="DrawerTrigger" onClick={() => record("DrawerTrigger")}>Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle data-testid="DrawerTitle" onClick={() => record("DrawerTitle")}>Title</DrawerTitle>
        <DrawerDescription data-testid="DrawerDescription" onClick={() => record("DrawerDescription")}>Description</DrawerDescription>
        <DrawerClose data-testid="DrawerClose" onClick={() => record("DrawerClose")}>Close</DrawerClose>
      </DrawerContent>
    </Drawer>
    <Popover>
      <PopoverTrigger data-testid="PopoverTrigger" onClick={() => record("PopoverTrigger")}>Popover</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle data-testid="PopoverTitle" onClick={() => record("PopoverTitle")}>Title</PopoverTitle>
        <PopoverDescription data-testid="PopoverDescription" onClick={() => record("PopoverDescription")}>Description</PopoverDescription>
      </PopoverContent>
    </Popover>
    <DropdownMenu>
      <DropdownMenuTrigger data-testid="DropdownMenuTrigger" onClick={() => record("DropdownMenuTrigger")}>Menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup data-testid="DropdownMenuGroup" onClick={() => record("DropdownMenuGroup")}><DropdownMenuItem>In a group</DropdownMenuItem></DropdownMenuGroup>
        <DropdownMenuItem data-testid="DropdownMenuItem" onClick={() => record("DropdownMenuItem")}>Item</DropdownMenuItem>
        <DropdownMenuSeparator data-testid="DropdownMenuSeparator" onClick={() => record("DropdownMenuSeparator")} />
      </DropdownMenuContent>
    </DropdownMenu>
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger data-testid="MenubarTrigger" onClick={() => record("MenubarTrigger")}>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Item</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
    <ContextMenu>
      <ContextMenuTrigger data-testid="ContextMenuTrigger" onClick={() => record("ContextMenuTrigger")}>Area</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem data-testid="ContextMenuItem" onClick={() => record("ContextMenuItem")}>Item</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
    <Select>
      <SelectTrigger aria-label="Select" data-testid="SelectTrigger" onClick={() => record("SelectTrigger")}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="one" data-testid="SelectItem" onClick={() => record("SelectItem")}>One</SelectItem>
        <SelectSeparator data-testid="SelectSeparator" onClick={() => record("SelectSeparator")} />
      </SelectContent>
    </Select>
    <Combobox>
      <ComboboxTrigger aria-label="Combobox" data-testid="ComboboxTrigger" onClick={() => record("ComboboxTrigger")}>Combobox</ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" showTrigger={false} />
        <ComboboxEmpty data-testid="ComboboxEmpty" onClick={() => record("ComboboxEmpty")}>None</ComboboxEmpty>
        <ComboboxList>
          <ComboboxItem value="one" data-testid="ComboboxItem" onClick={() => record("ComboboxItem")}>One</ComboboxItem>
        </ComboboxList>
        <ComboboxSeparator data-testid="ComboboxSeparator" onClick={() => record("ComboboxSeparator")} />
      </ComboboxContent>
    </Combobox>
  </div>
);

export const AloneElement = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Avatar data-testid="Avatar" render={<div class="given" />} onClick={() => record("Avatar")}><AvatarFallback>A</AvatarFallback></Avatar>
    <Badge data-testid="Badge" render={<div class="given" />} onClick={() => record("Badge")}>Badge</Badge>
    <BreadcrumbLink data-testid="BreadcrumbLink" render={<a href="#given" class="given" />} onClick={() => record("BreadcrumbLink")}>Link</BreadcrumbLink>
    <Button>Button</Button>
    <Item data-testid="Item" render={<div class="given" />} onClick={() => record("Item")}>Item</Item>
    <ScrollArea data-testid="ScrollArea" render={<div class="given" />} onClick={() => record("ScrollArea")}>Area</ScrollArea>
    <ProgressTrack data-testid="ProgressTrack" render={<div class="given" />} onClick={() => record("ProgressTrack")}>Track</ProgressTrack>
    <Toggle>Toggle</Toggle>
    <div style="width: 100px; padding: 8px">
      <Separator data-testid="Separator" render={<div class="given" />} onClick={() => record("Separator")} />
    </div>
    <ButtonGroup>
      <ButtonGroupText data-testid="ButtonGroupText" render={<div class="given" />} onClick={() => record("ButtonGroupText")}>Text</ButtonGroupText>
    </ButtonGroup>
    <Progress value={50}>
      <ProgressLabel data-testid="ProgressLabel" render={<div class="given" />} onClick={() => record("ProgressLabel")}>Label</ProgressLabel>
      <ProgressValue data-testid="ProgressValue" render={<div class="given" />} onClick={() => record("ProgressValue")} />
    </Progress>
    <Accordion>
      <AccordionItem value="one">
        <AccordionTrigger data-testid="AccordionTrigger" render={<summary class="given" />} onClick={() => record("AccordionTrigger")}>Question</AccordionTrigger>
        <AccordionContent data-testid="AccordionContent" render={<div class="given" />} onClick={() => record("AccordionContent")}>Answer</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Collapsible>
      <CollapsibleTrigger data-testid="CollapsibleTrigger" render={<button type="button" class="given" />} onClick={() => record("CollapsibleTrigger")}>More</CollapsibleTrigger>
    </Collapsible>
    <NavigationMenu>
      <NavigationMenuList data-testid="NavigationMenuList" render={<div class="given" />} onClick={() => record("NavigationMenuList")}><NavigationMenuItem value="one"><NavigationMenuLink href="#one">One</NavigationMenuLink></NavigationMenuItem></NavigationMenuList>
    </NavigationMenu>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="two" data-testid="NavigationMenuItem" render={<div class="given" />} onClick={() => record("NavigationMenuItem")}>Two</NavigationMenuItem>
        <NavigationMenuItem value="three">
          <NavigationMenuTrigger data-testid="NavigationMenuTrigger" render={<button type="button" class="given" />} onClick={() => record("NavigationMenuTrigger")}>Three</NavigationMenuTrigger>
          <NavigationMenuContent>Content</NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="four">
          <NavigationMenuLink data-testid="NavigationMenuLink" render={<a href="#given" class="given" />} onClick={() => record("NavigationMenuLink")}>Four</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
    <Tabs defaultValue="one">
      <TabsList>
        <TabsTrigger value="one" data-testid="TabsTrigger" render={<button type="button" class="given" />} onClick={() => record("TabsTrigger")}>One</TabsTrigger>
      </TabsList>
    </Tabs>
    <Tooltip>
      <TooltipTrigger data-testid="TooltipTrigger" render={<button type="button" class="given" />} onClick={() => record("TooltipTrigger")}>Tip</TooltipTrigger>
      <TooltipContent>Content</TooltipContent>
    </Tooltip>
    <HoverCard>
      <HoverCardTrigger data-testid="HoverCardTrigger" render={<a href="#given" class="given" />} onClick={() => record("HoverCardTrigger")}>Card</HoverCardTrigger>
      <HoverCardContent>Content</HoverCardContent>
    </HoverCard>
  </div>
);

export const SideElement = () => (
  <SidebarProvider>
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel data-testid="SidebarGroupLabel" render={<div class="given" />} onClick={() => record("SidebarGroupLabel")}>Label</SidebarGroupLabel>
          <SidebarGroupAction data-testid="SidebarGroupAction" render={<button type="button" class="given" />} onClick={() => record("SidebarGroupAction")}>Add</SidebarGroupAction>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton data-testid="SidebarMenuButton" render={<a href="#given" class="given" />} onClick={() => record("SidebarMenuButton")}>Plain</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Tip" data-testid="Tipped" render={<a href="#given" class="given" />} onClick={() => record("Tipped")}>Tipped</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip={{ children: "Tip", hidden: false }} data-testid="TippedByProps" render={<a href="#given" class="given" />} onClick={() => record("TippedByProps")}>Tipped by props</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>Row</SidebarMenuButton>
              <SidebarMenuAction data-testid="SidebarMenuAction" render={<button type="button" class="given" />} onClick={() => record("SidebarMenuAction")}>Act</SidebarMenuAction>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton data-testid="SidebarMenuSubButton" render={<a href="#given" class="given" />} onClick={() => record("SidebarMenuSubButton")}>Sub</SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  </SidebarProvider>
);

export const FramesElement = () => (
  <div>
    <Menubar data-testid="Menubar" render={<div class="given" />} onClick={() => record("Menubar")}><MenubarMenu><MenubarTrigger>File</MenubarTrigger></MenubarMenu></Menubar>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="one">
          <NavigationMenuTrigger>One</NavigationMenuTrigger>
          <NavigationMenuContent data-testid="NavigationMenuContent" render={<div class="given" />} onClick={() => record("NavigationMenuContent")}>Content</NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
    <Combobox>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList data-testid="ComboboxList" render={<div class="given" />} onClick={() => record("ComboboxList")}><ComboboxItem value="one">One</ComboboxItem></ComboboxList>
      </ComboboxContent>
    </Combobox>
    <Combobox inline>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxList data-testid="ComboboxListAlone" render={<div class="given" />} onClick={() => record("ComboboxListAlone")}><ComboboxItem value="one">One</ComboboxItem></ComboboxList>
    </Combobox>
    <SidebarProvider>
      <Sidebar><SidebarContent>Away</SidebarContent></Sidebar>
    </SidebarProvider>
    <SidebarProvider>
      <Sidebar collapsible="none"><SidebarContent>Fixed</SidebarContent></Sidebar>
    </SidebarProvider>
  </div>
);

export const OpenersElement = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Dialog>
      <DialogTrigger data-testid="DialogTrigger" render={<button type="button" class="given" />} onClick={() => record("DialogTrigger")}>Dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle data-testid="DialogTitle" render={<div class="given" />} onClick={() => record("DialogTitle")}>Title</DialogTitle>
        <DialogDescription data-testid="DialogDescription" render={<div class="given" />} onClick={() => record("DialogDescription")}>Description</DialogDescription>
        <DialogClose data-testid="DialogClose" render={<button type="button" class="given" />} onClick={() => record("DialogClose")}>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <AlertDialog>
      <AlertDialogTrigger data-testid="AlertDialogTrigger" render={<button type="button" class="given" />} onClick={() => record("AlertDialogTrigger")}>AlertDialog</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle data-testid="AlertDialogTitle" render={<div class="given" />} onClick={() => record("AlertDialogTitle")}>Title</AlertDialogTitle>
        <AlertDialogDescription data-testid="AlertDialogDescription" render={<div class="given" />} onClick={() => record("AlertDialogDescription")}>Description</AlertDialogDescription>
        <AlertDialogCancel data-testid="AlertDialogCancel" render={<button type="button" class="given" />} onClick={() => record("AlertDialogCancel")}>Close</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
    <Sheet>
      <SheetTrigger data-testid="SheetTrigger" render={<button type="button" class="given" />} onClick={() => record("SheetTrigger")}>Sheet</SheetTrigger>
      <SheetContent>
        <SheetTitle data-testid="SheetTitle" render={<div class="given" />} onClick={() => record("SheetTitle")}>Title</SheetTitle>
        <SheetDescription data-testid="SheetDescription" render={<div class="given" />} onClick={() => record("SheetDescription")}>Description</SheetDescription>
        <SheetClose data-testid="SheetClose" render={<button type="button" class="given" />} onClick={() => record("SheetClose")}>Close</SheetClose>
      </SheetContent>
    </Sheet>
    <Drawer>
      <DrawerTrigger data-testid="DrawerTrigger" render={<button type="button" class="given" />} onClick={() => record("DrawerTrigger")}>Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle data-testid="DrawerTitle" render={<div class="given" />} onClick={() => record("DrawerTitle")}>Title</DrawerTitle>
        <DrawerDescription data-testid="DrawerDescription" render={<div class="given" />} onClick={() => record("DrawerDescription")}>Description</DrawerDescription>
        <DrawerClose data-testid="DrawerClose" render={<button type="button" class="given" />} onClick={() => record("DrawerClose")}>Close</DrawerClose>
      </DrawerContent>
    </Drawer>
    <Popover>
      <PopoverTrigger data-testid="PopoverTrigger" render={<button type="button" class="given" />} onClick={() => record("PopoverTrigger")}>Popover</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle data-testid="PopoverTitle" render={<div class="given" />} onClick={() => record("PopoverTitle")}>Title</PopoverTitle>
        <PopoverDescription data-testid="PopoverDescription" render={<div class="given" />} onClick={() => record("PopoverDescription")}>Description</PopoverDescription>
      </PopoverContent>
    </Popover>
    <DropdownMenu>
      <DropdownMenuTrigger data-testid="DropdownMenuTrigger" render={<button type="button" class="given" />} onClick={() => record("DropdownMenuTrigger")}>Menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup data-testid="DropdownMenuGroup" render={<div class="given" />} onClick={() => record("DropdownMenuGroup")}><DropdownMenuItem>In a group</DropdownMenuItem></DropdownMenuGroup>
        <DropdownMenuItem data-testid="DropdownMenuItem" render={<a href="#given" class="given" />} onClick={() => record("DropdownMenuItem")}>Item</DropdownMenuItem>
        <DropdownMenuSeparator data-testid="DropdownMenuSeparator" render={<div class="given" />} onClick={() => record("DropdownMenuSeparator")} />
      </DropdownMenuContent>
    </DropdownMenu>
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger data-testid="MenubarTrigger" render={<button type="button" class="given" />} onClick={() => record("MenubarTrigger")}>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Item</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
    <ContextMenu>
      <ContextMenuTrigger data-testid="ContextMenuTrigger" render={<div class="given" />} onClick={() => record("ContextMenuTrigger")}>Area</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem data-testid="ContextMenuItem" render={<a href="#given" class="given" />} onClick={() => record("ContextMenuItem")}>Item</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
    <Select>
      <SelectTrigger aria-label="Select" data-testid="SelectTrigger" render={<button type="button" class="given" />} onClick={() => record("SelectTrigger")}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="one" data-testid="SelectItem" render={<div class="given" />} onClick={() => record("SelectItem")}>One</SelectItem>
        <SelectSeparator data-testid="SelectSeparator" render={<div class="given" />} onClick={() => record("SelectSeparator")} />
      </SelectContent>
    </Select>
    <Combobox>
      <ComboboxTrigger aria-label="Combobox" data-testid="ComboboxTrigger" render={<button type="button" class="given" />} onClick={() => record("ComboboxTrigger")}>Combobox</ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" showTrigger={false} />
        <ComboboxEmpty data-testid="ComboboxEmpty" render={<div class="given" />} onClick={() => record("ComboboxEmpty")}>None</ComboboxEmpty>
        <ComboboxList>
          <ComboboxItem value="one" data-testid="ComboboxItem" render={<div class="given" />} onClick={() => record("ComboboxItem")}>One</ComboboxItem>
        </ComboboxList>
        <ComboboxSeparator data-testid="ComboboxSeparator" render={<div class="given" />} onClick={() => record("ComboboxSeparator")} />
      </ComboboxContent>
    </Combobox>
  </div>
);

export const AlonePart = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Avatar><AvatarFallback>A</AvatarFallback></Avatar>
    <Badge>Badge</Badge>
    <BreadcrumbLink>Link</BreadcrumbLink>
    <Item>Item</Item>
    <ScrollArea>Area</ScrollArea>
    <ProgressTrack>Track</ProgressTrack>
    <div style="width: 100px; padding: 8px">
      <Separator />
    </div>
    <ButtonGroup>
      <ButtonGroupText>Text</ButtonGroupText>
    </ButtonGroup>
    <Progress value={50}>
      <ProgressLabel>Label</ProgressLabel>
      <ProgressValue />
    </Progress>
    <Accordion>
      <AccordionItem value="one">
        <AccordionContent>Answer</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Collapsible>
      <CollapsibleTrigger data-testid="CollapsibleTrigger" render={<Button variant="outline" />} onClick={() => record("CollapsibleTrigger")}>More</CollapsibleTrigger>
    </Collapsible>
    <NavigationMenu>
      <NavigationMenuList><NavigationMenuItem value="one"><NavigationMenuLink href="#one">One</NavigationMenuLink></NavigationMenuItem></NavigationMenuList>
    </NavigationMenu>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="two">Two</NavigationMenuItem>
        <NavigationMenuItem value="three">
          <NavigationMenuTrigger data-testid="NavigationMenuTrigger" render={<Button variant="outline" />} onClick={() => record("NavigationMenuTrigger")}>Three</NavigationMenuTrigger>
          <NavigationMenuContent>Content</NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="four">
          <NavigationMenuLink>Four</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
    <Tabs defaultValue="one">
      <TabsList>
        <TabsTrigger value="one" data-testid="TabsTrigger" render={<Button variant="outline" />} onClick={() => record("TabsTrigger")}>One</TabsTrigger>
      </TabsList>
    </Tabs>
    <Tooltip>
      <TooltipTrigger data-testid="TooltipTrigger" render={<Button variant="outline" />} onClick={() => record("TooltipTrigger")}>Tip</TooltipTrigger>
      <TooltipContent>Content</TooltipContent>
    </Tooltip>
    <HoverCard>
      <HoverCardTrigger>Card</HoverCardTrigger>
      <HoverCardContent>Content</HoverCardContent>
    </HoverCard>
  </div>
);

export const SidePart = () => (
  <SidebarProvider>
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Label</SidebarGroupLabel>
          <SidebarGroupAction data-testid="SidebarGroupAction" render={<Button variant="outline" />} onClick={() => record("SidebarGroupAction")}>Add</SidebarGroupAction>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton data-testid="SidebarMenuButton" render={<Button variant="outline" />} onClick={() => record("SidebarMenuButton")}>Plain</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Tip" data-testid="Tipped" render={<Button variant="outline" />} onClick={() => record("Tipped")}>Tipped</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip={{ children: "Tip", hidden: false }} data-testid="TippedByProps" render={<Button variant="outline" />} onClick={() => record("TippedByProps")}>Tipped by props</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>Row</SidebarMenuButton>
              <SidebarMenuAction data-testid="SidebarMenuAction" render={<Button variant="outline" />} onClick={() => record("SidebarMenuAction")}>Act</SidebarMenuAction>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton>Sub</SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  </SidebarProvider>
);

export const OpenersPart = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Dialog>
      <DialogTrigger data-testid="DialogTrigger" render={<Button variant="outline" />} onClick={() => record("DialogTrigger")}>Dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description</DialogDescription>
        <DialogClose data-testid="DialogClose" render={<Button variant="outline" />} onClick={() => record("DialogClose")}>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <AlertDialog>
      <AlertDialogTrigger data-testid="AlertDialogTrigger" render={<Button variant="outline" />} onClick={() => record("AlertDialogTrigger")}>AlertDialog</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogDescription>Description</AlertDialogDescription>
        <AlertDialogCancel data-testid="AlertDialogCancel" render={<Button variant="outline" />} onClick={() => record("AlertDialogCancel")}>Close</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
    <Sheet>
      <SheetTrigger data-testid="SheetTrigger" render={<Button variant="outline" />} onClick={() => record("SheetTrigger")}>Sheet</SheetTrigger>
      <SheetContent>
        <SheetTitle>Title</SheetTitle>
        <SheetDescription>Description</SheetDescription>
        <SheetClose data-testid="SheetClose" render={<Button variant="outline" />} onClick={() => record("SheetClose")}>Close</SheetClose>
      </SheetContent>
    </Sheet>
    <Drawer>
      <DrawerTrigger data-testid="DrawerTrigger" render={<Button variant="outline" />} onClick={() => record("DrawerTrigger")}>Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Title</DrawerTitle>
        <DrawerDescription>Description</DrawerDescription>
        <DrawerClose data-testid="DrawerClose" render={<Button variant="outline" />} onClick={() => record("DrawerClose")}>Close</DrawerClose>
      </DrawerContent>
    </Drawer>
    <Popover>
      <PopoverTrigger data-testid="PopoverTrigger" render={<Button variant="outline" />} onClick={() => record("PopoverTrigger")}>Popover</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Title</PopoverTitle>
        <PopoverDescription>Description</PopoverDescription>
      </PopoverContent>
    </Popover>
    <DropdownMenu>
      <DropdownMenuTrigger data-testid="DropdownMenuTrigger" render={<Button variant="outline" />} onClick={() => record("DropdownMenuTrigger")}>Menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup><DropdownMenuItem>In a group</DropdownMenuItem></DropdownMenuGroup>
        <DropdownMenuItem>Item</DropdownMenuItem>
        <DropdownMenuSeparator />
      </DropdownMenuContent>
    </DropdownMenu>
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger data-testid="MenubarTrigger" render={<Button variant="outline" />} onClick={() => record("MenubarTrigger")}>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Item</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
    <ContextMenu>
      <ContextMenuTrigger>Area</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Item</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
    <Select>
      <SelectTrigger aria-label="Select" data-testid="SelectTrigger" render={<Button variant="outline" />} onClick={() => record("SelectTrigger")}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="one">One</SelectItem>
        <SelectSeparator />
      </SelectContent>
    </Select>
    <Combobox>
      <ComboboxTrigger aria-label="Combobox" data-testid="ComboboxTrigger" render={<Button variant="outline" />} onClick={() => record("ComboboxTrigger")}>Combobox</ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" showTrigger={false} />
        <ComboboxEmpty>None</ComboboxEmpty>
        <ComboboxList>
          <ComboboxItem value="one">One</ComboboxItem>
        </ComboboxList>
        <ComboboxSeparator />
      </ComboboxContent>
    </Combobox>
  </div>
);
