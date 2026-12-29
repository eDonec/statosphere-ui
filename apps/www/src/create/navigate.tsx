import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";
import { items } from "./items";
import { create, set } from "./store";

const keywords = { block: "block blocks component components", example: "item items component components" };

const listed = Object.entries(items)
  .filter(([name]) => !/\d$/.test(name))
  .sort(([, a], [, b]) => a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title));

function Entry({ name, title, value }: { name: string; title: string; value: string }) {
  return (
    <CommandItem
      value={value}
      data-checked={create.item === name ? "true" : undefined}
      class="px-2"
      onSelect={(_, event) => {
        set({ item: name });
        (event.currentTarget as HTMLElement).closest("dialog")!.close();
      }}
    >
      {title}
    </CommandItem>
  );
}

export const Navigate = () => (
  <CommandDialog class="animate-none!">
    <Command loop data-dialog="navigate">
      <CommandInput placeholder="Search" />
      <CommandList>
        <CommandEmpty>No items found.</CommandEmpty>
        <CommandGroup>
          {listed.map(([name, { title, kind }]) => (
            <Entry name={name} title={title} value={`${title} ${keywords[kind]}`} />
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  </CommandDialog>
);
