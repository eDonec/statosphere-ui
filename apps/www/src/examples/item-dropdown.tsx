import { ChevronDownIcon } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarFallback } from "@statosphere/ui/avatar";
import { Button } from "@statosphere/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@statosphere/ui/item";

const people = [
  {
    username: "clara",
    email: "clara@example.com",
  },
  {
    username: "jonas",
    email: "jonas@example.com",
  },
  {
    username: "omar",
    email: "omar@example.com",
  },
];

export default function ItemDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Select <ChevronDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent class="w-48" align="end">
        <DropdownMenuGroup>
          {people.map((person) => (
            <DropdownMenuItem key={person.username}>
              <Item size="xs" class="w-full p-2">
                <ItemMedia>
                  <Avatar class="size-[--spacing(6.5)]">
                    <AvatarFallback>{person.username.charAt(0)}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent class="gap-0">
                  <ItemTitle>{person.username}</ItemTitle>
                  <ItemDescription class="leading-none">{person.email}</ItemDescription>
                </ItemContent>
              </Item>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
