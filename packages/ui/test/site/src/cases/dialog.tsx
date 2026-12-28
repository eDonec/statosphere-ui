import { Button } from "@statosphere/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";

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

export const NonModal = () => (
  <div>
    <Dialog modal={false}>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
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
