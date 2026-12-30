import { AlertDialog, AlertDialogContent, AlertDialogTitle } from "@statosphere/ui/alert-dialog";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { Dialog, DialogContent, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

export const DialogApart = () => (
  <>
    <DialogTrigger handle="far">First</DialogTrigger>
    <DialogTrigger handle="far">Second</DialogTrigger>
    <Dialog handle="far">
      <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
      </DialogContent>
    </Dialog>
  </>
);

export const DrawerApart = () => (
  <>
    <DrawerTrigger handle="far">First</DrawerTrigger>
    <DrawerTrigger handle="far">Second</DrawerTrigger>
    <Drawer handle="far">
      <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
      </DrawerContent>
    </Drawer>
  </>
);

export const PopoverApart = () => (
  <div class="flex gap-40 p-40">
    <PopoverTrigger handle="far">First</PopoverTrigger>
    <PopoverTrigger handle="far" openOnHover delay={0}>
      Second
    </PopoverTrigger>
    <Popover handle="far">
      <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
      </PopoverContent>
    </Popover>
  </div>
);

export const PopoverPair = () => (
  <Popover>
    <div class="flex gap-40 p-40">
      <PopoverTrigger>First</PopoverTrigger>
      <PopoverTrigger>Second</PopoverTrigger>
    </div>
    <PopoverContent data-testid="content">
      <PopoverTitle>Title</PopoverTitle>
      <button type="button">Inside</button>
    </PopoverContent>
  </Popover>
);

export const PopoverSpans = () => (
  <Popover>
    <div class="flex gap-40 p-40">
      <PopoverTrigger nativeButton={false} render={<span />}>One</PopoverTrigger>
      <PopoverTrigger nativeButton={false} render={<span />}>Two</PopoverTrigger>
    </div>
    <PopoverContent data-testid="content">
      <PopoverTitle>Title</PopoverTitle>
      <button type="button">Inside</button>
    </PopoverContent>
  </Popover>
);

export const HoverCardApart = () => (
  <div class="flex gap-40 p-40">
    <HoverCardTrigger handle="far" href="#" delay={0} closeDelay={0}>
      First
    </HoverCardTrigger>
    <HoverCardTrigger handle="far" href="#" delay={0} closeDelay={0}>
      Second
    </HoverCardTrigger>
    <HoverCard handle="far">
      <HoverCardContent alignOffset={0} data-testid="content">Title</HoverCardContent>
    </HoverCard>
  </div>
);

export const TooltipApart = () => (
  <div class="flex gap-40 p-40">
    <TooltipTrigger handle="far" delay={0}>
      First
    </TooltipTrigger>
    <TooltipTrigger handle="far" delay={0}>
      Second
    </TooltipTrigger>
    <Tooltip handle="far">
      <TooltipContent data-testid="content">Title</TooltipContent>
    </Tooltip>
  </div>
);

export const DialogStarts = () => (
  <Dialog defaultOpen defaultTriggerId="second">
    <DialogTrigger id="first">First</DialogTrigger>
    <DialogTrigger id="second">Second</DialogTrigger>
    <DialogContent data-testid="content">
      <DialogTitle>Title</DialogTitle>
    </DialogContent>
  </Dialog>
);

export const PopoverStarts = () => (
  <div class="flex gap-40 p-40">
    <Popover defaultOpen defaultTriggerId="second">
      <PopoverTrigger id="first">First</PopoverTrigger>
      <PopoverTrigger id="second">Second</PopoverTrigger>
      <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
      </PopoverContent>
    </Popover>
  </div>
);

export const HoverCardStarts = () => (
  <div class="flex gap-40 p-40">
    <HoverCard defaultOpen defaultTriggerId="second">
      <HoverCardTrigger id="first" href="#" delay={0} closeDelay={0}>
        First
      </HoverCardTrigger>
      <HoverCardTrigger id="second" href="#" delay={0} closeDelay={0}>
        Second
      </HoverCardTrigger>
      <HoverCardContent alignOffset={0} data-testid="content">Title</HoverCardContent>
    </HoverCard>
  </div>
);

export const TooltipStarts = () => (
  <div class="flex gap-40 p-40">
    <Tooltip defaultOpen defaultTriggerId="second">
      <TooltipTrigger id="first" delay={0}>
        First
      </TooltipTrigger>
      <TooltipTrigger id="second" delay={0}>
        Second
      </TooltipTrigger>
      <TooltipContent data-testid="content">Title</TooltipContent>
    </Tooltip>
  </div>
);

export const Overlays = () => (
  <Dialog defaultOpen>
    <DialogContent>
      <DialogTitle>Outer</DialogTitle>
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogPortal>
          <p>Inner</p>
          <DialogOverlay forceRender data-testid="forced" />
        </DialogPortal>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open plain</DialogTrigger>
        <DialogPortal>
          <p>Plain</p>
          <DialogOverlay data-testid="plain" />
        </DialogPortal>
      </Dialog>
    </DialogContent>
  </Dialog>
);

export const AlertHandle = () => (
  <>
    <DialogTrigger handle="sure">First</DialogTrigger>
    <AlertDialog handle="sure">
      <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>
  </>
);

const List = ({ locale }: { locale?: string }) => (
  <Combobox items={["Älg", "Apa"]} {...(locale ? { locale } : {})}>
    <ComboboxInput aria-label="Animal" />
    <ComboboxContent>
      <ComboboxList>{(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox>
);

export const Letters = () => <List />;
export const SwedishLetters = () => <List locale="sv" />;

export const MenuApart = () => (
  <div class="flex gap-40 p-40">
    <DropdownMenuTrigger handle="far">First</DropdownMenuTrigger>
    <DropdownMenuTrigger handle="far" openOnHover delay={0}>
      Second
    </DropdownMenuTrigger>
    <DropdownMenu handle="far">
      <DropdownMenuContent data-testid="content" class="w-32">
        <DropdownMenuItem>One</DropdownMenuItem>
        <DropdownMenuItem>Two</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);

export const MenuFirst = () => (
  <div class="flex gap-40 p-40">
    <DropdownMenu defaultOpen defaultTriggerId="second">
      <DropdownMenuTrigger id="first">First</DropdownMenuTrigger>
      <DropdownMenuTrigger id="second">Second</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="content" class="w-32">
        <DropdownMenuItem>One</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);
