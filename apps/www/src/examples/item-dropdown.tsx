import { ChevronDownIcon } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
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
    username: "amira",
    avatar: "/avatars/amira.svg",
    email: "amira@example.com",
  },
  {
    username: "jonas",
    avatar: "/avatars/jonas.svg",
    email: "jonas@example.com",
  },
  {
    username: "mei",
    avatar: "/avatars/mei.svg",
    email: "mei@example.com",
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
                    <AvatarImage src={person.avatar} alt="" class="grayscale" />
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
