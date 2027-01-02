import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger } from "@statosphere/ui/menubar";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { record } from "../record";

const show = (id: string) => (document.getElementById(id) as HTMLDialogElement).showModal();

const Inside = () => <button type="button" onClick={() => record("press", "inside")}>Press</button>;

const Shown = () => (
  <div>
    <button type="button" onClick={() => record("press", "page")}>Page</button>
    <Dialog id="a-dialog">
      <DialogContent><DialogTitle>Dialog</DialogTitle><Inside /><DialogClose>Done</DialogClose></DialogContent>
    </Dialog>
    <AlertDialog id="an-alert">
      <AlertDialogContent><AlertDialogTitle>Alert</AlertDialogTitle><Inside /><AlertDialogCancel>Done</AlertDialogCancel></AlertDialogContent>
    </AlertDialog>
    <Sheet id="a-sheet">
      <SheetContent><SheetTitle>Sheet</SheetTitle><Inside /><SheetClose>Done</SheetClose></SheetContent>
    </Sheet>
    <Drawer id="a-drawer">
      <DrawerContent><DrawerTitle>Drawer</DrawerTitle><Inside /><DrawerClose>Done</DrawerClose></DrawerContent>
    </Drawer>
  </div>
);

const Own = () => (
  <>
    <DialogTrigger handle="a-dialog" role="menuitem">Own Dialog</DialogTrigger>
    <AlertDialogTrigger handle="an-alert" role="menuitem">Own Alert</AlertDialogTrigger>
    <SheetTrigger handle="a-sheet" role="menuitem">Own Sheet</SheetTrigger>
    <DrawerTrigger handle="a-drawer" role="menuitem">Own Drawer</DrawerTrigger>
  </>
);

export const Dropdown = () => (
  <div>
    <DropdownMenu onOpenChange={(open) => record("open", open)}>
      <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => show("a-dialog")}>Dialog</DropdownMenuItem>
        <DropdownMenuItem onClick={() => show("an-alert")}>Alert</DropdownMenuItem>
        <DropdownMenuItem onClick={() => show("a-sheet")}>Sheet</DropdownMenuItem>
        <DropdownMenuItem onClick={() => show("a-drawer")}>Drawer</DropdownMenuItem>
        <Own />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent><DropdownMenuItem onClick={() => show("a-dialog")}>Deep</DropdownMenuItem></DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
    <Shown />
  </div>
);

export const Context = () => (
  <div>
    <ContextMenu onOpenChange={(open) => record("open", open)}>
      <ContextMenuTrigger><button type="button">Open menu</button></ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={() => show("a-dialog")}>Dialog</ContextMenuItem>
        <ContextMenuItem onClick={() => show("an-alert")}>Alert</ContextMenuItem>
        <ContextMenuItem onClick={() => show("a-sheet")}>Sheet</ContextMenuItem>
        <ContextMenuItem onClick={() => show("a-drawer")}>Drawer</ContextMenuItem>
        <Own />
        <ContextMenuSub>
          <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
          <ContextMenuSubContent><ContextMenuItem onClick={() => show("a-dialog")}>Deep</ContextMenuItem></ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
    <Shown />
  </div>
);

export const Bar = () => (
  <div>
    <Menubar>
      <MenubarMenu onOpenChange={(open) => record("open", open)}>
        <MenubarTrigger>Open menu</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onClick={() => show("a-dialog")}>Dialog</MenubarItem>
          <MenubarItem onClick={() => show("an-alert")}>Alert</MenubarItem>
          <MenubarItem onClick={() => show("a-sheet")}>Sheet</MenubarItem>
          <MenubarItem onClick={() => show("a-drawer")}>Drawer</MenubarItem>
          <Own />
          <MenubarSub>
            <MenubarSubTrigger>More</MenubarSubTrigger>
            <MenubarSubContent><MenubarItem onClick={() => show("a-dialog")}>Deep</MenubarItem></MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
    <Shown />
  </div>
);

export const Pop = () => (
  <div>
    <Popover modal onOpenChange={(open) => record("open", open)}>
      <PopoverTrigger>Open menu</PopoverTrigger>
      <PopoverContent><button type="button" onClick={() => show("a-dialog")}>Dialog</button></PopoverContent>
    </Popover>
    <Shown />
  </div>
);

export const Refused = () => (
  <div>
    <DropdownMenu>
      <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
      <DropdownMenuContent><DropdownMenuItem closeOnClick={false} onClick={() => show("a-dialog")}>Dialog</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
    <Dialog id="a-dialog" onOpenChange={(open, event) => { record("dialog", open); event.preventDefault(); }}>
      <DialogContent><DialogTitle>Dialog</DialogTitle></DialogContent>
    </Dialog>
  </div>
);

export const Around = () => (
  <div>
    <Popover>
      <PopoverTrigger>Outer</PopoverTrigger>
      <PopoverContent data-testid="outer"><PopoverTrigger handle="inner">Inner</PopoverTrigger></PopoverContent>
    </Popover>
    <Popover handle="inner">
      <PopoverContent data-testid="inner">
        <Dialog>
          <DialogTrigger>Dialog</DialogTrigger>
          <DialogContent><DialogTitle>Dialog</DialogTitle></DialogContent>
        </Dialog>
      </PopoverContent>
    </Popover>
  </div>
);

export const Full = () => (
  <div>
    <DropdownMenu onOpenChange={(open) => record("open", open)}>
      <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
      <DropdownMenuContent><DropdownMenuItem onClick={() => document.documentElement.requestFullscreen()}>Full screen</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
    <button type="button" onClick={() => record("press", "page")}>Page</button>
  </div>
);

export const Chosen = () => (
  <div>
    <Select onValueChange={() => show("a-dialog")} onOpenChange={(open) => record("open", open)}>
      <SelectTrigger aria-label="Open menu"><SelectValue placeholder="Fruit" /></SelectTrigger>
      <SelectContent><SelectItem value="apple">Apple</SelectItem></SelectContent>
    </Select>
    <Shown />
  </div>
);

export const Found = () => (
  <div>
    <Combobox onValueChange={() => show("a-dialog")} onOpenChange={(open) => record("open", open)}>
      <ComboboxInput aria-label="Open menu" />
      <ComboboxContent><ComboboxList><ComboboxItem value="apple">Apple</ComboboxItem></ComboboxList></ComboboxContent>
    </Combobox>
    <Shown />
  </div>
);
