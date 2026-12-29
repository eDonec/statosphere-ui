import { Button } from "@statosphere/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { Settings2 } from "@statosphere/ui/icons/lucide";
import { toggled } from "@statosphere/ui/lib/data-table";

interface DataTableViewOptionsProps {
  columns: readonly string[];
  hidden: readonly string[];
  onChange: (hidden: string[]) => void;
}

export const DataTableViewOptions = ({ columns, hidden, onChange }: DataTableViewOptionsProps) => (
  <div class="contents">
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" class="ms-auto hidden h-8 lg:flex" />}>
        <Settings2 />
        View
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-[150px]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {columns.map((column) => (
            <DropdownMenuCheckboxItem class="capitalize" checked={!hidden.includes(column)} onCheckedChange={(on) => onChange(toggled(hidden, column, !on))}>
              {column}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);
