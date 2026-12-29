import type { Children } from "statosphere";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger, type AlertDialogProps } from "@statosphere/ui/alert-dialog";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger, type DialogProps } from "@statosphere/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle, DrawerTrigger, type DrawerProps } from "@statosphere/ui/drawer";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger, type SheetProps } from "@statosphere/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

const tell = (open: boolean, event: Event) => record("open", { open, type: event.type });
const done = (open: boolean) => record("done", open);
const refuse = (open: boolean, event: Event) => {
  record("open", { open, type: event.type });
  event.preventDefault();
};

export function AlertControlled() {
  let open = $state(false);
  return (
    <div>
      <AlertDialog open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function AlertStays() {
  return (
    <div>
      <AlertDialog open onOpenChange={tell}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function AlertShut() {
  return (
    <div>
      <AlertDialog open={false} defaultOpen onOpenChange={tell}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function AlertChanges() {
  return (
    <div>
      <AlertDialog onOpenChange={tell} onOpenChangeComplete={done}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function AlertBegins() {
  return (
    <div>
      <AlertDialog defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function AlertRefusesOpen() {
  return (
    <div>
      <AlertDialog onOpenChange={refuse}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function AlertRefusesClose() {
  return (
    <div>
      <AlertDialog defaultOpen onOpenChange={refuse}>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function PlainControlled() {
  let open = $state(false);
  return (
    <div>
      <Dialog open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function PlainStays() {
  return (
    <div>
      <Dialog open onOpenChange={tell}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PlainShut() {
  return (
    <div>
      <Dialog open={false} defaultOpen onOpenChange={tell}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PlainChanges() {
  return (
    <div>
      <Dialog onOpenChange={tell} onOpenChangeComplete={done}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PlainBegins() {
  return (
    <div>
      <Dialog defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PlainRefusesOpen() {
  return (
    <div>
      <Dialog onOpenChange={refuse}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PlainRefusesClose() {
  return (
    <div>
      <Dialog defaultOpen onOpenChange={refuse}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SideControlled() {
  let open = $state(false);
  return (
    <div>
      <Sheet open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        <SheetClose>Shut</SheetClose>
        </SheetContent>
      </Sheet>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function SideStays() {
  return (
    <div>
      <Sheet open onOpenChange={tell}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        <SheetClose>Shut</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function SideShut() {
  return (
    <div>
      <Sheet open={false} defaultOpen onOpenChange={tell}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        <SheetClose>Shut</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function SideChanges() {
  return (
    <div>
      <Sheet onOpenChange={tell} onOpenChangeComplete={done}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        <SheetClose>Shut</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function SideBegins() {
  return (
    <div>
      <Sheet defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        <SheetClose>Shut</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function SideRefusesOpen() {
  return (
    <div>
      <Sheet onOpenChange={refuse}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        <SheetClose>Shut</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function SideRefusesClose() {
  return (
    <div>
      <Sheet defaultOpen onOpenChange={refuse}>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        <SheetClose>Shut</SheetClose>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function DrawnControlled() {
  let open = $state(false);
  return (
    <div>
      <Drawer open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function DrawnStays() {
  return (
    <div>
      <Drawer open onOpenChange={tell}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function DrawnShut() {
  return (
    <div>
      <Drawer open={false} defaultOpen onOpenChange={tell}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function DrawnChanges() {
  return (
    <div>
      <Drawer onOpenChange={tell} onOpenChangeComplete={done}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function DrawnBegins() {
  return (
    <div>
      <Drawer defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function DrawnRefusesOpen() {
  return (
    <div>
      <Drawer onOpenChange={refuse}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function DrawnRefusesClose() {
  return (
    <div>
      <Drawer defaultOpen onOpenChange={refuse}>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function PopControlled() {
  let open = $state(false);
  return (
    <div>
      <Popover open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
        <button type="button">Inside</button>
        </PopoverContent>
      </Popover>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function PopStays() {
  return (
    <div>
      <Popover open onOpenChange={tell}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
        <button type="button">Inside</button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function PopShut() {
  return (
    <div>
      <Popover open={false} defaultOpen onOpenChange={tell}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
        <button type="button">Inside</button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function PopChanges() {
  return (
    <div>
      <Popover onOpenChange={tell} onOpenChangeComplete={done}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
        <button type="button">Inside</button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function PopBegins() {
  return (
    <div>
      <Popover defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
        <button type="button">Inside</button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function PopRefusesOpen() {
  return (
    <div>
      <Popover onOpenChange={refuse}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
        <button type="button">Inside</button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function PopRefusesClose() {
  return (
    <div>
      <Popover defaultOpen onOpenChange={refuse}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
        <PopoverTitle>Title</PopoverTitle>
        <button type="button">Inside</button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function TipControlled() {
  let open = $state(false);
  return (
    <div>
      <Tooltip open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <TooltipTrigger delay={0}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">
        Title
        </TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function TipStays() {
  return (
    <div>
      <Tooltip open onOpenChange={tell}>
        <TooltipTrigger delay={0}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">
        Title
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function TipShut() {
  return (
    <div>
      <Tooltip open={false} defaultOpen onOpenChange={tell}>
        <TooltipTrigger delay={0}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">
        Title
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function TipChanges() {
  return (
    <div>
      <Tooltip onOpenChange={tell} onOpenChangeComplete={done}>
        <TooltipTrigger delay={0}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">
        Title
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function TipBegins() {
  return (
    <div>
      <Tooltip defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <TooltipTrigger delay={0}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">
        Title
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function TipRefusesOpen() {
  return (
    <div>
      <Tooltip onOpenChange={refuse}>
        <TooltipTrigger delay={0}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">
        Title
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function TipRefusesClose() {
  return (
    <div>
      <Tooltip defaultOpen onOpenChange={refuse}>
        <TooltipTrigger delay={0}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">
        Title
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function CardControlled() {
  let open = $state(false);
  return (
    <div>
      <HoverCard open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <HoverCardTrigger href="#" delay={0} closeDelay={0}>Open</HoverCardTrigger>
        <HoverCardContent data-testid="content">
        Title
        </HoverCardContent>
      </HoverCard>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function CardStays() {
  return (
    <div>
      <HoverCard open onOpenChange={tell}>
        <HoverCardTrigger href="#" delay={0} closeDelay={0}>Open</HoverCardTrigger>
        <HoverCardContent data-testid="content">
        Title
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function CardShut() {
  return (
    <div>
      <HoverCard open={false} defaultOpen onOpenChange={tell}>
        <HoverCardTrigger href="#" delay={0} closeDelay={0}>Open</HoverCardTrigger>
        <HoverCardContent data-testid="content">
        Title
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function CardChanges() {
  return (
    <div>
      <HoverCard onOpenChange={tell} onOpenChangeComplete={done}>
        <HoverCardTrigger href="#" delay={0} closeDelay={0}>Open</HoverCardTrigger>
        <HoverCardContent data-testid="content">
        Title
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function CardBegins() {
  return (
    <div>
      <HoverCard defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <HoverCardTrigger href="#" delay={0} closeDelay={0}>Open</HoverCardTrigger>
        <HoverCardContent data-testid="content">
        Title
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function CardRefusesOpen() {
  return (
    <div>
      <HoverCard onOpenChange={refuse}>
        <HoverCardTrigger href="#" delay={0} closeDelay={0}>Open</HoverCardTrigger>
        <HoverCardContent data-testid="content">
        Title
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function CardRefusesClose() {
  return (
    <div>
      <HoverCard defaultOpen onOpenChange={refuse}>
        <HoverCardTrigger href="#" delay={0} closeDelay={0}>Open</HoverCardTrigger>
        <HoverCardContent data-testid="content">
        Title
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function PopSeveral() {
  let open = $state(false);
  let active = $state<string | null>(null);
  return (
    <div>
      <Popover open={open} triggerId={active} onOpenChange={(next) => (open = next)}>
        <PopoverTrigger id="first">First</PopoverTrigger>
        <PopoverTrigger id="second">Second</PopoverTrigger>
        <PopoverContent data-testid="content" side="bottom" align="start">
          <button type="button" onClick={() => (open = false)}>Shut</button>
        </PopoverContent>
      </Popover>
      <button type="button" onClick={() => { active = "first"; open = true; }}>By the first</button>
      <button type="button" onClick={() => { active = "second"; open = true; }}>By the second</button>
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { active = "second"; open = true; }}>Without focus</button>
    </div>
  );
}

export const PopSecond = () => (
  <Popover open triggerId="second">
    <PopoverTrigger id="first">First</PopoverTrigger>
    <PopoverTrigger id="second">Second</PopoverTrigger>
    <PopoverContent data-testid="content">Content</PopoverContent>
  </Popover>
);

export function PopHover() {
  let open = $state(false);
  return (
    <div>
      <Popover open={open} onOpenChange={(next) => (open = next)}>
        <PopoverTrigger openOnHover delay={0}>Open</PopoverTrigger>
        <PopoverContent data-testid="content">Content</PopoverContent>
      </Popover>
      <button type="button" onClick={() => (open = true)}>Show</button>
    </div>
  );
}

export function PopNested() {
  let open = $state(false);
  return (
    <div>
      <Popover>
        <PopoverTrigger>Parent</PopoverTrigger>
        <PopoverContent data-testid="parent">
          <button type="button" onClick={() => (open = true)}>Open child</button>
          <Popover open={open} triggerId="reference" onOpenChange={(next) => (open = next)}>
            <PopoverTrigger id="reference">Reference</PopoverTrigger>
            <PopoverContent data-testid="content">
              <button type="button" onClick={() => (open = false)}>Close child</button>
            </PopoverContent>
          </Popover>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function ListControlled() {
  let open = $state(false);
  return (
    <div>
      <DropdownMenu open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function ListStays() {
  return (
    <div>
      <DropdownMenu open onOpenChange={tell}>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListShut() {
  return (
    <div>
      <DropdownMenu open={false} defaultOpen onOpenChange={tell}>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListChanges() {
  return (
    <div>
      <DropdownMenu onOpenChange={tell} onOpenChangeComplete={done}>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListBegins() {
  return (
    <div>
      <DropdownMenu defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListRefusesOpen() {
  return (
    <div>
      <DropdownMenu onOpenChange={refuse}>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListRefusesClose() {
  return (
    <div>
      <DropdownMenu defaultOpen onOpenChange={refuse}>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const PlainSecond = () => (
  <Dialog open triggerId="second">
    <DialogTrigger id="first">First</DialogTrigger>
    <DialogTrigger id="second">Second</DialogTrigger>
    <DialogContent data-testid="content"><DialogTitle>Title</DialogTitle></DialogContent>
  </Dialog>
);

export function PlainConfirms() {
  let open = $state(false);
  let asks = $state(false);
  let text = $state("");
  return (
    <div>
      <Dialog open={open} onOpenChange={(next, event) => {
        if (next || !text) open = next;
        else {
          event.preventDefault();
          asks = true;
        }
      }}>
        <DialogTrigger>Write</DialogTrigger>
        <DialogContent data-testid="content">
          <DialogTitle>Title</DialogTitle>
          <textarea aria-label="Text" value={text} onInput={(event) => (text = event.currentTarget.value)} />
          <AlertDialog open={asks} onOpenChange={(next) => (asks = next)}>
            <AlertDialogContent data-testid="question">
              <AlertDialogTitle>Leave?</AlertDialogTitle>
              <AlertDialogCancel>Go back</AlertDialogCancel>
            </AlertDialogContent>
          </AlertDialog>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AwayControlled() {
  let open = $state(false);
  return (
    <div>
      <DialogTrigger handle="away">Open</DialogTrigger>
      <Dialog id="away" open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function AwayStays() {
  return (
    <div>
      <DialogTrigger handle="away">Open</DialogTrigger>
      <Dialog id="away" open onOpenChange={tell}>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AwayShut() {
  return (
    <div>
      <DialogTrigger handle="away">Open</DialogTrigger>
      <Dialog id="away" open={false} defaultOpen onOpenChange={tell}>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AwayChanges() {
  return (
    <div>
      <DialogTrigger handle="away">Open</DialogTrigger>
      <Dialog id="away" onOpenChange={tell} onOpenChangeComplete={done}>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AwayBegins() {
  return (
    <div>
      <DialogTrigger handle="away">Open</DialogTrigger>
      <Dialog id="away" defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AwayRefusesOpen() {
  return (
    <div>
      <DialogTrigger handle="away">Open</DialogTrigger>
      <Dialog id="away" onOpenChange={refuse}>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AwayRefusesClose() {
  return (
    <div>
      <DialogTrigger handle="away">Open</DialogTrigger>
      <Dialog id="away" defaultOpen onOpenChange={refuse}>
        <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        <DialogClose>Shut</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function ListAwayControlled() {
  let open = $state(false);
  return (
    <div>
      <DropdownMenuTrigger handle="away">Open</DropdownMenuTrigger>
      <DropdownMenu id="away" open={open} onOpenChange={(next, event) => {
        tell(next, event);
        open = next;
      }} onOpenChangeComplete={done}>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" onClick={() => setTimeout(() => (open = !open), 300)}>
        Outside
      </button>
    </div>
  );
}

export function ListAwayStays() {
  return (
    <div>
      <DropdownMenuTrigger handle="away">Open</DropdownMenuTrigger>
      <DropdownMenu id="away" open onOpenChange={tell}>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListAwayShut() {
  return (
    <div>
      <DropdownMenuTrigger handle="away">Open</DropdownMenuTrigger>
      <DropdownMenu id="away" open={false} defaultOpen onOpenChange={tell}>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListAwayChanges() {
  return (
    <div>
      <DropdownMenuTrigger handle="away">Open</DropdownMenuTrigger>
      <DropdownMenu id="away" onOpenChange={tell} onOpenChangeComplete={done}>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListAwayBegins() {
  return (
    <div>
      <DropdownMenuTrigger handle="away">Open</DropdownMenuTrigger>
      <DropdownMenu id="away" defaultOpen onOpenChange={tell} onOpenChangeComplete={done}>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListAwayRefusesOpen() {
  return (
    <div>
      <DropdownMenuTrigger handle="away">Open</DropdownMenuTrigger>
      <DropdownMenu id="away" onOpenChange={refuse}>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ListAwayRefusesClose() {
  return (
    <div>
      <DropdownMenuTrigger handle="away">Open</DropdownMenuTrigger>
      <DropdownMenu id="away" defaultOpen onOpenChange={refuse}>
        <DropdownMenuContent data-testid="content">
        <DropdownMenuItem>Title</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function TipSeveral() {
  let open = $state(false);
  let active = $state<string | null>(null);
  return (
    <div>
      <Tooltip open={open} triggerId={active} onOpenChange={(next) => (open = next)}>
        <TooltipTrigger id="first">First</TooltipTrigger>
        <TooltipTrigger id="second">Second</TooltipTrigger>
        <TooltipContent data-testid="content" side="bottom" align="start">Content</TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => { active = "first"; open = true; }}>By the first</button>
      <button type="button" onClick={() => { active = "second"; open = true; }}>By the second</button>
      <button type="button" onClick={() => (open = false)}>Shut</button>
    </div>
  );
}

export function CardSeveral() {
  let open = $state(false);
  let active = $state<string | null>(null);
  return (
    <div>
      <HoverCard open={open} triggerId={active} onOpenChange={(next) => (open = next)}>
        <HoverCardTrigger id="first">First</HoverCardTrigger>
        <HoverCardTrigger id="second">Second</HoverCardTrigger>
        <HoverCardContent data-testid="content" side="bottom" align="start" alignOffset={0}>Content</HoverCardContent>
      </HoverCard>
      <button type="button" onClick={() => { active = "first"; open = true; }}>By the first</button>
      <button type="button" onClick={() => { active = "second"; open = true; }}>By the second</button>
      <button type="button" onClick={() => (open = false)}>Shut</button>
    </div>
  );
}

export function DrawnSnaps() {
  let open = $state(true);
  return (
    <Drawer open={open} onOpenChange={(next, event) => {
      tell(next, event);
      open = next;
    }} snapPoints={["200px", 0.5, 1]} showSwipeHandle>
      <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
      </DrawerContent>
    </Drawer>
  );
}

export const DrawnSnapsRefused = () => (
  <Drawer defaultOpen onOpenChange={refuse} snapPoints={["200px", 0.5, 1]} showSwipeHandle>
    <DrawerContent data-testid="content">
      <DrawerTitle>Title</DrawerTitle>
    </DrawerContent>
  </Drawer>
);

export const DrawnSnapsHeld = () => (
  <Drawer open onOpenChange={tell} snapPoints={["200px", 0.5, 1]} showSwipeHandle>
    <DrawerContent data-testid="content">
      <DrawerTitle>Title</DrawerTitle>
    </DrawerContent>
  </Drawer>
);

export function ListHover() {
  let open = $state(false);
  return (
    <div>
      <DropdownMenu open={open} onOpenChange={(next) => (open = next)}>
        <DropdownMenuTrigger openOnHover delay={0}>Open</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content">
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" onClick={() => (open = true)}>Show</button>
    </div>
  );
}

export const TipNested = () => (
  <Tooltip open onOpenChange={tell}>
    <TooltipTrigger>Outer</TooltipTrigger>
    <TooltipContent data-testid="outer">
      <Tooltip>
        <TooltipTrigger delay={0}>Inner</TooltipTrigger>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
    </TooltipContent>
  </Tooltip>
);

function AlertSample({ children, ...props }: AlertDialogProps & { children?: Children }) {
  return (
    <AlertDialog {...props}>
      <AlertDialogTrigger>Open</AlertDialogTrigger>
      <AlertDialogContent data-testid="content">
        <AlertDialogTitle>Title</AlertDialogTitle>
        {children}
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function AlertWrapped() {
  let open = $state(false);
  return (
    <div>
      <AlertSample
        open={open}
        onOpenChange={(next, event) => {
          tell(next, event);
          open = next;
        }}
      >
        <p>Text</p>
      </AlertSample>
      <button type="button" onClick={() => (open = !open)}>
        Outside
      </button>
    </div>
  );
}

function PlainSample({ children, ...props }: DialogProps & { children?: Children }) {
  return (
    <Dialog {...props}>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent data-testid="content">
        <DialogTitle>Title</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function PlainWrapped() {
  let open = $state(false);
  return (
    <div>
      <PlainSample
        open={open}
        onOpenChange={(next, event) => {
          tell(next, event);
          open = next;
        }}
      >
        <p>Text</p>
      </PlainSample>
      <button type="button" onClick={() => (open = !open)}>
        Outside
      </button>
    </div>
  );
}

function SideSample({ children, ...props }: SheetProps & { children?: Children }) {
  return (
    <Sheet {...props}>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent data-testid="content">
        <SheetTitle>Title</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function SideWrapped() {
  let open = $state(false);
  return (
    <div>
      <SideSample
        open={open}
        onOpenChange={(next, event) => {
          tell(next, event);
          open = next;
        }}
      >
        <p>Text</p>
      </SideSample>
      <button type="button" onClick={() => (open = !open)}>
        Outside
      </button>
    </div>
  );
}

function DrawnSample({ children, ...props }: DrawerProps & { children?: Children }) {
  return (
    <Drawer {...props}>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent data-testid="content">
        <DrawerTitle>Title</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  );
}

export function DrawnWrapped() {
  let open = $state(false);
  return (
    <div>
      <DrawnSample
        open={open}
        onOpenChange={(next, event) => {
          tell(next, event);
          open = next;
        }}
      >
        <p>Text</p>
      </DrawnSample>
      <button type="button" onClick={() => (open = !open)}>
        Outside
      </button>
    </div>
  );
}
