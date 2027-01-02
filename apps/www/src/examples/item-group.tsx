import { PlusIcon } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
import { Button } from "@statosphere/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@statosphere/ui/item";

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

export default function ItemGroupExample() {
  return (
    <ItemGroup class="max-w-sm">
      {people.map((person, index) => (
        <Item key={person.username} variant="outline">
          <ItemMedia>
            <Avatar>
              <AvatarImage src={person.avatar} alt="" class="grayscale" />
              <AvatarFallback>{person.username.charAt(0)}</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent class="gap-1">
            <ItemTitle>{person.username}</ItemTitle>
            <ItemDescription>{person.email}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="ghost" size="icon" class="rounded-full">
              <PlusIcon />
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
