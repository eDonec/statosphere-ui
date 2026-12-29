import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";

const rows = Array.from({ length: 40 }, (_, at) => `Row ${at + 1}`);

export const TallAtPointer = () => (
  <ContextMenu>
    <ContextMenuTrigger class="block h-120 w-full">Surface</ContextMenuTrigger>
    <ContextMenuContent>{rows.map((row) => <ContextMenuItem>{row}</ContextMenuItem>)}</ContextMenuContent>
  </ContextMenu>
);

export const TallSub = () => (
  <DropdownMenu>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>{rows.map((row) => <DropdownMenuItem>{row}</DropdownMenuItem>)}</DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuContent>
  </DropdownMenu>
);
