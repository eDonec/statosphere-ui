import type { Children } from "statosphere";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerSwipeHandle, DrawerTitle, DrawerTrigger, type DrawerProps } from "@statosphere/ui/drawer";

function Sample({ name = "Drawer", children, ...props }: DrawerProps & { name?: string; children?: Children }) {
  return (
    <Drawer showSwipeHandle {...props}>
      <DrawerTrigger>{`Open ${name}`}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{name}</DrawerTitle>
          <DrawerDescription>Description</DrawerDescription>
        </DrawerHeader>
        <div data-testid={`${name} body`} style="height: 200px; width: 100px">
          {children}
        </div>
        <DrawerFooter>
          <DrawerClose>{`Close ${name}`}</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export const Basic = () => (
  <div data-vaul-drawer-wrapper>
    <Sample />
    <button type="button">Outside</button>
  </div>
);

export const Scaled = () => (
  <div data-vaul-drawer-wrapper>
    <Sample shouldScaleBackground />
  </div>
);

export const Directions = () => (
  <div>
    {(["up", "down", "left", "right"] as const).map((direction) => (
      <Sample name={direction} swipeDirection={direction} />
    ))}
  </div>
);

export const NonDismissible = () => <Sample disablePointerDismissal />;

export const Plain = () => (
  <div>
    <Sample name="light" modal={false} swipeDirection="right" />
    <Sample name="firm" modal={false} disablePointerDismissal swipeDirection="right" />
    <button type="button">Outside</button>
  </div>
);

export const Snaps = () => <Sample snapPoints={["200px", 0.5, 1]} />;
export const SnapsUp = () => <Sample snapPoints={["200px", 0.5, 1]} swipeDirection="up" />;
export const SnapsStart = () => <Sample snapPoints={["200px", 0.5, 1]} defaultSnapPoint={0.5} />;
export const SnapsStep = () => <Sample snapPoints={["200px", 0.5, 1]} defaultSnapPoint={1} snapToSequentialPoints />;
export const SnapsTwins = () => <Sample snapPoints={["10rem", 160, "nonsense", 5000, 1]} />;
export const SnapOne = () => <Sample snapPoints={[0.5]} />;

export const Nested = () => (
  <Sample name="first">
    <Sample name="second">
      <Sample name="third" swipeDirection="left" />
    </Sample>
  </Sample>
);

export const Scroll = () => (
  <Sample>
    <div data-testid="scroller" style="height: 100px; overflow-y: auto">
      <div style="height: 600px">Long</div>
    </div>
    <div data-testid="shelf" style="width: 100px; height: 50px; overflow-x: auto">
      <div style="width: 600px; height: 40px">Wide</div>
    </div>
    <input type="range" aria-label="Range" />
    <input aria-label="Name" value="Some text" />
    <div data-base-ui-swipe-ignore data-testid="ignored" style="height: 20px">
      Ignored
    </div>
    <div data-swipe-ignore data-testid="legacy" style="height: 20px">
      Not ignored
    </div>
    <div contenteditable data-testid="editable" style="user-select: text">
      Editable
    </div>
    <textarea aria-label="Notes">Some notes</textarea>
    <p data-testid="text">Plain text</p>
    <button type="button">Action</button>
  </Sample>
);

export const Edges = () => (
  <div>
    {(["up", "down", "left", "right"] as const).map((direction) => (
      <Sample name={direction} swipeDirection={direction} {...(direction === "down" ? { snapPoints: ["500px", 1] } : {})}>
        <div data-testid={`${direction} tall`} style="width: 80px; height: 60px; overflow-y: auto">
          <div style="height: 600px">Tall</div>
        </div>
        <div data-testid={`${direction} wide`} style="width: 80px; height: 60px; overflow-x: auto">
          <div style="width: 600px; height: 40px">Wide</div>
        </div>
      </Sample>
    ))}
  </div>
);

export const Others = () => (
  <Sample name="first">
    <Sample name="second">
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog</DialogTitle>
        </DialogContent>
      </Dialog>
      <AlertDialog>
        <AlertDialogTrigger>Open alert</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Alert</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    </Sample>
  </Sample>
);

const mark = (id: string) => ({ "data-testid": id, lang: "fr", class: "author", style: { color: "rgb(0, 128, 0)" } });

export const Forwarded = () => (
  <Drawer>
    <DrawerTrigger {...mark("trigger")}>Open</DrawerTrigger>
    <DrawerContent {...mark("content")} id="own">
      <DrawerSwipeHandle {...mark("handle")} />
      <DrawerHeader {...mark("header")}>
        <DrawerTitle {...mark("title")}>Title</DrawerTitle>
        <DrawerDescription {...mark("description")}>Description</DrawerDescription>
      </DrawerHeader>
      <DrawerFooter {...mark("footer")}>
        <DrawerClose {...mark("close")}>Close</DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
);

const Focusing = (content: Parameters<typeof DrawerContent>[0]) => (
  <div>
    <input aria-label="Elsewhere" id="elsewhere" />
    <Drawer>
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent {...content}>
        <DrawerTitle>Drawer</DrawerTitle>
        <input aria-label="First" />
        <input aria-label="Second" id="second" />
      </DrawerContent>
    </Drawer>
  </div>
);
export const FocusPopup = () => <Focusing />;
export const FocusSecond = () => <Focusing initialFocus="second" />;
export const FocusNone = () => <Focusing initialFocus={false} />;
export const FinalElsewhere = () => <Focusing finalFocus="elsewhere" />;
export const FinalNone = () => <Focusing finalFocus={false} />;

export const Held = () => {
  let open = $state(false);
  return (
    <Drawer open={open} showSwipeHandle>
      <DrawerTrigger onClick={() => (open = true)}>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Drawer</DrawerTitle>
        <DrawerClose>Close Drawer</DrawerClose>
        <button type="button" onClick={() => (open = false)}>Done</button>
      </DrawerContent>
    </Drawer>
  );
};
export const Taken = () => {
  let open = $state(false);
  return (
    <Drawer open={open} onOpenChange={(next) => (open = next)}>
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Drawer</DrawerTitle>
      </DrawerContent>
    </Drawer>
  );
};
export const DefaultOpen = () => <Sample defaultOpen />;
export const SnapsHeld = () => {
  const points = [0.1, "148px", "355px", 1];
  let point = $state<number | string | null>("148px");
  return (
    <div>
      <output>{points.indexOf(point!)}</output>
      <button type="button" onClick={() => (point = "355px")}>Further</button>
      <Drawer open showSwipeHandle snapPoints={points} snapPoint={point} onSnapPointChange={(next) => (point = next)}>
        <DrawerContent>
          <DrawerTitle>Drawer</DrawerTitle>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export const Redirect = () => (
  <Drawer showSwipeHandle>
    <DrawerTrigger>Open Drawer</DrawerTrigger>
    <DrawerContent>
      <DrawerTitle>Drawer</DrawerTitle>
      <a href="/drawer/LongPage/">another route</a>
    </DrawerContent>
  </Drawer>
);

export const LongPage = () => (
  <div>
    <p class="pb-[120vh]">scroll down</p>
    <p data-testid="far" class="py-32">
      content only visible after scroll
    </p>
  </div>
);
