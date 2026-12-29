import { Button } from "@statosphere/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff } from "@statosphere/ui/icons/lucide";

interface DataTableColumnHeaderProps {
  title: string;
  sorted: "asc" | "desc" | "";
  onSort: (way: "asc" | "desc") => void;
  onHide: () => void;
}

export const DataTableColumnHeader = ({ title, sorted, onSort, onHide }: DataTableColumnHeaderProps) => (
  <div class="flex items-center gap-2">
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="sm" class="-ms-3 h-8 data-popup-open:bg-accent" />}>
        <span>{title}</span>
        {sorted === "desc" ? <ArrowDown /> : null}
        {sorted === "asc" ? <ArrowUp /> : null}
        {sorted === "" ? <ChevronsUpDown /> : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={() => onSort("asc")}>
          <ArrowUp />
          Asc
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSort("desc")}>
          <ArrowDown />
          Desc
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onHide}>
          <EyeOff />
          Hide
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);
