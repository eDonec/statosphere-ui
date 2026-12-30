import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Button } from "@statosphere/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { Toggle } from "@statosphere/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

const Sent = ({ children }: { children: JSX.Element }) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      record("event", "submit");
    }}
  >
    {children}
  </form>
);

export const InDialog = () => <Sent><Dialog><DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger><DialogContent><DialogTitle>Inside</DialogTitle></DialogContent></Dialog></Sent>;
export const InAlertDialog = () => <Sent><AlertDialog><AlertDialogTrigger render={<Button />}>Open</AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Inside</AlertDialogTitle></AlertDialogContent></AlertDialog></Sent>;
export const InSheet = () => <Sent><Sheet><SheetTrigger render={<Button />}>Open</SheetTrigger><SheetContent><SheetTitle>Inside</SheetTitle></SheetContent></Sheet></Sent>;
export const InDrawer = () => <Sent><Drawer><DrawerTrigger render={<Button />}>Open</DrawerTrigger><DrawerContent><DrawerTitle>Inside</DrawerTitle></DrawerContent></Drawer></Sent>;
export const InPopover = () => <Sent><Popover><PopoverTrigger render={<Button />}>Open</PopoverTrigger><PopoverContent>Inside</PopoverContent></Popover></Sent>;
export const InDropdownMenu = () => <Sent><DropdownMenu><DropdownMenuTrigger render={<Button />}>Open</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Inside</DropdownMenuItem></DropdownMenuContent></DropdownMenu></Sent>;
export const InCollapsible = () => <Sent><Collapsible><CollapsibleTrigger render={<Button />}>Open</CollapsibleTrigger><CollapsibleContent>Inside</CollapsibleContent></Collapsible></Sent>;
export const TooltipOnDialog = () => (
  <Sent>
    <Dialog>
      <Tooltip>
        <TooltipTrigger render={<DialogTrigger render={<Button />} />}>Open</TooltipTrigger>
        <TooltipContent>Tip</TooltipContent>
      </Tooltip>
      <DialogContent><DialogTitle>Inside</DialogTitle></DialogContent>
    </Dialog>
  </Sent>
);

export const Pressed = () => (
  <Sent>
    <>
      <Tooltip><TooltipTrigger render={<Button />}>Button</TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip>
      <Tooltip><TooltipTrigger render={<Toggle />}>Toggle</TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip>
      <ToggleGroup>
        <Tooltip><TooltipTrigger render={<ToggleGroupItem value="a" />}>Item</TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip>
      </ToggleGroup>
      <Tooltip><TooltipTrigger render={<Button type="submit" />}>Save</TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip>
    </>
  </Sent>
);

export const CloseSends = () => (
  <Dialog defaultOpen>
    <DialogContent showCloseButton={false}>
      <DialogTitle>Inside</DialogTitle>
      <Sent>
        <>
          <DialogClose render={<Button />}>Cancel</DialogClose>
          <Button type="submit">Save</Button>
        </>
      </Sent>
    </DialogContent>
  </Dialog>
);
