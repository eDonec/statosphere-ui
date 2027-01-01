import { PlusIcon } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarFallback } from "@statosphere/ui/avatar";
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

export default function ItemGroupExample() {
  return (
    <ItemGroup class="max-w-sm">
      {people.map((person, index) => (
        <Item key={person.username} variant="outline">
          <ItemMedia>
            <Avatar>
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
