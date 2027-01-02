import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@statosphere/ui/avatar";

export default function AvatarDemo() {
  return (
    <div class="flex flex-row flex-wrap items-center gap-6 md:gap-12">
      <Avatar>
        <AvatarImage src="/avatars/amira.svg" alt="@amira" class="grayscale" />
        <AvatarFallback>AH</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="/avatars/mei.svg" alt="@mei" />
        <AvatarFallback>MT</AvatarFallback>
        <AvatarBadge class="bg-green-600 dark:bg-green-800" />
      </Avatar>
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
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
