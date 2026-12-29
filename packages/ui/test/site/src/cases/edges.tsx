import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";

const wide = "relative ms-40 after:absolute after:-inset-x-10 after:inset-y-0 after:content-['']";
export const WideMenu = () => (
  <DropdownMenu>
    <DropdownMenuTrigger class={wide}>Open</DropdownMenuTrigger>
    <DropdownMenuContent side="bottom" align="start">
      <DropdownMenuItem>One</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
export const WideSelect = () => (
  <Select>
    <SelectTrigger aria-label="Open" class={wide}><SelectValue placeholder="Pick one" /></SelectTrigger>
    <SelectContent alignItemWithTrigger={false}>
      <SelectItem value="one">One</SelectItem>
    </SelectContent>
  </Select>
);
export const WideCombobox = () => (
  <Combobox>
    <ComboboxTrigger aria-label="Open" class={wide}>Pick one</ComboboxTrigger>
    <ComboboxContent>
      <ComboboxInput aria-label="Search" showTrigger={false} />
      <ComboboxList>
        <ComboboxItem value="one">One</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
);
