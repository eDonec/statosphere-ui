import { Plus } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
import { Button } from "@statosphere/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@statosphere/ui/item";

export default function ItemAvatar() {
  return (
    <div class="flex w-full max-w-lg flex-col gap-6">
      <Item variant="outline">
        <ItemMedia>
          <Avatar class="size-10">
            <AvatarImage src="/avatars/mei.svg" />
            <AvatarFallback>MT</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Mei Tanaka</ItemTitle>
          <ItemDescription>Last seen 5 months ago</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="icon-sm" variant="outline" class="rounded-full" aria-label="Invite">
            <Plus />
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline">
        <ItemMedia>
          <div class="flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:grayscale">
            <Avatar class="hidden sm:flex">
              <AvatarImage src="/avatars/amira.svg" alt="@amira" />
              <AvatarFallback>AH</AvatarFallback>
            </Avatar>
            <Avatar class="hidden sm:flex">
              <AvatarImage src="/avatars/jonas.svg" alt="@jonas" />
              <AvatarFallback>JW</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage src="/avatars/mei.svg" alt="@mei" />
              <AvatarFallback>MT</AvatarFallback>
            </Avatar>
          </div>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>No Team Members</ItemTitle>
          <ItemDescription>Invite your team to collaborate on this project.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm" variant="outline">
            Invite
          </Button>
        </ItemActions>
      </Item>
    </div>
  );
}
