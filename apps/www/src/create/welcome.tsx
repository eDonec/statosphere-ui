import { Button } from "@statosphere/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@statosphere/ui/dialog";
import welcome from "../behaviours/welcome.client";

const Mark = () => (
  <svg viewBox="0 0 32 32" class="size-12" aria-hidden="true">
    <path fill="currentColor" d="M4 4h11v11H4zM4 17h11v11H4zM17 17h11v11H17z" />
    <circle cx="22.5" cy="9.5" r="6" fill="#ffd21f" />
  </svg>
);

export const Welcome = () => (
  <Dialog>
    <DialogContent
      showCloseButton={false}
      class="dialog-ring max-w-92 min-w-0 gap-0 overflow-hidden rounded-xl p-0 sm:max-w-sm dark:bg-neutral-900"
    >
      <div use={welcome} class="flex aspect-[2/1.2] w-full items-center justify-center rounded-t-xl bg-neutral-950 text-center text-neutral-100 sm:aspect-2/1">
        <Mark />
      </div>
      <DialogHeader class="gap-1 p-4">
        <DialogTitle class="text-left text-base leading-6">Build your own StatoSphere UI</DialogTitle>
        <DialogDescription class="text-left leading-relaxed text-foreground">
          Customize everything from the ground up. Pick your style, font, color scheme, and more.
        </DialogDescription>
        <p class="mt-2 text-left text-sm leading-relaxed font-medium text-foreground">Available for every StatoSphere site.</p>
      </DialogHeader>
      <DialogFooter class="m-0">
        <DialogClose render={<Button class="w-full" />}>Get Started</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
