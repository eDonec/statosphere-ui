import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogOverlay, AlertDialogPortal, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Combobox, ComboboxChipsInput, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { Dialog, DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerOverlay, DrawerPortal, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuList, NavigationMenuTrigger } from "@statosphere/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import type { Children } from "statosphere";
import { record } from "../record";

type Given = { payload?: number | undefined };
const fruits = ["Apple", "Banana"];

const Around = ({ children, rows = 0 }: { children?: Children; rows?: number }) => (
  <div>
    <div data-testid="outside-wrapper">
      <div data-testid="aria-live" aria-live="polite" />
      <button type="button" data-testid="btn-1">One</button>
      <button type="button" data-testid="btn-2">Two</button>
      <span data-testid="hidden" aria-hidden="true">Hidden</span>
    </div>
    {children}
    {Array.from({ length: rows }, (_, at) => (
      <p>{`Row ${at}`}</p>
    ))}
  </div>
);

const Fruits = () => <ComboboxList>{(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>;

const Menu = ({ rows }: { rows?: number }) => (
  <Around rows={rows ?? 0}>
    <ContextMenu>
      <ContextMenuTrigger data-testid="reference" class="h-40 w-80 border">Surface</ContextMenuTrigger>
      <ContextMenuContent data-testid="floating">
        <ContextMenuItem>First</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  </Around>
);
const Field = ({ rows }: { rows?: number }) => (
  <Around rows={rows ?? 0}>
    <Combobox items={fruits}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent data-testid="floating">
        <Fruits />
      </ComboboxContent>
    </Combobox>
  </Around>
);
export const MenuAlone = () => <Menu />;
export const MenuRows = () => <Menu rows={1000} />;
export const FieldAlone = () => <Field />;
export const FieldRows = () => <Field rows={1000} />;

const Search = ({ modal, defaultOpen }: { modal?: boolean; defaultOpen?: boolean }) => (
  <Around>
    <Combobox items={fruits} modal={modal ?? false} defaultOpen={defaultOpen ?? false}>
      <ComboboxTrigger data-testid="reference">Open</ComboboxTrigger>
      <ComboboxContent data-testid="floating" aria-label="Demo">
        <ComboboxInput aria-label="Combobox input" showTrigger={false} />
        <Fruits />
      </ComboboxContent>
    </Combobox>
  </Around>
);
export const SearchModalOpen = () => <Search modal defaultOpen />;
export const SearchPlain = () => <Search />;

export const DropdownAround = () => (
  <Around>
    <DropdownMenu>
      <DropdownMenuTrigger data-testid="reference">Open</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="floating">
        <DropdownMenuItem>First</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </Around>
);
export const SelectAround = () => (
  <Around>
    <Select>
      <SelectTrigger data-testid="reference" aria-label="Fruit"><SelectValue /></SelectTrigger>
      <SelectContent data-testid="floating">
        <SelectItem value="Apple">Apple</SelectItem>
      </SelectContent>
    </Select>
  </Around>
);
export const PopoverAround = () => (
  <Around>
    <Popover modal>
      <PopoverTrigger data-testid="reference">Open</PopoverTrigger>
      <PopoverContent data-testid="floating">
        <PopoverTitle>Title</PopoverTitle>
      </PopoverContent>
    </Popover>
  </Around>
);

export const NestedLeaves = () => {
  let shown = $state(true);
  return (
    <div>
      <button type="button" onClick={() => (shown = !shown)}>toggle</button>
      <Dialog>
        <DialogTrigger>Trigger 0</DialogTrigger>
        <DialogContent data-testid="popup0">
          <DialogTitle>Outer</DialogTitle>
          {shown && (
            <div>
              <Dialog>
                <DialogTrigger>Trigger 1</DialogTrigger>
                <DialogContent data-testid="popup1">
                  <DialogTitle>Inner</DialogTitle>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const DialogGoes = () => {
  let shown = $state(true);
  $effect(() => void Object.assign(globalThis, { show: (next: boolean) => (shown = next) }));
  return (
    <div>
      {shown && <div><Dialog><DialogTrigger data-testid="reference">Open</DialogTrigger><DialogContent data-testid="floating"><DialogTitle>Title</DialogTitle></DialogContent></Dialog></div>}
    </div>
  );
};
export const DropdownMenuGoes = () => {
  let shown = $state(true);
  $effect(() => void Object.assign(globalThis, { show: (next: boolean) => (shown = next) }));
  return (
    <div>
      {shown && <div><DropdownMenu><DropdownMenuTrigger data-testid="reference">Open</DropdownMenuTrigger><DropdownMenuContent data-testid="floating"><DropdownMenuItem>First</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div>}
    </div>
  );
};
export const ContextMenuGoes = () => {
  let shown = $state(true);
  $effect(() => void Object.assign(globalThis, { show: (next: boolean) => (shown = next) }));
  return (
    <div>
      {shown && <div><ContextMenu><ContextMenuTrigger data-testid="reference">Open</ContextMenuTrigger><ContextMenuContent data-testid="floating"><ContextMenuItem>First</ContextMenuItem></ContextMenuContent></ContextMenu></div>}
    </div>
  );
};
export const SelectGoes = () => {
  let shown = $state(true);
  $effect(() => void Object.assign(globalThis, { show: (next: boolean) => (shown = next) }));
  return (
    <div>
      {shown && <div><Select><SelectTrigger data-testid="reference" aria-label="Fruit"><SelectValue /></SelectTrigger><SelectContent data-testid="floating"><SelectItem value="Apple">Apple</SelectItem></SelectContent></Select></div>}
    </div>
  );
};

export const NestedDrawerLeaves = () => {
  let shown = $state(true);
  return (
    <div>
      <button type="button" onClick={() => (shown = !shown)}>toggle</button>
      <Drawer>
        <DrawerTrigger>Trigger 0</DrawerTrigger>
        <DrawerContent data-testid="popup0">
          <DrawerTitle>Outer</DrawerTitle>
          {shown && (
            <div>
              <Drawer>
                <DrawerTrigger>Trigger 1</DrawerTrigger>
                <DrawerContent data-testid="popup1">
                  <DrawerTitle>Inner</DrawerTitle>
                </DrawerContent>
              </Drawer>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export const TooltipInput = () => (
  <Tooltip>
    <TooltipTrigger render={<input aria-label="Text" />} delay={0} />
    <TooltipContent data-testid="floating">Tip</TooltipContent>
  </Tooltip>
);
export const MenuInput = () => (
  <DropdownMenu defaultOpen>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="floating">
      <DropdownMenuItem>First</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
export const SelectInput = () => (
  <Select defaultOpen>
    <SelectTrigger aria-label="Fruit"><SelectValue /></SelectTrigger>
    <SelectContent data-testid="floating">
      <SelectItem value="Apple">Apple</SelectItem>
    </SelectContent>
  </Select>
);
export const NavigationInput = () => (
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Open</NavigationMenuTrigger>
        <NavigationMenuContent>
          <div data-testid="floating" class="w-60 p-4">
            <input aria-label="Text" />
          </div>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

export const Moves = () => {
  let top = $state(0);
  $effect(() => void Object.assign(globalThis, { move: () => (top = 100) }));
  return (
    <div>
      <Popover>
        <PopoverTrigger style={{ display: "block", width: "100px", height: "100px", position: "relative", top: `${top}px` }}>Trigger</PopoverTrigger>
        <PopoverContent data-testid="floating" style={{ width: "100px", height: "100px" }}>Popup</PopoverContent>
      </Popover>
    </div>
  );
};

export const Fading = () => (
  <div class="p-20">
    <style>{".own-fade { transition: opacity 200ms; opacity: 1; animation: none; }"}</style>
    <Tooltip>
      <TooltipTrigger delay={0} data-testid="trigger">Trigger</TooltipTrigger>
      <TooltipContent data-testid="floating" class="own-fade">Tooltip</TooltipContent>
    </Tooltip>
    <TooltipTrigger handle="far" delay={0} data-testid="first">First</TooltipTrigger>
    <TooltipTrigger handle="far" delay={0} data-testid="second">Second</TooltipTrigger>
    <Tooltip handle="far">
      <TooltipContent data-testid="far" class="own-fade">Tooltip</TooltipContent>
    </Tooltip>
  </div>
);

const Steps = ({ onStep }: { onStep(by: number): void }) => (
  <div>
    <button type="button" onClick={() => onStep(-1)}>Fewer</button>
    <button type="button" onClick={() => onStep(1)}>More</button>
  </div>
);
export const DialogNests = () => {
  let nesting = $state(1);
  return (
    <div>
      <Steps onStep={(by) => (nesting += by)} />
      {nesting === 0 && <DialogTrigger handle="far">Trigger</DialogTrigger>}
      {nesting === 1 && <div><DialogTrigger handle="far">Trigger</DialogTrigger></div>}
      {nesting === 2 && <div><div><DialogTrigger handle="far">Trigger</DialogTrigger></div></div>}
      {nesting === 3 && <div><div><div><DialogTrigger handle="far">Trigger</DialogTrigger></div></div></div>}
      <Dialog handle="far">
        <DialogContent showCloseButton={false} data-testid="floating">
          <DialogTitle>Title</DialogTitle>
          <DialogClose>Close</DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export const AlertDialogNests = () => {
  let nesting = $state(1);
  return (
    <div>
      <Steps onStep={(by) => (nesting += by)} />
      {nesting === 0 && <AlertDialogTrigger handle="far">Trigger</AlertDialogTrigger>}
      {nesting === 1 && <div><AlertDialogTrigger handle="far">Trigger</AlertDialogTrigger></div>}
      {nesting === 2 && <div><div><AlertDialogTrigger handle="far">Trigger</AlertDialogTrigger></div></div>}
      {nesting === 3 && <div><div><div><AlertDialogTrigger handle="far">Trigger</AlertDialogTrigger></div></div></div>}
      <AlertDialog handle="far">
        <AlertDialogContent data-testid="floating">
          <AlertDialogTitle>Title</AlertDialogTitle>
          <AlertDialogCancel>Close</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
export const PopoverNests = () => {
  let nesting = $state(1);
  return (
    <div>
      <Steps onStep={(by) => (nesting += by)} />
      {nesting === 0 && <PopoverTrigger handle="far">Trigger</PopoverTrigger>}
      {nesting === 1 && <div><PopoverTrigger handle="far">Trigger</PopoverTrigger></div>}
      {nesting === 2 && <div><div><PopoverTrigger handle="far">Trigger</PopoverTrigger></div></div>}
      {nesting === 3 && <div><div><div><PopoverTrigger handle="far">Trigger</PopoverTrigger></div></div></div>}
      <Popover handle="far">
        <PopoverContent data-testid="floating">
          <PopoverTitle>Title</PopoverTitle>
          <button type="button" commandfor="far" command="hide-popover">Close</button>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export const TriggerArrives = () => {
  let second = $state(false);
  return (
    <Dialog modal={false}>
      <DialogTrigger id="trigger-1">Trigger 1</DialogTrigger>
      {second && <DialogTrigger id="trigger-2">Trigger 2</DialogTrigger>}
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <button type="button" onClick={() => (second = true)}>Mount trigger 2</button>
      </DialogContent>
    </Dialog>
  );
};

export const PopoverRemounts = () => {
  let demo = $state(true);
  const rows = $derived([demo]);
  return (
    <div>
      <button type="button" onClick={() => (demo = !demo)}>Toggle</button>
      {rows.map((shown) => (
        <div key={`${shown}`}>
          <div style={{ display: "flex", "flex-direction": "column", "align-items": "flex-start", gap: "48px", margin: "50px" }}>
            <PopoverTrigger handle="far" id="trigger-0">Trigger 0</PopoverTrigger>
            {shown && <PopoverTrigger handle="far" id="trigger-1">Trigger 1</PopoverTrigger>}
          </div>
          <Popover handle="far" triggerId="trigger-0" open>
            <PopoverContent data-testid="floating" sideOffset={4} align="start">Content</PopoverContent>
          </Popover>
        </div>
      ))}
    </div>
  );
};

const expose = (turn: (id: string | null) => void): void => void Object.assign(globalThis, { turn });

export const DialogHandle = () => {
  let at = $state<string | null>(null);
  let open = $state(false);
  $effect(() => expose((id) => { if (id) at = id; open = !!id; }));
  return (
    <div>
      <DialogTrigger handle="far" id="trigger1" payload={1}>Trigger 1</DialogTrigger>
      <DialogTrigger handle="far" id="trigger2" payload={2}>Trigger 2</DialogTrigger>
      <Dialog handle="far" open={open} triggerId={at} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => <DialogContent><span data-testid="content">{String(payload ?? "")}</span></DialogContent>}
      </Dialog>
    </div>
  );
};
export const AlertDialogHandle = () => {
  let at = $state<string | null>(null);
  let open = $state(false);
  $effect(() => expose((id) => { if (id) at = id; open = !!id; }));
  return (
    <div>
      <AlertDialogTrigger handle="far" id="trigger1" payload={1}>Trigger 1</AlertDialogTrigger>
      <AlertDialogTrigger handle="far" id="trigger2" payload={2}>Trigger 2</AlertDialogTrigger>
      <AlertDialog handle="far" open={open} triggerId={at} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => <AlertDialogContent><span data-testid="content">{String(payload ?? "")}</span></AlertDialogContent>}
      </AlertDialog>
    </div>
  );
};
export const PopoverHandle = () => {
  let at = $state<string | null>(null);
  let open = $state(false);
  $effect(() => expose((id) => { if (id) at = id; open = !!id; }));
  return (
    <div>
      <PopoverTrigger handle="far" id="trigger1" payload={1}>Trigger 1</PopoverTrigger>
      <PopoverTrigger handle="far" id="trigger2" payload={2}>Trigger 2</PopoverTrigger>
      <Popover handle="far" open={open} triggerId={at} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => <PopoverContent><span data-testid="content">{String(payload ?? "")}</span></PopoverContent>}
      </Popover>
    </div>
  );
};
export const DropdownMenuHandle = () => {
  let at = $state<string | null>(null);
  let open = $state(false);
  $effect(() => expose((id) => { if (id) at = id; open = !!id; }));
  return (
    <div>
      <DropdownMenuTrigger handle="far" id="trigger1" payload={1}>Trigger 1</DropdownMenuTrigger>
      <DropdownMenuTrigger handle="far" id="trigger2" payload={2}>Trigger 2</DropdownMenuTrigger>
      <DropdownMenu handle="far" open={open} triggerId={at} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => <DropdownMenuContent><DropdownMenuItem><span data-testid="content">{String(payload ?? "")}</span></DropdownMenuItem></DropdownMenuContent>}
      </DropdownMenu>
    </div>
  );
};
export const TooltipHandle = () => {
  let at = $state<string | null>(null);
  let open = $state(false);
  $effect(() => expose((id) => { if (id) at = id; open = !!id; }));
  return (
    <div>
      <TooltipTrigger handle="far" id="trigger1" payload={1}>Trigger 1</TooltipTrigger>
      <TooltipTrigger handle="far" id="trigger2" payload={2}>Trigger 2</TooltipTrigger>
      <Tooltip handle="far" open={open} triggerId={at} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => <TooltipContent><span data-testid="content">{String(payload ?? "")}</span></TooltipContent>}
      </Tooltip>
    </div>
  );
};
export const HoverCardHandle = () => {
  let at = $state<string | null>(null);
  let open = $state(false);
  $effect(() => expose((id) => { if (id) at = id; open = !!id; }));
  return (
    <div>
      <HoverCardTrigger handle="far" id="trigger1" payload={1} href="#">Trigger 1</HoverCardTrigger>
      <HoverCardTrigger handle="far" id="trigger2" payload={2} href="#">Trigger 2</HoverCardTrigger>
      <HoverCard handle="far" open={open} triggerId={at} onOpenChange={(next) => (open = next)}>
        {({ payload }: Given) => <HoverCardContent><span data-testid="content">{String(payload ?? "")}</span></HoverCardContent>}
      </HoverCard>
    </div>
  );
};

export const BareInput = () => (
  <Combobox items={["One"]} defaultOpen>
    <ComboboxChipsInput aria-label="Item" style={{ width: "120px" }} />
    <ComboboxTrigger style={{ width: "240px" }}>Open</ComboboxTrigger>
    <ComboboxContent data-testid="floating" sideOffset={0} style={{ "min-width": "0px" }}>
      <ComboboxList>{(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox>
);

export const AlertStarts = () => (
  <AlertDialog defaultOpen>
    <AlertDialogTrigger>Trigger</AlertDialogTrigger>
    <AlertDialogContent data-testid="floating"><AlertDialogTitle>Title</AlertDialogTitle></AlertDialogContent>
  </AlertDialog>
);
export const PopoverContained = () => (
  <Popover defaultOpen>
    <PopoverTrigger>Trigger</PopoverTrigger>
    <PopoverContent data-testid="floating">Content</PopoverContent>
  </Popover>
);
export const PopoverDetached = () => (
  <div>
    <PopoverTrigger handle="far">Trigger</PopoverTrigger>
    <Popover handle="far" defaultOpen>
      <PopoverContent data-testid="floating">Content</PopoverContent>
    </Popover>
  </div>
);
export const PopoverSeveral = () => (
  <div>
    <PopoverTrigger handle="far">Trigger</PopoverTrigger>
    <PopoverTrigger handle="far">Other</PopoverTrigger>
    <Popover handle="far" defaultOpen>
      <PopoverContent data-testid="floating">Content</PopoverContent>
    </Popover>
  </div>
);

export const DrawnDiv = () => (
  <Dialog onOpenChange={(open) => record("open", open)}>
    <DialogTrigger>Trigger</DialogTrigger>
    <DialogPortal>
      <div class="fixed top-20 left-20 z-50 size-40 bg-white" data-testid="floating">Inside</div>
      <DialogOverlay render={<div />} data-testid="overlay" />
    </DialogPortal>
  </Dialog>
);
export const DrawnButton = () => (
  <Dialog onOpenChange={(open) => record("open", open)}>
    <DialogTrigger>Trigger</DialogTrigger>
    <DialogPortal>
      <div class="fixed top-20 left-20 z-50 size-40 bg-white" data-testid="floating">Inside</div>
      <DialogOverlay render={<button type="button" />} data-testid="overlay" />
    </DialogPortal>
  </Dialog>
);
export const DrawnKept = () => (
  <Dialog disablePointerDismissal>
    <DialogTrigger>Trigger</DialogTrigger>
    <DialogPortal>
      <div class="fixed top-20 left-20 z-50 size-40 bg-white" data-testid="floating">Inside</div>
      <DialogOverlay render={<div />} data-testid="overlay" />
    </DialogPortal>
  </Dialog>
);
export const DrawnDrawer = () => (
  <Drawer onOpenChange={(open) => record("open", open)}>
    <DrawerTrigger>Trigger</DrawerTrigger>
    <DrawerPortal>
      <div class="fixed top-20 left-20 z-50 size-40 bg-white" data-testid="floating">Inside</div>
      <DrawerOverlay render={<div />} data-testid="overlay" />
    </DrawerPortal>
  </Drawer>
);
export const DrawnDrawerKept = () => (
  <Drawer disablePointerDismissal onOpenChange={(open) => record("open", open)}>
    <DrawerTrigger>Trigger</DrawerTrigger>
    <DrawerPortal>
      <div class="fixed top-20 left-20 z-50 size-40 bg-white" data-testid="floating">Inside</div>
      <DrawerOverlay render={<div />} data-testid="overlay" />
    </DrawerPortal>
  </Drawer>
);
export const DrawnAlert = () => (
  <AlertDialog>
    <AlertDialogTrigger>Trigger</AlertDialogTrigger>
    <AlertDialogPortal>
      <div class="fixed top-20 left-20 z-50 size-40 bg-white" data-testid="floating">Inside</div>
      <AlertDialogOverlay render={<div />} data-testid="overlay" />
    </AlertDialogPortal>
  </AlertDialog>
);

const three = [...fruits, "Cherry"];
export const NoField = () => (
  <div>
    <Combobox items={three} onValueChange={(value) => record("value", value)}>
      <ComboboxTrigger>
        Pick <ComboboxValue />
      </ComboboxTrigger>
      <ComboboxContent data-testid="floating">
        <Fruits />
      </ComboboxContent>
    </Combobox>
    <button type="button">After</button>
  </div>
);
export const NoFieldOff = () => (
  <Combobox items={three} readOnly>
    <ComboboxTrigger>
      Pick <ComboboxValue />
    </ComboboxTrigger>
    <ComboboxContent data-testid="floating">
      <Fruits />
    </ComboboxContent>
  </Combobox>
);
export const NoFieldInline = () => (
  <Combobox items={three} inline onValueChange={(value) => record("value", value)}>
    <Fruits />
  </Combobox>
);
export const LateField = () => (
  <Combobox items={three}>
    <ComboboxContent data-testid="floating">
      <Fruits />
    </ComboboxContent>
    <ComboboxInput aria-label="Fruit" />
  </Combobox>
);
