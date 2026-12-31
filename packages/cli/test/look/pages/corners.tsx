import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

const corners = ["top-1 left-1", "top-1 right-1", "bottom-1 left-1", "right-1 bottom-1"];
const fruits = { apple: "Apple", banana: "Banana", cherry: "Cherry", grape: "Grape" };

export default function Corners() {
  return (
    <div>
      {corners.map((corner) => (
        <div key={corner} class={`fixed flex max-w-40 flex-wrap gap-1 sm:max-w-none ${corner}`}>
          <Select items={fruits}>
            <SelectTrigger class="w-24">
              <SelectValue placeholder="Fruit" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(fruits).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger>Popover</PopoverTrigger>
            <PopoverContent align="start">A text in a popover that is as wide as it can be.</PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>First</DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>Second</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
          <HoverCard>
            <HoverCardTrigger href="#card">Card</HoverCardTrigger>
            <HoverCardContent side="left">A text in a card.</HoverCardContent>
          </HoverCard>
          <Tooltip>
            <TooltipTrigger>Tip</TooltipTrigger>
            <TooltipContent side="right">A tip</TooltipContent>
          </Tooltip>
        </div>
      ))}
    </div>
  );
}
