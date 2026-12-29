import { CreditCardIcon, SettingsIcon, UserIcon } from "@statosphere/ui/icons/lucide";
import { Button } from "@statosphere/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@statosphere/ui/command";

export default function CommandWithShortcuts() {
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
            <CommandGroup heading="Settings">
              <CommandItem>
                <UserIcon />
                <span>Profile</span>
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <CreditCardIcon />
                <span>Billing</span>
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <SettingsIcon />
                <span>Settings</span>
                <CommandShortcut>⌘S</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  );
}
