import { Button } from "@statosphere/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@statosphere/ui/dialog";
import { Field, FieldContent, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { presetOf } from "./preset-input";
import { open } from "./store";

const example = "b2D0wqNxT";

function Form() {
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
      <DialogHeader>
        <DialogTitle>Open Preset</DialogTitle>
        <DialogDescription>Paste a preset code to load a saved configuration.</DialogDescription>
      </DialogHeader>
      <div class="py-4">
        <Field data-invalid={wrong || undefined}>
          <FieldLabel for="preset-code" class="sr-only">
            Preset code
          </FieldLabel>
          <FieldContent>
            <Input
              id="preset-code"
              value={text}
              onInput={(event) => (text = event.currentTarget.value)}
              placeholder={`${example} or --preset ${example}`}
              autocapitalize="none"
              autocomplete="off"
              spellcheck={false}
              autofocus
              aria-invalid={wrong}
              class="h-10 md:h-8"
            />
          </FieldContent>
        </Field>
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={!code}>
          Open
        </Button>
      </DialogFooter>
    </form>
  );
}

export const OpenPreset = () => (
  <Dialog>
    <DialogContent data-dialog="open" class="dark">
      <Form />
    </DialogContent>
  </Dialog>
);
