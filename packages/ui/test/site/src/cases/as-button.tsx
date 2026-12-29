import { Button } from "@statosphere/ui/button";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@statosphere/ui/combobox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuList, NavigationMenuTrigger } from "@statosphere/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

const Refused = ({ focusable = false }: { focusable?: boolean }) => (
  <Button
    disabled
    focusableWhenDisabled={focusable}
    nativeButton={false}
    render={<span />}
    onClick={() => record("event", "click")}
    onMouseDown={() => record("event", "mousedown")}
    onPointerDown={() => record("event", "pointerdown")}
    onKeyDown={() => record("event", "keydown")}
  >
    Save
  </Button>
);

export const Disabled = () => <div><Refused /></div>;

export const FocusableWhenDisabled = () => <div><Refused focusable /></div>;

export const Span = () => (
  <div>
    <Button nativeButton={false} render={<span />} onKeyDown={(event) => record("event", `keydown ${event.key}`)} onKeyUp={(event) => event.preventDefault()} onClick={() => record("event", "click")}>
      Save
    </Button>
  </div>
);

export const Link = () => (
  <div>
    <Button nativeButton={false} render={<a href="#there" />} onClick={() => record("event", "click")}>
      Save
    </Button>
  </div>
);

export const Parts = () => (
  <div>
    <Popover>
      <PopoverTrigger nativeButton={false} render={<div />}>
        Popover
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Popover title</PopoverTitle>
      </PopoverContent>
    </Popover>
    <Dialog>
      <DialogTrigger nativeButton={false} render={<Button nativeButton={false} render={<span />} />}>
        Dialog
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogTitle>Dialog title</DialogTitle>
        <DialogClose nativeButton={false} render={<div />}>
          Leave
        </DialogClose>
      </DialogContent>
    </Dialog>
    <Collapsible render={<section />}>
      <CollapsibleTrigger nativeButton={false} render={<div />}>
        Collapsible
      </CollapsibleTrigger>
      <CollapsibleContent>Panel</CollapsibleContent>
    </Collapsible>
  </div>
);

export const Shared = () => (
  <div class="p-40">
    <Popover>
      <Tooltip>
        <TooltipTrigger delay={0} render={<PopoverTrigger render={<Button variant="outline" />} />}>
          Both
        </TooltipTrigger>
        <TooltipContent data-testid="tip">Tip</TooltipContent>
      </Tooltip>
      <PopoverContent data-testid="content">Content</PopoverContent>
    </Popover>
  </div>
);

const Several = ({ disabled = false }: { disabled?: boolean }) => (
  <div class="flex gap-4">
    <DropdownMenu disabled={disabled}>
      <DropdownMenuTrigger nativeButton={false} render={<div />}>
        Menu
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Item</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <Select disabled={disabled}>
      <SelectTrigger nativeButton={false} render={<div />} aria-label="Select">
        <SelectValue placeholder="Pick" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">A</SelectItem>
      </SelectContent>
    </Select>
    <Combobox disabled={disabled}>
      <ComboboxTrigger nativeButton={false} render={<div />} aria-label="Combobox">
        Pick
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" showTrigger={false} />
        <ComboboxList>
          <ComboboxItem value="a">A</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger disabled={disabled} nativeButton={false} render={<div />}>
            Navigation
          </NavigationMenuTrigger>
          <NavigationMenuContent>Content</NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
);

export const Popups = () => <Several />;

export const PopoverDisabled = () => (
  <div>
    <Popover>
      <PopoverTrigger disabled nativeButton={false} render={<span />}>
        Popover
      </PopoverTrigger>
      <PopoverContent>Content</PopoverContent>
    </Popover>
  </div>
);

export const PopupsDisabled = () => <Several disabled />;

export const Prevented = () => (
  <div>
    <DropdownMenu>
      <DropdownMenuTrigger onClick={(event) => event.preventDefault()}>Menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Item</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <DropdownMenu>
      <DropdownMenuTrigger onPointerDown={(event) => event.preventDefault()}>Pressed</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Item</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);

export const LinkTabs = () => (
  <Tabs defaultValue="overview">
    <TabsList>
      <TabsTrigger nativeButton={false} render={<a href="#overview" />} value="overview">
        Overview
      </TabsTrigger>
      <TabsTrigger nativeButton={false} render={<a href="#details" />} value="details">
        Details
      </TabsTrigger>
    </TabsList>
    <TabsContent value="overview">First</TabsContent>
    <TabsContent value="details">Second</TabsContent>
  </Tabs>
);
