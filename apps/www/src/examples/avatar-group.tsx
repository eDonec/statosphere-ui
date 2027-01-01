import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@statosphere/ui/avatar";

export default function AvatarGroupExample() {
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
    </AvatarGroup>
  );
}
