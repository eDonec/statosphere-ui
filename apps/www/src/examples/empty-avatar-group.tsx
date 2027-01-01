import { PlusIcon } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
import { Button } from "@statosphere/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@statosphere/ui/empty";

export default function EmptyAvatarGroup() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <div class="flex -space-x-2 *:data-[slot=avatar]:size-12 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:grayscale">
            <Avatar>
              <AvatarImage src="/avatars/amira.svg" alt="@amira" />
              <AvatarFallback>AH</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage src="/avatars/jonas.svg" alt="@jonas" />
              <AvatarFallback>JW</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage src="/avatars/mei.svg" alt="@mei" />
              <AvatarFallback>MT</AvatarFallback>
            </Avatar>
          </div>
        </EmptyMedia>
        <EmptyTitle>No Team Members</EmptyTitle>
        <EmptyDescription>Invite your team to collaborate on this project.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <PlusIcon />
          Invite Members
        </Button>
      </EmptyContent>
    </Empty>
  );
}
