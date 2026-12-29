import type { Children } from "statosphere";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Button } from "@statosphere/ui/button";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { Dialog, DialogClose, DialogContent, type DialogProps, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger, type DrawerProps } from "@statosphere/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@statosphere/ui/menubar";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuList, NavigationMenuTrigger } from "@statosphere/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger, type PopoverTriggerProps } from "@statosphere/ui/popover";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { Sidebar, SidebarProvider, SidebarTrigger } from "@statosphere/ui/sidebar";
import { Switch } from "@statosphere/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { Toggle } from "@statosphere/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import { record } from "../record";

const own = (event: Event): void => {
  record("log", "own");
  if ((globalThis as { refuse?: boolean }).refuse) event.preventDefault();
};
const change = (): void => record("log", "change");

export const Toggles = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Accordion onValueChange={change}>
      <AccordionItem>
        <AccordionTrigger data-testid="AccordionTrigger" onClick={(event) => own(event)}>Accordion</AccordionTrigger>
        <AccordionContent>Content</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Accordion data-testid="Accordion" onClick={(event) => own(event)} onValueChange={change}>
      <AccordionItem>
        <AccordionTrigger>All of it</AccordionTrigger>
        <AccordionContent>Content</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Accordion onValueChange={change}>
      <AccordionItem data-testid="AccordionItem" onClick={(event) => own(event)}>
        <AccordionTrigger>An item</AccordionTrigger>
        <AccordionContent>Content</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Collapsible onOpenChange={change}>
      <CollapsibleTrigger data-testid="CollapsibleTrigger" onClick={(event) => own(event)}>Collapsible</CollapsibleTrigger>
      <CollapsibleContent>Content</CollapsibleContent>
    </Collapsible>
    <Collapsible data-testid="Collapsible" onClick={(event) => own(event)} onOpenChange={change}>
      <CollapsibleTrigger>All of it too</CollapsibleTrigger>
      <CollapsibleContent>Content</CollapsibleContent>
    </Collapsible>
    <Checkbox aria-label="Checkbox" data-testid="Checkbox" onClick={(event) => own(event)} onCheckedChange={change} />
    <Switch aria-label="Switch" data-testid="Switch" onClick={(event) => own(event)} onCheckedChange={change} />
    <RadioGroup defaultValue="one" onValueChange={change}>
      <RadioGroupItem value="one" aria-label="One" />
      <RadioGroupItem value="two" aria-label="Two" data-testid="RadioGroupItem" onClick={(event) => own(event)} />
    </RadioGroup>
    <Toggle data-testid="Toggle" onClick={(event) => own(event)} onPressedChange={change}>Toggle</Toggle>
    <ToggleGroup aria-label="Toggles" onValueChange={change}>
      <ToggleGroupItem value="one" data-testid="ToggleGroupItem" onClick={(event) => own(event)}>In a group</ToggleGroupItem>
    </ToggleGroup>
    <Tabs defaultValue="one" onValueChange={change}>
      <TabsList>
        <TabsTrigger value="one">One</TabsTrigger>
        <TabsTrigger value="two" data-testid="TabsTrigger" onClick={(event) => own(event)}>Two</TabsTrigger>
      </TabsList>
      <TabsContent value="one">First</TabsContent>
      <TabsContent value="two">Second</TabsContent>
    </Tabs>
  </div>
);

export const Side = () => (
  <SidebarProvider onOpenChange={change}>
    <Sidebar>Content</Sidebar>
    <SidebarTrigger data-testid="SidebarTrigger" onClick={(event) => own(event)} />
  </SidebarProvider>
);

export const Openers = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Dialog onOpenChange={change}>
      <DialogTrigger data-testid="DialogTrigger" onClick={(event) => own(event)}>Dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle>Dialog</DialogTitle>
        <DialogClose data-testid="DialogClose" onClick={(event) => own(event)}>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <AlertDialog onOpenChange={change}>
      <AlertDialogTrigger data-testid="AlertDialogTrigger" onClick={(event) => own(event)}>Alert</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Alert</AlertDialogTitle>
        <AlertDialogCancel data-testid="AlertDialogCancel" onClick={(event) => own(event)}>Cancel</AlertDialogCancel>
        <AlertDialogAction>Go</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
    <Sheet onOpenChange={change}>
      <SheetTrigger data-testid="SheetTrigger" onClick={(event) => own(event)}>Sheet</SheetTrigger>
      <SheetContent><SheetTitle>Sheet</SheetTitle></SheetContent>
    </Sheet>
    <Drawer onOpenChange={change}>
      <DrawerTrigger data-testid="DrawerTrigger" onClick={(event) => own(event)}>Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Drawer</DrawerTitle>
        <DrawerClose data-testid="DrawerClose" onClick={(event) => own(event)}>Close</DrawerClose>
      </DrawerContent>
    </Drawer>
    <Popover onOpenChange={change}>
      <PopoverTrigger data-testid="PopoverTrigger" onClick={(event) => own(event)}>Popover</PopoverTrigger>
      <PopoverContent><PopoverTitle>Popover</PopoverTitle></PopoverContent>
    </Popover>
    <DropdownMenu onOpenChange={change}>
      <DropdownMenuTrigger data-testid="DropdownMenuTrigger" onPointerDown={(event) => own(event)} onKeyDown={(event) => own(event)}>Menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem data-testid="DropdownMenuItem" onClick={(event) => own(event)}>Item</DropdownMenuItem>
        <DropdownMenuCheckboxItem data-testid="DropdownMenuCheckboxItem" onClick={(event) => own(event)} onCheckedChange={change}>Check</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup defaultValue="one" onValueChange={change}>
          <DropdownMenuRadioItem value="one">One</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="two" data-testid="DropdownMenuRadioItem" onClick={(event) => own(event)}>Two</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger openOnHover={false} data-testid="DropdownMenuSubTrigger" onClick={(event) => own(event)}>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent><DropdownMenuItem>Inner</DropdownMenuItem></DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
    <ContextMenu onOpenChange={change}>
      <ContextMenuTrigger data-testid="ContextMenuTrigger" onContextMenu={(event) => own(event)}>Area</ContextMenuTrigger>
      <ContextMenuContent><ContextMenuItem>Item</ContextMenuItem></ContextMenuContent>
    </ContextMenu>
    <Select defaultValue="one" onOpenChange={change} onValueChange={change}>
      <SelectTrigger aria-label="Select" data-testid="SelectTrigger" onPointerDown={(event) => own(event)} onKeyDown={(event) => own(event)}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="one">One</SelectItem>
        <SelectItem value="two" data-testid="SelectItem" onClick={(event) => own(event)}>Two</SelectItem>
      </SelectContent>
    </Select>
    <Combobox onOpenChange={change} onValueChange={change}>
      <ComboboxInput aria-label="Combobox" data-testid="ComboboxInput" onKeyDown={(event) => own(event)} />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="one">One</ComboboxItem>
          <ComboboxItem value="two" data-testid="ComboboxItem" onClick={(event) => own(event)}>Two</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger data-testid="NavigationMenuTrigger" onClick={(event) => own(event)}>Navigation</NavigationMenuTrigger>
          <NavigationMenuContent>Content</NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
);

export const Keys = () => (
  <div style="display: grid; gap: 16px; justify-items: start">
    <Accordion onValueChange={change}>
      <AccordionItem>
        <AccordionTrigger data-testid="AccordionTrigger" onKeyDown={(event) => own(event)}>Accordion</AccordionTrigger>
        <AccordionContent>Content</AccordionContent>
      </AccordionItem>
    </Accordion>
    <RadioGroup data-testid="RadioGroup" defaultValue="one" onKeyDown={(event) => own(event)} onValueChange={change}>
      <RadioGroupItem value="one" aria-label="One" />
      <RadioGroupItem value="two" aria-label="Two" />
    </RadioGroup>
    <ToggleGroup aria-label="Toggles" onValueChange={change}>
      <ToggleGroupItem value="one" data-testid="ToggleGroupItem" onKeyDown={(event) => own(event)}>One</ToggleGroupItem>
      <ToggleGroupItem value="two">Two</ToggleGroupItem>
    </ToggleGroup>
    <Tabs defaultValue="one" onValueChange={change}>
      <TabsList>
        <TabsTrigger value="one" data-testid="TabsTrigger" onKeyDown={(event) => own(event)}>One</TabsTrigger>
        <TabsTrigger value="two">Two</TabsTrigger>
      </TabsList>
      <TabsContent value="one">First</TabsContent>
      <TabsContent value="two">Second</TabsContent>
    </Tabs>
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger data-testid="MenubarTrigger" onKeyDown={(event) => own(event)}>File</MenubarTrigger>
        <MenubarContent><MenubarItem>Open</MenubarItem></MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
      </MenubarMenu>
    </Menubar>
  </div>
);

function Around({ children }: { children: Children }) {
  return (
    <div style="display: grid; gap: 16px; justify-items: start">
      <button type="button">Before</button>
      {children}
      <button type="button">After</button>
    </div>
  );
}

const Loose = (props: DialogProps) => (
  <Around>
    <Dialog modal={false} {...props}>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogTitle>Popup</DialogTitle>
        <button type="button">Inside</button>
      </DialogContent>
    </Dialog>
  </Around>
);
export const LooseDialog = () => <Loose />;
export const LooseDialogStays = () => <Loose disablePointerDismissal />;

const LooseDraw = (props: DrawerProps) => (
  <Around>
    <Drawer modal={false} {...props}>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Popup</DrawerTitle>
        <button type="button">Inside</button>
      </DrawerContent>
    </Drawer>
  </Around>
);
export const LooseDrawer = () => <LooseDraw />;
export const LooseDrawerStays = () => <LooseDraw disablePointerDismissal />;
export const LooseSheet = () => (
  <Around>
    <Sheet modal={false}>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetTitle>Popup</SheetTitle>
        <button type="button">Inside</button>
      </SheetContent>
    </Sheet>
  </Around>
);

function Pop({ trigger }: { trigger?: PopoverTriggerProps }) {
  let open = $state(false);
  return (
    <Around>
      <Popover open={open} onOpenChange={(next) => (open = next)}>
        <PopoverTrigger {...trigger}>Open</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Popup</PopoverTitle>
          <button type="button" onClick={() => (open = false)}>Inside</button>
        </PopoverContent>
      </Popover>
    </Around>
  );
}
export const Pops = () => <Pop />;
export const PopsOnHover = () => <Pop trigger={{ openOnHover: true, delay: 0 }} />;

export const Escapes = () => (
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button />}>Open</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuSub closeParentOnEsc>
        <DropdownMenuSubTrigger>Outer</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Inner</DropdownMenuSubTrigger>
            <DropdownMenuSubContent><DropdownMenuItem>Deep</DropdownMenuItem></DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSub loopFocus={false}>
        <DropdownMenuSubTrigger>Ends</DropdownMenuSubTrigger>
        <DropdownMenuSubContent><DropdownMenuItem>First</DropdownMenuItem><DropdownMenuItem>Last</DropdownMenuItem></DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuContent>
  </DropdownMenu>
);

export function Replaced() {
  let again = $state(false);
  return (
    <Around>
      <Popover defaultOpen onOpenChange={(open) => record("open", open)}>
        <div>
          {again ? (
            <PopoverTrigger id="first" data-again="">First</PopoverTrigger>
          ) : (
            <PopoverTrigger id="first">First</PopoverTrigger>
          )}
        </div>
        <PopoverContent>
          <PopoverTitle>Popup</PopoverTitle>
          <button type="button" onClick={() => (again = true)}>Inside</button>
        </PopoverContent>
      </Popover>
    </Around>
  );
}

export const FormByInput = () => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      record("submit", event.submitter?.id);
    }}
  >
    <Checkbox aria-label="Checkbox" />
    <button type="button">Button</button>
    <button type="reset">Reset</button>
    <input id="by-input" type="submit" value="Send" />
    <button id="later" type="submit">Later</button>
  </form>
);
export const FormByDefault = () => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      record("submit", event.submitter?.id);
    }}
  >
    <Checkbox aria-label="Checkbox" />
    <button id="plain">Send</button>
  </form>
);

export const Scaled = () => (
  <Drawer showSwipeHandle defaultOpen>
    <DrawerContent style="transform: scale(0.9); transition: opacity 200ms ease">
      <DrawerTitle>Popup</DrawerTitle>
      <div style="height: 200px" />
    </DrawerContent>
  </Drawer>
);
