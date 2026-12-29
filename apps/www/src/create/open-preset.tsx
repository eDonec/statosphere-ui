import { Button } from "@statosphere/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@statosphere/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@statosphere/ui/drawer";
import { Field, FieldContent, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { presetOf } from "./preset-input";
import { open } from "./store";

const example = "b2D0wqNxT";
const title = "Open Preset";
const description = "Paste a preset code to load a saved configuration.";

function Form({ drawer = false }: { drawer?: boolean }) {
  const id = $id();
  let text = $state("");
  const code = $derived(presetOf(text));
  const wrong = $derived(text.trim() !== "" && code === null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!code) return;
        open(code);
        event.currentTarget.closest("dialog")!.close();
        text = "";
      }}
    >
      {drawer ? null : (
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
      )}
      <div class={drawer ? "px-4 py-2" : "py-4"}>
        <Field data-invalid={wrong || undefined}>
          <FieldLabel for={id} class="sr-only">
            Preset code
          </FieldLabel>
          <FieldContent>
            <Input
              id={id}
              value={text}
              onInput={(event) => (text = event.currentTarget.value)}
              placeholder={`${example} or --preset ${example}`}
              autocapitalize="none"
              autocomplete="off"
              spellcheck={false}
              autofocus={!drawer}
              aria-invalid={wrong}
              class="h-10 md:h-8"
            />
          </FieldContent>
        </Field>
      </div>
      {drawer ? (
        <DrawerFooter>
          <Button type="submit" class="h-10" disabled={!code}>
            Open
          </Button>
          <DrawerClose render={<Button variant="outline" class="h-10" />}>Cancel</DrawerClose>
        </DrawerFooter>
      ) : (
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" disabled={!code}>
            Open
          </Button>
        </DialogFooter>
      )}
    </form>
  );
}

export const OpenPreset = () => (
  <>
    <Dialog>
      <DialogContent data-dialog="open" class="dark">
        <Form />
      </DialogContent>
    </Dialog>
    <Drawer>
      <DrawerContent data-dialog="open-narrow" class="dark rounded-t-2xl!">
        <DrawerHeader>
          <DrawerTitle class="text-xl">{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <Form drawer />
      </DrawerContent>
    </Drawer>
  </>
);
