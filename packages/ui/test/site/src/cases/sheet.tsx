import { Button } from "@statosphere/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";

const sides = ["top", "right", "bottom", "left"] as const;

export const Sides = () => (
  <div>
    {sides.map((side) => (
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>{side}</SheetTrigger>
        <SheetContent side={side}>
          <SheetHeader>
            <SheetTitle>{`Sheet ${side}`}</SheetTitle>
            <SheetDescription>Description</SheetDescription>
          </SheetHeader>
          <input aria-label="Name" />
          <SheetFooter>
            <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    ))}
  </div>
);

export const Bare = () => (
  <Sheet>
    <SheetTrigger>Open</SheetTrigger>
    <SheetContent showCloseButton={false}>
      <SheetTitle>Title</SheetTitle>
    </SheetContent>
  </Sheet>
);

export const NonModal = () => (
  <div>
    <Sheet modal={false}>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent>
        <SheetTitle>Title</SheetTitle>
      </SheetContent>
    </Sheet>
    <button type="button">After</button>
  </div>
);

export const Kept = () => (
  <Sheet disablePointerDismissal>
    <SheetTrigger>Open</SheetTrigger>
    <SheetContent>
      <SheetTitle>Title</SheetTitle>
    </SheetContent>
  </Sheet>
);
