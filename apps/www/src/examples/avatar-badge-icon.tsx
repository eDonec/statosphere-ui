import { PlusIcon } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";

export default function AvatarBadgeIconExample() {
  return (
    <Avatar class="grayscale">
      <AvatarImage src="/avatars/diego.svg" alt="@diego" />
      <AvatarFallback>DM</AvatarFallback>
      <AvatarBadge>
        <PlusIcon />
      </AvatarBadge>
    </Avatar>
  );
}
