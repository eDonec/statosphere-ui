import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

export function Context() {
  return (
    <ContextMenu>
      <ContextMenuTrigger class="fixed inset-4">Area</ContextMenuTrigger>
      <ContextMenuContent class="w-48">
        <ContextMenuItem class="h-20">First</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger class="h-7">More</ContextMenuSubTrigger>
          <ContextMenuSubContent class="w-44">
            <ContextMenuItem class="h-20">Save</ContextMenuItem>
            <ContextMenuItem class="h-20">Name</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuItem class="h-36">Last</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function Dropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger class="fixed bottom-2 left-44">Menu</DropdownMenuTrigger>
      <DropdownMenuContent class="w-48">
        <DropdownMenuItem class="h-40">First</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger class="h-7">More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent class="w-44">
            <DropdownMenuItem class="h-20">Save</DropdownMenuItem>
            <DropdownMenuItem class="h-20">Name</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem class="h-20">Last</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Inside() {
  return (
    <Popover>
      <PopoverTrigger class="fixed bottom-2 left-44">Panel</PopoverTrigger>
      <PopoverContent class="h-80 w-48">
        <div class="h-52" />
        <Popover>
          <PopoverTrigger class="h-7">More</PopoverTrigger>
          <PopoverContent side="right" class="h-40 w-44" data-testid="inner">
            Inner
          </PopoverContent>
        </Popover>
      </PopoverContent>
    </Popover>
  );
}
