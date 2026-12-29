import { Badge } from "@statosphere/ui/badge";
import { Button } from "@statosphere/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@statosphere/ui/command";
import { Check, PlusCircle } from "@statosphere/ui/icons/lucide";
import { toggled } from "@statosphere/ui/lib/data-table";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Separator } from "@statosphere/ui/separator";
import { Mark } from "./marks";

interface DataTableFacetedFilterProps {
  title: string;
  options: readonly { value: string; label: string }[];
  chosen: readonly string[];
  counts: Readonly<Record<string, number>>;
  onChange: (chosen: string[]) => void;
}

export const DataTableFacetedFilter = ({ title, options, chosen, counts, onChange }: DataTableFacetedFilterProps) => (
  <div class="contents">
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" class="h-8 border-dashed" />}>
        <PlusCircle />
        {title}
        <span class="flex items-center gap-1" hidden={chosen.length === 0}>
          <Separator orientation="vertical" class="mx-2 h-4 self-center!" />
          <Badge variant="secondary" class="rounded-sm px-1 font-normal lg:hidden">
            {chosen.length}
          </Badge>
          <span class="hidden gap-1 lg:flex">
            <span class="flex" hidden={chosen.length < 3}>
              <Badge variant="secondary" class="rounded-sm px-1 font-normal">
                {chosen.length} selected
              </Badge>
            </span>
            {options.map(({ value, label }) => (
              <span class="flex" hidden={chosen.length > 2 || !chosen.includes(value)}>
                <Badge variant="secondary" class="rounded-sm px-1 font-normal">
                  {label}
                </Badge>
              </span>
            ))}
          </span>
        </span>
      </PopoverTrigger>
      <PopoverContent class="w-[200px] p-0" align="start">
        <Command>
          <CommandInput placeholder={title} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map(({ value, label }) => (
                <CommandItem value={label} data-chosen={chosen.includes(value) || undefined} class="group/facet [&_.cn-command-item-indicator]:hidden" onSelect={() => onChange(toggled(chosen, value))}>
                  <span class="flex size-4 items-center justify-center rounded-[4px] border border-input group-data-chosen/facet:border-primary group-data-chosen/facet:bg-primary [&_svg]:invisible group-data-chosen/facet:[&_svg]:visible">
                    <Check class="size-3.5 text-primary-foreground!" />
                  </span>
                  <Mark value={value} />
                  <span>{label}</span>
                  <span class="ms-auto flex size-4 items-center justify-center font-mono text-xs text-muted-foreground">{counts[value] ?? ""}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <div class="contents" hidden={chosen.length === 0}>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem class="justify-center text-center [&_.cn-command-item-indicator]:hidden" disabled={chosen.length === 0} onSelect={() => onChange([])}>
                  Clear filters
                </CommandItem>
              </CommandGroup>
            </div>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  </div>
);
