import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Field } from "@statosphere/ui/field";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

export const Popups = () => (
  <div class="mx-auto w-64">
    <Field data-testid="select">
      <Select defaultValue="One">
        <SelectTrigger aria-label="Select"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="One">One</SelectItem></SelectContent>
      </Select>
    </Field>
    <Field data-testid="combobox">
      <Combobox>
        <ComboboxInput aria-label="Combobox" />
        <ComboboxContent><ComboboxList><ComboboxItem value="One">One</ComboboxItem></ComboboxList></ComboboxContent>
      </Combobox>
    </Field>
    <Field data-testid="popover">
      <Popover>
        <PopoverTrigger>Popover</PopoverTrigger>
        <PopoverContent>Content</PopoverContent>
      </Popover>
    </Field>
    <Field data-testid="dropdown-menu">
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent><DropdownMenuItem>One</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
    </Field>
    <Field data-testid="tooltip">
      <Tooltip>
        <TooltipTrigger>Tooltip</TooltipTrigger>
        <TooltipContent>Content</TooltipContent>
      </Tooltip>
    </Field>
    <Field data-testid="hover-card">
      <HoverCard>
        <HoverCardTrigger href="#">Card</HoverCardTrigger>
        <HoverCardContent>Content</HoverCardContent>
      </HoverCard>
    </Field>
  </div>
);
