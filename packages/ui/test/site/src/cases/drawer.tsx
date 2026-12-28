import type { Children } from "statosphere";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger, type DrawerProps } from "@statosphere/ui/drawer";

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
    <div data-swipe-ignore data-testid="ignored" style="height: 20px">
      Ignored
    </div>
  </Sample>
);
