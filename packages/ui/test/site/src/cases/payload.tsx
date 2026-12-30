import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";

type Given = { payload?: number | undefined };

export const DialogInside = () => (
  <Dialog>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <DialogTrigger payload={1}>First</DialogTrigger>
          <DialogTrigger payload={2}>Second</DialogTrigger>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <span data-testid="content">{String(payload ?? "")}</span>
          </DialogContent>
        </div>
      )}
  </Dialog>
);

export const DialogApart = () => (
  <div class="flex gap-40 p-40">
    <DialogTrigger handle="far" payload={1}>First</DialogTrigger>
    <DialogTrigger handle="far" payload={2}>Second</DialogTrigger>
    <Dialog handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <DialogContent>
              <DialogTitle>Title</DialogTitle>
              <span data-testid="content">{String(payload ?? "")}</span>
            </DialogContent>
          </div>
        )}
    </Dialog>
  </div>
);

export const AlertDialogInside = () => (
  <AlertDialog>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <AlertDialogTrigger payload={1}>First</AlertDialogTrigger>
          <AlertDialogTrigger payload={2}>Second</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>Title</AlertDialogTitle>
            <span data-testid="content">{String(payload ?? "")}</span>
          </AlertDialogContent>
        </div>
      )}
  </AlertDialog>
);

export const AlertDialogApart = () => (
  <div class="flex gap-40 p-40">
    <AlertDialogTrigger handle="far" payload={1}>First</AlertDialogTrigger>
    <AlertDialogTrigger handle="far" payload={2}>Second</AlertDialogTrigger>
    <AlertDialog handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <AlertDialogContent>
              <AlertDialogTitle>Title</AlertDialogTitle>
              <span data-testid="content">{String(payload ?? "")}</span>
            </AlertDialogContent>
          </div>
        )}
    </AlertDialog>
  </div>
);

export const SheetInside = () => (
  <Sheet>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <SheetTrigger payload={1}>First</SheetTrigger>
          <SheetTrigger payload={2}>Second</SheetTrigger>
          <SheetContent>
            <SheetTitle>Title</SheetTitle>
            <span data-testid="content">{String(payload ?? "")}</span>
          </SheetContent>
        </div>
      )}
  </Sheet>
);

export const SheetApart = () => (
  <div class="flex gap-40 p-40">
    <SheetTrigger handle="far" payload={1}>First</SheetTrigger>
    <SheetTrigger handle="far" payload={2}>Second</SheetTrigger>
    <Sheet handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <SheetContent>
              <SheetTitle>Title</SheetTitle>
              <span data-testid="content">{String(payload ?? "")}</span>
            </SheetContent>
          </div>
        )}
    </Sheet>
  </div>
);

export const DrawerInside = () => (
  <Drawer>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <DrawerTrigger payload={1}>First</DrawerTrigger>
          <DrawerTrigger payload={2}>Second</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>Title</DrawerTitle>
            <span data-testid="content">{String(payload ?? "")}</span>
          </DrawerContent>
        </div>
      )}
  </Drawer>
);

export const DrawerApart = () => (
  <div class="flex gap-40 p-40">
    <DrawerTrigger handle="far" payload={1}>First</DrawerTrigger>
    <DrawerTrigger handle="far" payload={2}>Second</DrawerTrigger>
    <Drawer handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <DrawerContent>
              <DrawerTitle>Title</DrawerTitle>
              <span data-testid="content">{String(payload ?? "")}</span>
            </DrawerContent>
          </div>
        )}
    </Drawer>
  </div>
);

export const PopoverInside = () => (
  <Popover>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <PopoverTrigger payload={1}>First</PopoverTrigger>
          <PopoverTrigger payload={2}>Second</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Title</PopoverTitle>
            <span data-testid="content">{String(payload ?? "")}</span>
          </PopoverContent>
        </div>
      )}
  </Popover>
);

export const PopoverApart = () => (
  <div class="flex gap-40 p-40">
    <PopoverTrigger handle="far" payload={1}>First</PopoverTrigger>
    <PopoverTrigger handle="far" payload={2}>Second</PopoverTrigger>
    <Popover handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <PopoverContent>
              <PopoverTitle>Title</PopoverTitle>
              <span data-testid="content">{String(payload ?? "")}</span>
            </PopoverContent>
          </div>
        )}
    </Popover>
  </div>
);

export const DropdownMenuInside = () => (
  <DropdownMenu>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <DropdownMenuTrigger payload={1}>First</DropdownMenuTrigger>
          <DropdownMenuTrigger payload={2}>Second</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <span data-testid="content">{String(payload ?? "")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </div>
      )}
  </DropdownMenu>
);

export const DropdownMenuApart = () => (
  <div class="flex gap-40 p-40">
    <DropdownMenuTrigger handle="far" payload={1}>First</DropdownMenuTrigger>
    <DropdownMenuTrigger handle="far" payload={2}>Second</DropdownMenuTrigger>
    <DropdownMenu handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <DropdownMenuContent>
              <DropdownMenuItem>
                <span data-testid="content">{String(payload ?? "")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </div>
        )}
    </DropdownMenu>
  </div>
);

export const TooltipInside = () => (
  <Tooltip>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <TooltipTrigger delay={0} payload={1}>First</TooltipTrigger>
          <TooltipTrigger delay={0} payload={2}>Second</TooltipTrigger>
          <TooltipContent>
            <span data-testid="content">{String(payload ?? "")}</span>
          </TooltipContent>
        </div>
      )}
  </Tooltip>
);

export const TooltipApart = () => (
  <div class="flex gap-40 p-40">
    <TooltipTrigger handle="far" delay={0} payload={1}>First</TooltipTrigger>
    <TooltipTrigger handle="far" delay={0} payload={2}>Second</TooltipTrigger>
    <Tooltip handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <TooltipContent>
              <span data-testid="content">{String(payload ?? "")}</span>
            </TooltipContent>
          </div>
        )}
    </Tooltip>
  </div>
);

export const HoverCardInside = () => (
  <HoverCard>
      {({ payload }: Given) => (
        <div class="flex gap-40 p-40">
          <HoverCardTrigger href="#" delay={0} payload={1}>First</HoverCardTrigger>
          <HoverCardTrigger href="#" delay={0} payload={2}>Second</HoverCardTrigger>
          <HoverCardContent>
            <span data-testid="content">{String(payload ?? "")}</span>
          </HoverCardContent>
        </div>
      )}
  </HoverCard>
);

export const HoverCardApart = () => (
  <div class="flex gap-40 p-40">
    <HoverCardTrigger handle="far" href="#" delay={0} payload={1}>First</HoverCardTrigger>
    <HoverCardTrigger handle="far" href="#" delay={0} payload={2}>Second</HoverCardTrigger>
    <HoverCard handle="far">
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <HoverCardContent>
              <span data-testid="content">{String(payload ?? "")}</span>
            </HoverCardContent>
          </div>
        )}
    </HoverCard>
  </div>
);

export const DialogControlled = () => {
  let open = $state(false);
  let triggerId = $state<string | null>(null);
  return (
    <div>
      <button type="button" onClick={() => { triggerId = "second"; open = true; }}>
        Open programmatically
      </button>
      <Dialog open={open} triggerId={triggerId} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => (
          <div>
            <DialogTrigger id="first" payload={1}>First</DialogTrigger>
            <DialogTrigger id="second" payload={2}>Second</DialogTrigger>
            <DialogContent>
              <DialogTitle>Title</DialogTitle>
              <span data-testid="content">{String(payload ?? "")}</span>
            </DialogContent>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export const PopoverControlled = () => {
  let open = $state(false);
  let triggerId = $state<string | null>(null);
  return (
    <div>
      <button type="button" onClick={() => { triggerId = "second"; open = true; }}>Open programmatically</button>
      <Popover open={open} triggerId={triggerId} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <PopoverTrigger id="first" payload={1}>First</PopoverTrigger>
            <PopoverTrigger id="second" payload={2}>Second</PopoverTrigger>
            <PopoverContent><PopoverTitle>Title</PopoverTitle><span data-testid="content">{String(payload ?? "")}</span></PopoverContent>
          </div>
        )}
      </Popover>
    </div>
  );
};

export const DropdownMenuControlled = () => {
  let open = $state(false);
  let triggerId = $state<string | null>(null);
  return (
    <div>
      <button type="button" onClick={() => { triggerId = "second"; open = true; }}>Open programmatically</button>
      <DropdownMenu open={open} triggerId={triggerId} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <DropdownMenuTrigger id="first" payload={1}>First</DropdownMenuTrigger>
            <DropdownMenuTrigger id="second" payload={2}>Second</DropdownMenuTrigger>
            <DropdownMenuContent><DropdownMenuItem><span data-testid="content">{String(payload ?? "")}</span></DropdownMenuItem></DropdownMenuContent>
          </div>
        )}
      </DropdownMenu>
    </div>
  );
};

export const TooltipControlled = () => {
  let open = $state(false);
  let triggerId = $state<string | null>(null);
  return (
    <div>
      <button type="button" onClick={() => { triggerId = "second"; open = true; }}>Open programmatically</button>
      <Tooltip open={open} triggerId={triggerId} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <TooltipTrigger id="first" payload={1}>First</TooltipTrigger>
            <TooltipTrigger id="second" payload={2}>Second</TooltipTrigger>
            <TooltipContent><span data-testid="content">{String(payload ?? "")}</span></TooltipContent>
          </div>
        )}
      </Tooltip>
    </div>
  );
};

export const HoverCardControlled = () => {
  let open = $state(false);
  let triggerId = $state<string | null>(null);
  return (
    <div>
      <button type="button" onClick={() => { triggerId = "second"; open = true; }}>Open programmatically</button>
      <HoverCard open={open} triggerId={triggerId} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => (
          <div class="flex gap-40 p-40">
            <HoverCardTrigger id="first" payload={1}>First</HoverCardTrigger>
            <HoverCardTrigger id="second" payload={2}>Second</HoverCardTrigger>
            <HoverCardContent><span data-testid="content">{String(payload ?? "")}</span></HoverCardContent>
          </div>
        )}
      </HoverCard>
    </div>
  );
};

function ReactiveParts({ payload }: Given) {
  let payloads = $state([1, 2]);
  return (
    <div>
      <DialogTrigger payload={payloads[0]}>First</DialogTrigger>
      <DialogTrigger payload={payloads[1]}>Second</DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <span data-testid="content">{String(payload ?? "")}</span>
        <button type="button" onClick={() => (payloads = [8, 16])}>
          Update payloads
        </button>
      </DialogContent>
    </div>
  );
}

export const DialogReactive = () => <Dialog>{({ payload }: Given) => <ReactiveParts payload={payload} />}</Dialog>;

function ReactiveTriggers() {
  let payloads = $state([1, 2]);
  return (
    <div>
      <DialogTrigger handle="far" modal={false} payload={payloads[0]}>First</DialogTrigger>
      <DialogTrigger handle="far" modal={false} payload={payloads[1]}>Second</DialogTrigger>
      <button type="button" onClick={() => (payloads = [8, 16])}>
        Update payloads
      </button>
    </div>
  );
}

export const DialogReactiveApart = () => (
  <div>
    <ReactiveTriggers />
    <Dialog handle="far" modal={false} disablePointerDismissal>
      {({ payload }: Given) => (
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <span data-testid="content">{String(payload ?? "")}</span>
        </DialogContent>
      )}
    </Dialog>
  </div>
);
