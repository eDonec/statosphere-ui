import { Button } from "@statosphere/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { ChevronsUpDown } from "@statosphere/ui/icons/lucide";
import { Label } from "@statosphere/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { models, types } from "./models";

const Explained = () => (
  <HoverCard>
    <HoverCardTrigger delay={200} render={<Label for="model" />}>
      Model
    </HoverCardTrigger>
    <HoverCardContent align="start" side="left" class="w-[260px] text-sm">
      The model which will generate the completion. Some models are suitable for natural language tasks, others specialize in code. Learn more.
    </HoverCardContent>
  </HoverCard>
);

export function Model() {
  let chosen = $state("text-davinci-003");
  let peeked = $state("text-davinci-003");
  return (
    <div class="grid gap-3">
      <Explained />
      <Popover>
        <PopoverTrigger render={<Button variant="outline" id="model" role="combobox" class="w-full justify-between" />}>
          <span class="truncate">{chosen}</span>
          <ChevronsUpDown class="text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent align="end" class="w-[250px] overflow-visible p-0">
          <div class="absolute end-full top-0 me-1 min-h-[280px] w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md">
            {models.map(({ name, description, strengths }) => (
              <div class="grid gap-2" hidden={peeked !== name}>
                <h4 class="leading-none font-medium">{name}</h4>
                <div class="text-sm text-muted-foreground">{description}</div>
                {strengths ? (
                  <div class="mt-4 grid gap-2">
                    <h5 class="text-sm leading-none font-medium">Strengths</h5>
                    <p class="text-sm text-muted-foreground">{strengths}</p>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <Command loop defaultValue="text-davinci-003" onValueChange={(name) => (peeked = name)}>
            <CommandInput placeholder="Search Models..." />
            <CommandList class="h-(--cmdk-list-height) max-h-[400px]">
              <CommandEmpty>No Models found.</CommandEmpty>
              {types.map((type) => (
                <CommandGroup heading={type}>
                  {models
                    .filter((model) => model.type === type)
                    .map(({ name }) => (
                      <CommandItem
                        value={name}
                        data-checked={chosen === name || undefined}
                        class="aria-selected:bg-primary aria-selected:text-primary-foreground"
                        onSelect={(_, event) => {
                          chosen = name;
                          (event.target as Element).closest<HTMLElement>("[popover]")?.hidePopover();
                        }}
                      >
                        {name}
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
