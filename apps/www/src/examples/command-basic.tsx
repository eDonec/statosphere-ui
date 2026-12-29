import { Button } from "@statosphere/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";

export default function CommandBasic() {
  const id = $id();

  return (
    <div class="flex flex-col gap-4">
      <Button commandfor={id} command="show-modal" variant="outline" class="w-fit">
        Open Menu
      </Button>
      <CommandDialog id={id}>
        <Command>
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Suggestions">
              <CommandItem>Calendar</CommandItem>
              <CommandItem>Search Emoji</CommandItem>
              <CommandItem>Calculator</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  );
}
