import { PlusIcon } from "@statosphere/ui/icons/lucide";

import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@statosphere/ui/avatar";

export default function AvatarGroupCountIconExample() {
  return (
    <AvatarGroup class="grayscale">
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
      <AvatarGroupCount>
        <PlusIcon />
      </AvatarGroupCount>
    </AvatarGroup>
  );
}
