import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Button } from "@statosphere/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  type DialogProps,
  DialogTitle,
  DialogTrigger,
} from "@statosphere/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { ScrollArea } from "@statosphere/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import type { Children } from "statosphere";

type Kind = "contained" | "detached" | "several";

function Test({ kind = "contained", root, content, children }: { kind?: Kind; root?: Omit<DialogProps, "children">; content?: Parameters<typeof DialogContent>[0]; children?: Children }) {
  const loose = root?.modal !== undefined && root.modal !== true;
  const away = kind === "contained" ? {} : { handle: "test-dialog", modal: !loose };
  const text = children ?? (
    <>
      <p>Dialog content</p>
      <DialogClose>Close</DialogClose>
    </>
  );
  return (
    <div>
      <button type="button">Before</button>
      {kind !== "contained" && <DialogTrigger {...away}>Open</DialogTrigger>}
      {kind === "several" && <DialogTrigger {...away}>Open another</DialogTrigger>}
      <Dialog {...root} {...(kind === "contained" ? {} : { id: "test-dialog" })}>
        {kind === "contained" && <DialogTrigger>Open</DialogTrigger>}
        <DialogContent data-testid="content" showCloseButton={false} {...content}>
          {text}
        </DialogContent>
      </Dialog>
      <button type="button">After</button>
    </div>
  );
}

export const Contained = () => <Test />;
export const Detached = () => <Test kind="detached" />;
export const Several = () => <Test kind="several" />;
export const LooseContained = () => <Test root={{ modal: false }} />;
export const LooseDetached = () => <Test kind="detached" root={{ modal: false }} />;
export const LooseSeveral = () => <Test kind="several" root={{ modal: false }} />;
export const StayContained = () => <Test root={{ disablePointerDismissal: true }} />;
export const StayDetached = () => <Test kind="detached" root={{ disablePointerDismissal: true }} />;
export const StaySeveral = () => <Test kind="several" root={{ disablePointerDismissal: true }} />;
export const FalseContained = () => <Test root={{ disablePointerDismissal: false }} />;
export const FalseDetached = () => <Test kind="detached" root={{ disablePointerDismissal: false }} />;
export const FalseSeveral = () => <Test kind="several" root={{ disablePointerDismissal: false }} />;

function Popups() {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Select>
        <SelectTrigger aria-label="Fruit">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Apple</SelectItem>
        </SelectContent>
      </Select>
    </>
  );
}

export const PopupsContained = () => (
  <Test>
    <Popups />
  </Test>
);
export const PopupsDetached = () => (
  <Test kind="detached">
    <Popups />
  </Test>
);
export const PopupsSeveral = () => (
  <Test kind="several">
    <Popups />
  </Test>
);

const RemovesItself = () => (
  <button type="button" onPointerDown={(event) => event.currentTarget.remove()}>
    Remove me
  </button>
);
const Removal = () => (
  <>
    <RemovesItself />
    <input aria-label="Field" />
  </>
);
export const RemovalContained = () => (
  <Test>
    <Removal />
  </Test>
);
export const RemovalDetached = () => (
  <Test kind="detached">
    <Removal />
  </Test>
);
export const RemovalSeveral = () => (
  <Test kind="several">
    <Removal />
  </Test>
);

function InMenu({ kind }: { kind: Kind }) {
  const away = { handle: "menu-dialog" };
  return (
    <div>
      {kind === "several" && <DialogTrigger {...away}>Open another</DialogTrigger>}
      <DropdownMenu>
        <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
          <Dialog {...(kind === "contained" ? {} : { id: "menu-dialog" })}>
            <DialogTrigger role="menuitem" data-keep-open="" {...(kind === "contained" ? {} : away)}>
              Open dialog
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>Inner</DialogTitle>
            </DialogContent>
          </Dialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
export const InMenuContained = () => <InMenu kind="contained" />;
export const InMenuDetached = () => <InMenu kind="detached" />;
export const InMenuSeveral = () => <InMenu kind="several" />;

export const FromMenu = () => (
  <div>
    <DropdownMenu>
      <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DialogTrigger handle="from-menu" role="menuitem">
          Open dialog
        </DialogTrigger>
      </DropdownMenuContent>
    </DropdownMenu>
    <Dialog id="from-menu">
      <DialogContent>
        <DialogTitle>From a menu</DialogTitle>
      </DialogContent>
    </Dialog>
  </div>
);

export const Basic = () => (
  <div>
    <button type="button">Before</button>
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogHeader>
        <input aria-label="Name" />
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <button type="button">After</button>
  </div>
);

export const Tall = () => (
  <div class="h-[300vh]">
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <div data-testid="scroller" class="h-40 overflow-y-auto">
          <div class="h-80">Long</div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
);

export const DefaultOpen = () => <Test root={{ defaultOpen: true }} />;
export const DefaultOpenLoose = () => <Test root={{ defaultOpen: true, modal: false }} />;

const Fields = () => (
  <>
    <input aria-label="First" />
    <input aria-label="Second" id="second" />
    <DialogClose>Close</DialogClose>
  </>
);
const focus = (root: Omit<DialogProps, "children">, content: Parameters<typeof DialogContent>[0]) => (
  <div>
    <Test root={root} content={content}>
      <Fields />
    </Test>
    <input aria-label="Elsewhere" id="elsewhere" />
  </div>
);
export const Focus = () => focus({ modal: false }, {});
export const FocusModal = () => focus({}, {});
export const FocusSecond = () => focus({ modal: false }, { initialFocus: "second" });
export const FocusSecondModal = () => focus({}, { initialFocus: "second" });
export const FocusNone = () => focus({ modal: false }, { initialFocus: false });
export const FocusNoneModal = () => focus({}, { initialFocus: false });
export const FocusElsewhere = () => focus({ modal: false }, { initialFocus: "elsewhere" });
export const FinalElsewhere = () => focus({}, { finalFocus: "elsewhere" });
export const FinalNone = () => focus({}, { finalFocus: false });
export const FinalBoth = () => focus({ modal: false }, { initialFocus: "elsewhere", finalFocus: "elsewhere" });
export const FocusInForm = () => (
  <Test root={{ modal: false }}>
    <form class="contents">
      <input aria-label="First" />
      <button type="button">Second</button>
    </form>
  </Test>
);

export const Trap = () => (
  <Test root={{ defaultOpen: true, modal: "trap-focus" }}>
    <form class="contents">
      <input aria-label="First" />
      <button type="button">Second</button>
    </form>
  </Test>
);
export const TrapScrollArea = () => (
  <Test root={{ defaultOpen: true, modal: "trap-focus" }}>
    <ScrollArea class="size-50">
      <div class="size-25">Content that does not scroll</div>
    </ScrollArea>
  </Test>
);

export const Nested = () => (
  <Dialog>
    <DialogTrigger>Open 1</DialogTrigger>
    <DialogContent data-testid="level-1" showCloseButton={false}>
      <DialogTitle>One</DialogTitle>
      <Dialog>
        <DialogTrigger>Open 2</DialogTrigger>
        <DialogContent data-testid="level-2" showCloseButton={false}>
          <DialogTitle>Two</DialogTitle>
          <Dialog>
            <DialogTrigger>Open 3</DialogTrigger>
            <DialogContent data-testid="level-3" showCloseButton={false}>
              <DialogTitle>Three</DialogTitle>
            </DialogContent>
          </Dialog>
        </DialogContent>
      </Dialog>
    </DialogContent>
  </Dialog>
);
export const NestedAlert = () => (
  <Dialog>
    <DialogTrigger>Open 1</DialogTrigger>
    <DialogContent data-testid="level-1" showCloseButton={false}>
      <DialogTitle>One</DialogTitle>
      <AlertDialog>
        <AlertDialogTrigger>Open 2</AlertDialogTrigger>
        <AlertDialogContent data-testid="level-2">
          <AlertDialogTitle>Two</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    </DialogContent>
  </Dialog>
);
export const InAlert = () => (
  <AlertDialog>
    <AlertDialogTrigger>Open 1</AlertDialogTrigger>
    <AlertDialogContent data-testid="level-1">
      <AlertDialogTitle>One</AlertDialogTitle>
      <Dialog>
        <DialogTrigger>Open 2</DialogTrigger>
        <DialogContent data-testid="level-2" showCloseButton={false}>
          <DialogTitle>Two</DialogTitle>
        </DialogContent>
      </Dialog>
    </AlertDialogContent>
  </AlertDialog>
);
export const OneByOne = () => (
  <div>
    <DialogTrigger handle="level-1">Open 1</DialogTrigger>
    <Dialog id="level-1">
      <DialogContent data-testid="level-1" showCloseButton={false}>
        <DialogTrigger handle="level-2">Open 2</DialogTrigger>
      </DialogContent>
    </Dialog>
    <Dialog id="level-2">
      <DialogContent data-testid="level-2" showCloseButton={false}>
        <DialogTrigger handle="level-3">Open 3</DialogTrigger>
      </DialogContent>
    </Dialog>
    <Dialog id="level-3">
      <DialogContent data-testid="level-3" showCloseButton={false}>
        Last
      </DialogContent>
    </Dialog>
  </div>
);

export const Unrelated = () => (
  <div>
    <Dialog defaultOpen modal={false} disablePointerDismissal>
      <DialogContent showCloseButton={false}>
        <textarea aria-label="Field" />
      </DialogContent>
    </Dialog>
    <AlertDialogTrigger handle="unrelated" tabindex={-1} class="fixed start-0 top-0 size-10">
      Surface
    </AlertDialogTrigger>
    <AlertDialog id="unrelated">
      <AlertDialogContent>
        <AlertDialogCancel>Go back</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  </div>
);

export const Disabled = () => (
  <div>
    <Dialog>
      <DialogTrigger disabled>Plain</DialogTrigger>
      <DialogTrigger disabled render={<Button variant="outline" />}>
        Rendered
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
      </DialogContent>
    </Dialog>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogClose disabled>Plain close</DialogClose>
        <DialogClose disabled render={<Button variant="outline" />}>
          Rendered close
        </DialogClose>
        <DialogClose onClick={undefined}>Close</DialogClose>
      </DialogContent>
    </Dialog>
  </div>
);

export const Parts = () => (
  <Dialog id="parts">
    <DialogTrigger data-testid="trigger" lang="fr" class="custom" style={{ color: "green" }}>
      Open
    </DialogTrigger>
    <DialogContent data-testid="popup" lang="fr" class="custom" style={{ color: "green" }}>
      <DialogTitle data-testid="title" lang="fr" class="custom" style={{ color: "green" }}>
        Title
      </DialogTitle>
      <DialogDescription data-testid="description" lang="fr" class="custom" style={{ color: "green" }}>
        Description
      </DialogDescription>
      <DialogClose data-testid="close" lang="fr" class="custom" style={{ color: "green" }}>
        Close it
      </DialogClose>
      <DialogOverlay data-testid="backdrop" lang="fr" class="custom" style={{ color: "green" }} />
    </DialogContent>
  </Dialog>
);

export const Lasting = () => (
  <Dialog>
    <DialogTrigger>Open</DialogTrigger>
    <DialogContent class="duration-500">
      <DialogTitle>Lasting</DialogTitle>
    </DialogContent>
  </Dialog>
);
