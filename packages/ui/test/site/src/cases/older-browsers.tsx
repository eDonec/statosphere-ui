import olderBrowsers from "@statosphere/ui/behaviours/older-browsers";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { toast } from "@statosphere/ui/lib/toast";
import { Toaster } from "@statosphere/ui/toast";
import type { Children } from "statosphere";

function Expose() {
  $effect(() => {
    window.toasts = { toast };
  });
  return <span hidden />;
}

const Site = ({ children }: { children: Children }) => (
  <main use={olderBrowsers}>
    <Expose />
    {children}
    <Toaster timeout={0} />
  </main>
);

const Room = ({ modal }: { modal?: boolean }) => (
  <Dialog modal={modal}>
    <DialogTrigger>Open</DialogTrigger>
    <DialogContent showCloseButton={false}>
      <DialogTitle>Title</DialogTitle>
      <DialogDescription>Description</DialogDescription>
      <input aria-label="Name" />
      <DialogClose>Close</DialogClose>
    </DialogContent>
  </Dialog>
);

export const Modal = () => (
  <Site>
    <Room />
  </Site>
);

export const Loose = () => (
  <Site>
    <Room modal={false} />
  </Site>
);
